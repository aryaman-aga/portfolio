// A made-up lunch delivery app, five ways to break it, and four agents that look for the cause.
// Everything is simulated. Fixed rules stand in for the language model, so the same incident always reads the same.

export const SURE = 0.9; // below this the agents hand over to a human
export const MINUTES = 40;
const BROKE_AT = 30; // the minute things break; the alert fires at the end
export const POOL = 100; // connections the orders database allows

export const CAUSES = {
  release: { name: 'A bad release', was: 'It was the new release.', fix: 'Roll checkout back to version 4.11.' },
  database: { name: 'The database is full', was: 'The database was full.', fix: 'Stop the slow report that holds the connections.' },
  bank: { name: 'The bank is down', was: 'The bank was down.', fix: 'Send payments through the backup bank.' },
  traffic: { name: 'Too many customers', was: 'Too many customers at once.', fix: 'Add more servers.' },
  other: { name: 'Something else', was: 'It was something new.', fix: '' },
};
const PRIOR = { release: 0.3, database: 0.2, bank: 0.2, traffic: 0.15, other: 0.15 };

// ---------------------------------------------------------------- what you can break
const LOG = {
  crash: 'checkout: TypeError: cart.total is undefined',
  pool: 'orders: timed out waiting for a database connection',
  gateway: 'payments: bank did not answer within 30 s',
  refused: 'payments: secure connection to bank refused: certificate expired',
};
export const INCIDENTS = [
  { id: 'release', pick: 'Ship a bad release', truth: ['release'], where: 'checkout', how: 'crash', fail: 0.41, release: true, logs: { crash: 1 } },
  { id: 'database', pick: 'Fill up the database', truth: ['database'], where: 'orders', how: 'slow', fail: 0.63, pool: 1, logs: { pool: 1 } },
  { id: 'bank', pick: 'Take the bank down', truth: ['bank'], where: 'payment', how: 'slow', fail: 0.88, bank: 30, pool: 0.72, logs: { gateway: 0.9, pool: 0.1 } },
  { id: 'both', pick: 'Break two things at once', truth: ['release', 'bank'], where: 'payment', how: 'crash', fail: 0.92, release: true, bank: 30, pool: 0.7, logs: { crash: 0.45, gateway: 0.55 } },
  { id: 'new', pick: 'Break something new', truth: ['other'], where: 'payment', how: 'refused', fail: 1, logs: { refused: 1 }, really: "The bank's security certificate had expired." },
];
const PAST = [
  { id: 212, where: 'checkout', how: 'crash', cause: 'release', text: 'Checkout crashed after a release. Fixed by rolling back.' },
  { id: 187, where: 'orders', how: 'slow', cause: 'database', text: 'Orders hung while a report held every connection.' },
  { id: 164, where: 'payment', how: 'slow', cause: 'bank', text: 'Payments hung because the bank was down.' },
  { id: 131, where: 'menu', how: 'slow', cause: 'traffic', text: 'The menu crawled during a festival sale.' },
];

/** Forty minutes of minute-by-minute numbers and log lines for one incident. */
export function simulate(incident) {
  let seed = 7;
  const noise = () => ((seed = (seed * 48271) % 2147483647) / 2147483647 - 0.5) * 2;
  const orders = [], failed = [], bank = [], pool = [], logs = [];
  for (let m = 0; m < MINUTES; m++) {
    const on = m < BROKE_AT ? 0 : Math.min(1, (m - BROKE_AT + 1) / 3);
    orders.push(Math.round(120 + 9 * noise()));
    failed.push(Math.round(orders[m] * (0.01 + on * (incident.fail - 0.01))));
    bank.push(Math.max(0.2, 0.6 + 0.15 * noise() + on * ((incident.bank ?? 0.6) - 0.6)));
    pool.push(Math.min(POOL, Math.round(POOL * (0.38 + 0.05 * noise() + on * Math.max(0, (incident.pool ?? 0) - 0.38)))));
    for (const [kind, share] of Object.entries(incident.logs)) if (on) logs.push({ minute: m, kind, text: LOG[kind], count: Math.round(failed[m] * share) });
  }
  return { orders, failed, bank, pool, logs, releaseAt: incident.release ? BROKE_AT - 1 : null, alert: { where: incident.where, how: incident.how } };
}

// ---------------------------------------------------------------- the agents: each reads one source and says what it saw
// Each row: how likely an agent is to see this if that were the cause.
const row = (release, database, bank, traffic, other) => ({ release, database, bank, traffic, other });
const SAW = {
  crash: row(0.7, 0.05, 0.05, 0.05, 0.2), poolLog: row(0.08, 0.7, 0.12, 0.25, 0.12), gateway: row(0.06, 0.05, 0.7, 0.08, 0.16), refused: row(0.1, 0.03, 0.12, 0.03, 0.4),
  released: row(0.85, 0.12, 0.12, 0.12, 0.15), notReleased: row(0.15, 0.88, 0.88, 0.88, 0.85),
  bankSlow: row(0.06, 0.1, 0.85, 0.1, 0.15), bankFine: row(0.94, 0.9, 0.15, 0.9, 0.85),
  busy: row(0.05, 0.3, 0.05, 0.95, 0.05), notBusy: row(0.95, 0.7, 0.95, 0.05, 0.95),
  full: row(0.08, 0.9, 0.15, 0.45, 0.08), notFull: row(0.92, 0.1, 0.85, 0.55, 0.92),
};
const both = (...rows) => Object.fromEntries(Object.keys(PRIOR).map((c) => [c, rows.reduce((p, r) => p * r[c], 1)]));
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

export const AGENTS = [
  { id: 'logs', name: 'Logs', seconds: 34, look({ logs }) {
    const total = logs.reduce((n, l) => n + l.count, 0);
    const kinds = [...new Set(logs.map((l) => l.kind))].map((kind) => ({ kind, text: LOG[kind], count: logs.filter((l) => l.kind === kind).reduce((n, l) => n + l.count, 0) })).sort((a, b) => b.count - a.count);
    const means = { crash: 'the checkout code is crashing', pool: 'orders are waiting for the database', gateway: 'the bank is not answering', refused: 'the bank refuses our connection' };
    const key = { crash: SAW.crash, pool: SAW.poolLog, gateway: SAW.gateway, refused: SAW.refused };
    const main = kinds.filter((k) => k.count / total > 0.2);
    return {
      says: main.length > 1 ? `Two kinds of error: ${main.map((k) => means[k.kind]).join(', and ')}.` : `${Math.round((100 * main[0].count) / total)}% of the errors say ${means[main[0].kind]}.`,
      proof: { logs: kinds },
      fits: Object.fromEntries(Object.keys(PRIOR).map((c) => [c, kinds.reduce((p, k) => p * key[k.kind][c] ** (k.count / total), 1)])),
    };
  } },
  { id: 'metrics', name: 'Monitoring', seconds: 21, look({ orders, failed, bank, releaseAt }) {
    const rate = failed.map((f, i) => f / orders[i]);
    const began = rate.findIndex((r) => r > 0.05);
    const released = releaseAt !== null && began - releaseAt >= 0 && began - releaseAt <= 3;
    const bankNow = mean(bank.slice(-5)), slow = bankNow > 5 * mean(bank.slice(0, 20));
    const busy = mean(orders.slice(-5)) > 1.8 * mean(orders.slice(0, 20));
    const seen = [released && `errors began ${began - releaseAt} minute after a release`, slow && `the bank takes ${Math.round(bankNow)} seconds to answer`, busy && 'orders nearly doubled'].filter(Boolean);
    const says = seen.length ? seen.join(', and ') : 'errors jumped, but there was no release, no rush of orders and no slow bank';
    return {
      says: says[0].toUpperCase() + says.slice(1) + '.',
      proof: { line: rate.map((r) => r * 100), top: 100, label: 'Failed orders', unit: '%', mark: releaseAt, markLabel: 'Release 4.12' },
      fits: both(released ? SAW.released : SAW.notReleased, slow ? SAW.bankSlow : SAW.bankFine, busy ? SAW.busy : SAW.notBusy),
    };
  } },
  { id: 'database', name: 'Database', seconds: 27, look({ pool }) {
    const now = Math.max(...pool.slice(-5)), full = now >= 0.95 * POOL;
    return {
      says: full ? `All ${POOL} connections are taken. New orders have to wait.` : `It has room: ${now} of ${POOL} connections are in use.`,
      proof: { line: pool, top: POOL, label: 'Connections in use', unit: '' },
      fits: full ? SAW.full : SAW.notFull,
    };
  } },
  { id: 'past', name: 'Past incidents', seconds: 48, look({ alert }) {
    const score = (p) => (p.where === alert.where) + (p.how === alert.how);
    const best = Math.max(...PAST.map(score)), match = PAST.filter((p) => score(p) === 2);
    const near = PAST.filter((p) => score(p) === best);
    return {
      says: match.length ? `This looks like incident ${match[0].id}.` : 'Nothing in the archive looks quite like this.',
      proof: { tickets: match.length ? match : near },
      fits: Object.fromEntries(Object.keys(PRIOR).map((c) => [c, match.length ? (match.some((p) => p.cause === c) ? 0.6 : 0.15) : c === 'other' ? 0.6 : 0.3])),
    };
  } },
];

/** Weighs what the agents saw (Bayes' rule), then checks whether the best answer is sure enough. */
export function conclude(reports) {
  const weight = both(PRIOR, ...reports.map((r) => r.fits));
  const total = Object.values(weight).reduce((a, b) => a + b, 0);
  const ranked = Object.keys(PRIOR).map((id) => ({ id, confidence: weight[id] / total })).sort((a, b) => b.confidence - a.confidence);
  const [top] = ranked;
  return { ranked, top, sure: reports.length > 0 && top.id !== 'other' && top.confidence >= SURE };
}

export function investigate(incident, on = AGENTS.map((a) => a.id)) {
  const data = simulate(incident);
  const reports = AGENTS.filter((a) => on.includes(a.id)).map((a) => ({ id: a.id, ...a.look(data) }));
  return { data, reports, ...conclude(reports) };
}
