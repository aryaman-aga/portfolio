// Everything the site says. Edit this file, then run `npm run build`.
const gh = repo => `https://github.com/aryaman-aga/${repo}`;

export const me = {
  name: 'Aryaman Agarwal', handle: 'aryaman', city: 'New Delhi', repo: 'aryaman-aga/portfolio',
  email: 'aryaman2212@gmail.com', github: 'https://github.com/aryaman-aga',
  linkedin: 'https://www.linkedin.com/in/aryaman-agarwal-5b5a821b2/', twitter: 'https://x.com/aryamanagarwa12', leetcode: 'https://leetcode.com/u/aryaman2212/',
  description: 'Aryaman Agarwal, backend engineer and mathematics and computing student at NSUT. Incoming Core Risk Engineer at BlackRock.',
};

export const work = [
  { when: 'Next', name: 'BlackRock', mark: 'B', line: 'Joining as Core Risk Engineer', role: 'Core Risk Engineer', meta: 'Incoming' },
  { when: '2026', name: 'Freecharge', mark: 'F', line: 'Built payment APIs and post-quantum crypto', role: 'SDE Intern', meta: 'Freecharge Payment Technologies · May 2026 - July 2026',
    points: ['Built and deployed a <b>payment gateway summary API</b> in Spring Boot, combining the access token and account statement services to power payment analytics dashboards.',
      'Automated releases with <b>Jenkins CI/CD</b> and monitored the workloads on <b>Kubernetes</b>.',
      'Built a <b>post-quantum cryptography</b> proof of concept combining RSA-4096 with Kyber (standardised as ML-KEM), and proposed a migration strategy for payment infrastructure.'],
    stack: 'Java · Spring Boot · REST APIs · Jenkins · Kubernetes' },
  { when: '2023', name: 'TheDebuggingSociety', mark: 'D', line: 'Leading 100+ student developers', role: 'Managing Director', meta: 'NSUT · 2023 - Present',
    points: ['Lead a community of <b>100+ student developers</b> through workshops and coding bootcamps.'] },
  { when: '2023', name: 'NSUT', mark: 'N', line: 'Studying mathematics and computing', role: 'B.Tech, Mathematics and Computing', meta: 'Netaji Subhas University of Technology, Delhi · 2023 - 2027',
    points: ['CGPA <b>8.77</b>, top 10% of the batch.'], stack: 'DSA · Operating Systems · DBMS · Computer Networks · OOP · Machine Learning' },
];

export const live = [
  { art: 'live-resonanze', name: 'Resonanze', host: ' on Netlify', url: 'https://resonanze.netlify.app/', line: 'A vocal health check from a 5-second clip' },
  { art: 'live-sniplink', name: 'Sniplink', host: ' on Vercel', url: 'https://url-shortner-six-phi.vercel.app/login', line: 'Short links with QR codes and click stats' },
  { art: 'live-halfsaid', name: 'Half-Said', host: ' on Render', url: 'https://halfsaid.onrender.com', line: 'Say it once, and the paper form fills itself in' },
];

export const projects = [
  { slug: 'resonanze', name: 'Resonanze', title: 'Resonanze', year: '2025', badge: '1st place', line: 'Screens your vocal health from a 5-second clip',
    sub: 'A voice screening prototype that won Code Nakshatra', tags: ['Python', 'TensorFlow', 'Flask', 'LangChain', 'React', 'Telegram Bot API'],
    repo: 'https://github.com/Lakshay1509/Hackhazard-25', demo: 'https://resonanze.netlify.app/', shot: 'resonanze',
    body: `<p>Teachers, singers and speakers depend on their voice, and many only see a doctor once something is already wrong. Resonanze is a quick first check: record five seconds, get a report.</p>
<h2>How it works</h2><ul><li>A TensorFlow model screens the clip. It reached <b>90% prediction accuracy</b>.</li><li>A Telegram bot takes the clip and sends the report back in real time, so there is nothing to install.</li><li>The website is built in React.</li></ul>
<h2>Where it went</h2><p>It won <b>1st place at the Code Nakshatra hackathon</b> (Geek Room x TIIPS). It is a prototype for screening, not a medical diagnosis.</p>` },
  { slug: 'sniplink', name: 'Sniplink', title: 'Sniplink', year: '2026', line: 'Short links with expiry, QR codes and click stats',
    sub: 'A full-stack URL shortener with caching and rate limiting', tags: ['React', 'TypeScript', 'Flask', 'MongoDB Atlas', 'Redis'],
    repo: gh('urlshortner'), demo: 'https://url-shortner-six-phi.vercel.app/login', shot: 'sniplink',
    body: `<p>Sniplink turns a long address into a short one you can name yourself, and tells you what happened to it afterwards.</p>
<h2>What it does</h2><ul><li>Accounts with token-based authentication.</li><li>Custom aliases, link expiry and a QR code for every link.</li><li>Click analytics per link.</li></ul>
<h2>What happens on a redirect</h2><p>Each redirect checks <b>Redis</b> first and only falls back to MongoDB on a miss, which keeps database reads down. <b>Rate limiting</b>, also in Redis, protects the service when someone gets enthusiastic.</p>
<p>The React app runs on Vercel and the Flask API on Render.</p>` },
  { slug: 'oncall', name: 'On-Call Agent', title: 'On-Call Agent', year: '2026', line: 'Investigates production incidents before you do',
    sub: 'A multi-agent system that triages incidents and looks for the root cause', tags: ['Python', 'Google ADK 2.0', 'Pydantic', 'FastMCP', 'Claude Sonnet'], demo: '../../oncall/',
    body: `<p>When something breaks in production, the clues are spread across logs, databases and dashboards. This system sends a team of AI agents to collect them and work out what went wrong.</p>
<h2>How it works</h2><ul><li>Agents look through <b>logs, databases, monitoring systems and past incidents</b> to triage the problem and find its root cause.</li><li>A graph-based workflow engine runs them <b>in parallel</b>, then brings their evidence together.</li><li>Each conclusion is checked against a <b>confidence score</b>. When the evidence is thin, it hands over to a human.</li></ul>
<p>I built it at Freecharge, so the code isn't public. The demo shows the same idea on a made-up app: you break it, and the agents look for the cause.</p>` },
  { slug: 'robusthft', name: 'RobustHFT', title: 'RobustHFT-AgentLab', year: '2026', line: 'Defends AI trading agents from fake news',
    sub: 'A defense against misinformation for LLM trading agents, and a fair way to measure it', tags: ['Python', 'LLM Agents', 'Security', 'Statistics'], repo: gh('RobustHFT-AgentLab'), demo: 'https://aryaman-aga.github.io/RobustHFT-AgentLab/demo.html',
    body: `<p>An AI trading agent reads the news to decide whether to buy, sell or hold. Slip it subtly edited news and you can change its trades. An attacker controls what the agent <em>reads</em>, but not what the market <em>does</em>, so this defense checks each story against prices and trusts it less when the two disagree.</p>
<h2>What it found</h2><p>Across 100 simulated markets, the misinformation alone flipped <b>15.7%</b> of decisions with no defense and <b>7.7%</b> with it. The defense has a price: return in a clean market fell from 8.0% to 3.0%.</p>
<h2>Measuring it fairly</h2><ul><li>Harmless paraphrases are injected as a placebo, because decisions flip just from the news pool changing.</li><li>One recorded attack is replayed against every defense, so they all face the same thing.</li><li>Tests change future prices and check that earlier decisions stay identical.</li></ul>
<p>This is my B.Tech project. It builds on AutoRedTrader (Liu et al., 2026). Everything runs offline, on synthetic news about a made-up company, with no live trading.</p>` },
  { slug: 'halfsaid', name: 'Half-Said', title: 'Half-Said', year: '2026', line: 'Talk once, and the form and the email are done',
    sub: 'Speak the answers and a photographed paper form fills itself in', tags: ['JavaScript', 'Node.js', 'Sarvam', 'Speech', 'LLM'], repo: gh('half-said'), demo: 'https://halfsaid.onrender.com', shot: 'half-said',
    body: `<p>Photograph a paper form and say the answers. It fills in while you talk. In the same breath, say who should get it, and the email is written with the form attached.</p>
<h2>How it works</h2><ul><li><b>It reads while you talk.</b> About once a second, a language model gets the words since your last pause and returns only what changed.</li><li><b>Corrections need no undo.</b> "Ravi, no wait, Priya" simply ends as Priya.</li><li><b>You press send.</b> It opens Gmail, your mail app or your calendar. The app never sends anything itself.</li></ul>
<h2>Your data</h2><p>The photo of the blank form and your speech go to Sarvam's models. The filled page never leaves your browser.</p>
<p>Made for the Sarvam Year-End Hackathon. Powered by Sarvam, not made by Sarvam. If nobody has used the demo for a while, it takes about a minute to wake up.</p>` },
];

export const wins = [
  ['Hackathons', '1st', 'Code Nakshatra, Geek Room x TIIPS', 'projects/resonanze/'],
  ['', '1st', "Hackonanz, D'Code NSUT"],
  ['', 'Final', 'HackTU, Thapar Institute'],
  ['LeetCode', '1892', 'Knight, by peak contest rating', me.leetcode],
  ['', '700+', 'Problems solved', me.leetcode],
  ['NSUT', '8.77', 'CGPA, top 10% of the batch'],
];

export const skills = {
  Languages: 'Java, C++, Python, JavaScript, TypeScript', Backend: 'Spring Boot, Flask, REST APIs', Frontend: 'React',
  Databases: 'MongoDB, Redis', DevOps: 'Jenkins, Kubernetes, Dynatrace, Git',
};
