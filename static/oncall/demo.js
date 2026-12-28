import { AGENTS, CAUSES, INCIDENTS, MINUTES, SURE, conclude, investigate } from './engine.js';

const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SPEED = 10; // demo seconds per real second
const pct = (x) => `${Math.min(99, Math.round(100 * x))}%`; // never claims to be certain
const slowest = Math.max(...AGENTS.map((a) => a.seconds)), inTurn = AGENTS.reduce((n, a) => n + a.seconds, 0);

let incident = INCIDENTS[0], elapsed = 0, frame = 0;
const on = new Set(AGENTS.map((a) => a.id));

$('#picks').innerHTML = INCIDENTS.map((i) => `<button type="button" data-id="${i.id}">${i.pick}</button>`).join('');
$('#agents').innerHTML = AGENTS.map((a) => `<li class="agent" data-id="${a.id}"><div><label><input type="checkbox" role="switch" checked>${a.name}</label><div class="time"><i></i></div><p class="found"></p></div><div class="proof"></div></li>`).join('');
$('#suspects').innerHTML = Object.entries(CAUSES).map(([id, c]) => `<li data-id="${id}"><span>${c.name}</span><span class="how-sure"></span><div class="meter"><i></i></div></li>`).join('');
const width = (s) => `style="--w:${(100 * s) / inTurn}%"`;
$('#race').innerHTML = `<div>At the same time: ${slowest} seconds<div class="bars at-once">${AGENTS.map((a) => `<span ${width(a.seconds)}></span>`).join('')}</div></div>` +
  `<div>One after another: ${inTurn} seconds<div class="bars">${AGENTS.map((a) => `<span ${width(a.seconds)}></span>`).join('')}</div></div>`;

function chart({ line, top, label, unit, mark, markLabel }) {
  const x = (i) => (i * 300) / (MINUTES - 1), y = (v) => 80 - (v * 76) / top;
  const last = Math.round(line.at(-1));
  return `<figure><svg viewBox="0 0 300 84" preserveAspectRatio="none" role="img" aria-label="${label}: ${Math.round(line[0])}${unit} at first, ${last}${unit} now">` +
    (mark != null ? `<line x1="${x(mark)}" x2="${x(mark)}" y1="0" y2="84"/>` : '') +
    `<polyline points="${line.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/></svg>` +
    `<figcaption><span>${label}</span>${mark != null ? `<b style="--at:${(100 * mark) / (MINUTES - 1)}%">${markLabel}</b>` : ''}<span>${last}${unit} now</span></figcaption></figure>`;
}
const proof = (p) => p.line ? chart(p)
  : `<ul>${p.logs ? p.logs.map((l) => `<li>${l.count.toLocaleString('en')} times:<br><code>${l.text}</code></li>`).join('') : p.tickets.slice(0, 1).map((t) => `<li><b>${t.how === incident.how && t.where === incident.where ? 'Incident' : 'The closest is incident'} ${t.id}</b><br>${t.text}</li>`).join('')}</ul>`;

/** What the room says, once every agent that is switched on has reported. */
function verdict({ ranked, top, sure, reports }) {
  const name = (id) => CAUSES[id].name.toLowerCase();
  if (!reports.length) return ['Wake up.\nNobody is looking.', 'Every agent is switched off, so this one is all yours.'];
  if (sure) return [`Keep sleeping.\n${CAUSES[top.id].was}`, `They're ${pct(top.confidence)} sure. Suggested fix: ${CAUSES[top.id].fix[0].toLowerCase()}${CAUSES[top.id].fix.slice(1)}`];
  if (top.id === 'other') return ['Wake up.\nThis one is new.', `It doesn't fit any cause they know. ${incident.really && on.has('logs') ? 'Start with the log line below: the certificate expired.' : 'They hand you what they found.'}`];
  if (incident.truth.length > 1 && ranked[1].confidence > 0.2) return ["Wake up.\nThey can't choose.", `It's ${pct(ranked[0].confidence)} “${name(ranked[0].id)}” and ${pct(ranked[1].confidence)} “${name(ranked[1].id)}”. You broke both, so no single answer fits.`];
  return ["Wake up.\nThey aren't sure.", `Their best guess is “${name(top.id)}”, at ${pct(top.confidence)}. That's below ${pct(SURE)}, so they won't act on it.`];
}

function render() {
  const all = investigate(incident).reports;
  const limit = Math.max(0, ...AGENTS.filter((a) => on.has(a.id)).map((a) => a.seconds));
  const working = elapsed < limit;
  const reports = all.filter((r) => on.has(r.id) && AGENTS.find((a) => a.id === r.id).seconds <= elapsed);
  const result = conclude(reports);

  for (const b of document.querySelectorAll('#picks button')) b.setAttribute('aria-pressed', String(b.dataset.id === incident.id));
  for (const a of AGENTS) {
    const el = $(`.agent[data-id="${a.id}"]`), r = all.find((x) => x.id === a.id), done = elapsed >= a.seconds;
    el.className = `agent${on.has(a.id) ? '' : ' off'}${done ? '' : ' busy'}`;
    el.querySelector('.time i').style.setProperty('--done', on.has(a.id) ? Math.min(1, elapsed / a.seconds) : 0);
    const text = !on.has(a.id) ? 'Switched off.' : done ? r.says : 'Looking…';
    if (el.querySelector('.found').textContent !== text) { el.querySelector('.found').textContent = text; el.querySelector('.proof').innerHTML = done ? proof(r.proof) : ''; }
  }
  for (const { id, confidence } of result.ranked) {
    const el = $(`#suspects [data-id="${id}"]`);
    el.className = reports.length && id === result.top.id ? 'top-one' : '';
    el.querySelector('.how-sure').textContent = reports.length ? pct(confidence) : '';
    el.querySelector('.meter i').style.setProperty('--w', reports.length ? `${100 * confidence}%` : '0%');
  }

  const lamp = !working && !result.sure;
  root.classList.toggle('lamp', lamp);
  root.classList.toggle('working', working);
  $('meta[name="theme-color"]').content = lamp ? '#ffd25e' : '#0f2f3e';
  const [headline, sub] = working ? ['Orders are failing.', "The agents are looking. You're still asleep."] : verdict({ ...result, reports });
  if ($('#headline').textContent !== headline) $('#headline').textContent = headline;
  if ($('#sub').textContent !== sub) $('#sub').textContent = sub;
  $('#state').textContent = working ? `3:07:${String(Math.floor(elapsed)).padStart(2, '0')} am` : result.sure ? `Asleep, ${pct(result.top.confidence)} sure` : 'Awake';
  return working;
}

function play() {
  cancelAnimationFrame(frame);
  if (lessMotion) { elapsed = slowest; return render(); }
  let start;
  const tick = (now) => {
    start ??= now;
    elapsed = Math.min(slowest, ((now - start) / 1000) * SPEED);
    if (render()) frame = requestAnimationFrame(tick);
    else elapsed = slowest;
  };
  elapsed = 0;
  render();
  frame = requestAnimationFrame(tick);
}

$('#picks').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  incident = INCIDENTS.find((i) => i.id === b.dataset.id);
  play();
});
$('#agents').addEventListener('change', (e) => {
  const { id } = e.target.closest('.agent').dataset;
  on[e.target.checked ? 'add' : 'delete'](id);
  cancelAnimationFrame(frame); // switching an agent skips to the result, so the change is easy to see
  elapsed = slowest;
  render();
});
play();
