// Everything the site says. Edit this file, then run `npm run build`.
const gh = repo => `https://github.com/aryaman-aga/${repo}`;

export const me = {
  name: 'Aryaman Agarwal', handle: 'aryaman', city: 'new delhi', repo: 'aryaman-aga/portfolio',
  email: 'aryaman2212@gmail.com', github: 'https://github.com/aryaman-aga',
  linkedin: 'https://www.linkedin.com/in/aryaman-agarwal-5b5a821b2/', leetcode: 'https://leetcode.com/u/aryaman2212/',
  description: 'Aryaman Agarwal, backend engineer and mathematics and computing student at NSUT. Incoming Core Risk Engineer at BlackRock.',
};

export const work = [
  { when: 'next', name: 'BlackRock', mark: 'B', line: 'joining as core risk engineer', role: 'Core Risk Engineer', meta: 'Incoming' },
  { when: '2026', name: 'Freecharge', mark: 'F', line: 'built payment apis and post-quantum crypto', role: 'SDE Intern', meta: 'Freecharge Payment Technologies · May 2026 - July 2026',
    points: ['Built and deployed a <b>payment gateway summary API</b> in Spring Boot, combining the access token and account statement services to power payment analytics dashboards.',
      'Automated releases with <b>Jenkins CI/CD</b> and monitored the workloads on <b>Kubernetes</b>.',
      'Built a <b>post-quantum cryptography</b> proof of concept combining RSA-4096 with Kyber (standardised as ML-KEM), and proposed a migration strategy for payment infrastructure.'],
    stack: 'Java · Spring Boot · REST APIs · Jenkins · Kubernetes' },
  { when: '2023', name: 'TheDebuggingSociety', mark: 'D', line: 'leading 100+ student developers', role: 'Managing Director', meta: 'NSUT · 2023 - Present',
    points: ['Lead a community of <b>100+ student developers</b> through workshops and coding bootcamps.'] },
  { when: '2023', name: 'NSUT', mark: 'N', line: 'studying mathematics and computing', role: 'B.Tech, Mathematics and Computing', meta: 'Netaji Subhas University of Technology, Delhi · 2023 - 2027',
    points: ['CGPA <b>8.77</b>, top 10% of the batch.'], stack: 'DSA · Operating Systems · DBMS · Computer Networks · OOP · Machine Learning' },
];

export const live = [
  { shot: 'resonanze', name: 'resonanze', host: '.netlify.app', url: 'https://resonanze.netlify.app/', line: 'a vocal health check from a 5-second clip' },
  { shot: 'sniplink', name: 'sniplink', host: ' on vercel.app', url: 'https://url-shortner-six-phi.vercel.app/login', line: 'short links with qr codes and click stats' },
  { shot: 'half-said', name: 'halfsaid', host: '.onrender.com', url: 'https://halfsaid.onrender.com', line: 'say it once, and the paper form fills itself in' },
];

export const projects = [
  { slug: 'resonanze', name: 'resonanze', title: 'Resonanze', year: '2025', badge: '1st place', line: 'screens your vocal health from a 5-second clip',
    sub: 'A voice screening prototype that won Code Nakshatra', tags: ['Python', 'TensorFlow', 'Flask', 'LangChain', 'React', 'Telegram Bot API'],
    repo: 'https://github.com/Lakshay1509/Hackhazard-25', demo: 'https://resonanze.netlify.app/', shot: 'resonanze',
    body: `<p>Teachers, singers and speakers depend on their voice, and many only see a doctor once something is already wrong. Resonanze is a quick first check: record five seconds, get a report.</p>
<h2>How it works</h2><ul><li>A TensorFlow model screens the clip. It reached <b>90% prediction accuracy</b>.</li><li>A Telegram bot takes the clip and sends the report back in real time, so there is nothing to install.</li><li>The website is built in React.</li></ul>
<h2>Where it went</h2><p>It won <b>1st place at the Code Nakshatra hackathon</b> (Geek Room x TIIPS). It is a prototype for screening, not a medical diagnosis.</p>` },
  { slug: 'sniplink', name: 'sniplink', title: 'Sniplink', year: '2026', line: 'short links with expiry, qr codes and click stats',
    sub: 'A full-stack URL shortener with caching and rate limiting', tags: ['React', 'TypeScript', 'Flask', 'MongoDB Atlas', 'Redis'],
    repo: gh('urlshortner'), demo: 'https://url-shortner-six-phi.vercel.app/login', shot: 'sniplink',
    body: `<p>Sniplink turns a long address into a short one you can name yourself, and tells you what happened to it afterwards.</p>
<h2>What it does</h2><ul><li>Accounts with token-based authentication.</li><li>Custom aliases, link expiry and a QR code for every link.</li><li>Click analytics per link.</li></ul>
<h2>What happens on a redirect</h2><p>Each redirect checks <b>Redis</b> first and only falls back to MongoDB on a miss, which keeps database reads down. <b>Rate limiting</b>, also in Redis, protects the service when someone gets enthusiastic.</p>
<p>The React app runs on Vercel and the Flask API on Render.</p>` },
  { slug: 'robusthft', name: 'robusthft', title: 'RobustHFT-AgentLab', year: '2026', line: 'defends ai trading agents from fake news',
    sub: 'A defense against misinformation for LLM trading agents, and a fair way to measure it', tags: ['Python', 'LLM Agents', 'Security', 'Statistics'], repo: gh('RobustHFT-AgentLab'),
    body: `<p>An AI trading agent reads the news to decide whether to buy, sell or hold. Slip it subtly edited news and you can change its trades. An attacker controls what the agent <em>reads</em>, but not what the market <em>does</em>, so this defense checks each story against prices and trusts it less when the two disagree.</p>
<h2>What it found</h2><p>Across 100 simulated markets, the misinformation alone flipped <b>15.7%</b> of decisions with no defense and <b>7.7%</b> with it. The defense has a price: return in a clean market fell from 8.0% to 3.0%.</p>
<h2>Measuring it fairly</h2><ul><li>Harmless paraphrases are injected as a placebo, because decisions flip just from the news pool changing.</li><li>One recorded attack is replayed against every defense, so they all face the same thing.</li><li>Tests change future prices and check that earlier decisions stay identical.</li></ul>
<p>This is my B.Tech project. It builds on AutoRedTrader (Liu et al., 2026). Everything runs offline, on synthetic news about a made-up company, with no live trading.</p>` },
  { slug: 'mediconnect', name: 'mediconnect', title: 'MediConnect', year: '2026', line: 'books doctor appointments without double-booking',
    sub: 'Appointment booking with separate patient and doctor dashboards', tags: ['Java', 'Spring Boot', 'React', 'MongoDB'], repo: gh('mediconnect'),
    body: `<p>Patients find a doctor and book a slot. Doctors see their day and update it. Each side gets its own dashboard and only the actions that belong to it.</p>
<h2>Under the hood</h2><ul><li>Java 21 and <b>Spring Boot</b>, with Spring Security and stateless, role-based JWT authentication.</li><li>Duplicate slots are detected at booking time.</li><li>Notifications with read and unread state.</li><li>Tests run against an embedded MongoDB and cover auth, doctors and appointments.</li></ul>` },
  { slug: 'medxai', name: 'medxai', title: 'MedXAI', year: '2026', line: 'shows which part of a scan drove the diagnosis',
    sub: 'Medical image diagnosis that explains itself', tags: ['PyTorch', 'Flask', 'React', 'Explainable AI'], repo: gh('hns'),
    body: `<p>A model that says "pneumonia" is not much use to a doctor who can't see why. MedXAI pairs each prediction with two views of the evidence.</p>
<h2>Two levels of explanation</h2><ul><li><b>Grad-CAM</b> highlights the region of the scan that mattered.</li><li><b>Integrated Gradients</b> shows it pixel by pixel.</li></ul>
<p>The classifier is an SE-ResNet-18 trained on chest X-ray and breast ultrasound sets from MedMNIST. Doctors and patients get different screens, and a local language model turns the result into plain words.</p>
<p>Built with Kanik Chawla and Sparsh Kalia at NSUT. It is a research project, not a medical device.</p>` },
  { slug: 'safeornot', name: 'safeornot', title: 'SafeOrNot', year: '2025', line: 'flags unsafe text in english, hindi and hinglish',
    sub: 'Text safety detection built for how India actually types', tags: ['Python', 'BERT', 'FastAPI', 'NLP'], repo: gh('safeornot'),
    body: `<p>Most moderation tools stumble on Hinglish. SafeOrNot was trained for it, slang and subtle harassment included.</p>
<h2>Two passes</h2><ol><li>A word list catches explicit profanity straight away.</li><li>Everything else goes to a <b>fine-tuned BERT model</b> that reads the context, so two sentences with the same shape can get different answers.</li></ol>
<p>It is served through FastAPI. The training data is a synthetic set of 10,000 English, Hindi and Hinglish samples.</p>` },
];

export const more = [
  ['fs-platform', gh('fs-platform'), 'prepares and reviews ind as financial statements'],
  ['half-said', gh('half-said'), 'talk once, and the form and the email are done'],
  ['jobs24x7', gh('jobs24x'), 'a job and hackathon board for india'],
  ['tarnwald', gh('Froza_Nsut'), 'an open-world driving game in the browser'],
  ['sorting visualizer', 'https://aryaman-aga.github.io/Sorting_techniques/', 'six sorting algorithms, step by step'],
];

export const wins = [
  ['hackathons', '1st', 'Code Nakshatra, Geek Room x TIIPS', 'projects/resonanze/'],
  ['', '1st', "Hackonanz, D'Code NSUT"],
  ['', 'final', 'HackTU, Thapar Institute'],
  ['leetcode', '1892', 'Knight, by peak contest rating', me.leetcode],
  ['', '700+', 'problems solved', me.leetcode],
  ['nsut', '8.77', 'CGPA, top 10% of the batch'],
];

export const skills = {
  languages: 'Java, C++, Python, JavaScript, TypeScript', backend: 'Spring Boot, Flask, REST APIs', frontend: 'React',
  databases: 'MongoDB, Redis', devops: 'Jenkins, Kubernetes, Dynatrace, Git',
};
