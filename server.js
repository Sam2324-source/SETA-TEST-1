const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: 'seta-spark-engine-secret-key-2026',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

const test1Questions = {
  part1: [
    { id: 1, question: "What is an API ?", options: { A: "Artificial Programming Interface", B: "Artificial Programming Index", C: "Application Programming Index", D: "Application Programming Interface" }, correctAnswer: "D" },
    { id: 2, question: "PowerShell is a product of which MNC?", options: { A: "Meta", B: "Amazon", C: "Microsoft", D: "Google" }, correctAnswer: "C" },
    { id: 3, question: "What means UI/UX?", options: { A: "User Interface / User Exponent", B: "User Index / User Experience", C: "User Index / User Exponent", D: "User Interface / User Experience" }, correctAnswer: "D" },
    { id: 4, question: "What means SPARK?", options: { A: "Structure / Prompting / Act / Review / Keep going", B: "Structured / Prompt / Act / Reviewed / Keep going", C: "Structure / Prompt / Act / Review / Keep going", D: "Structured / Prompting / Act / Review / Keep going" }, correctAnswer: "C" },
    { id: 5, question: "The T-Shape is the combination of:", options: { A: "Breadth (Specialist) + Depth (Generalist)", B: "Breadth (Generalist) + Depth (Specialist)", C: "Breadth (Innovator) + Depth (Agent)", D: "Breadth (Agent) + Depth (Innovator)" }, correctAnswer: "B" },
    { id: 6, question: "What means IoT ?", options: { A: "Information of Things", B: "Information of Thing", C: "Internet of Things", D: "Internet of Thing" }, correctAnswer: "C" },
    { id: 7, question: "What are the main sections in PyCharm ?", options: { A: "Editor / Notifications / Project tool window / AI assistant window", B: "Editor / Database / Project tool window / AI assistant window", C: "Editor / Run/Debug window / Project tool window / AI assistant window", D: "Editor / Commit / Endpoints / AI assistant window" }, correctAnswer: "C" },
    { id: 8, question: "What means IDE ?", options: { A: "Integrated Deploying Environment", B: "Integrated Deployed Environment", C: "Integrated Development Environment", D: "Integrated Developing Environment" }, correctAnswer: "C" },
    { id: 9, question: "Which are the best practices for thriving in the AI-driven world?", options: { A: "Soft skills / AI skills / Curiosity / Actualization / T-Shaped advantage / Innovations", B: "Social skills / AI skills / Perplexity / Actualization / T-Shaped advantage / Innovations", C: "Social skills / AI skills / Complexity / Actualization / T-Shaped advantage / Innovations", D: "Hard skills / AI skills / Perplexity / Actualization / T-Shaped advantage / Innovations" }, correctAnswer: "C" },
    { id: 10, question: "In the below list, which is a LLM?", options: { A: "Mac OS", B: "Microsoft Office", C: "Mistral AI", D: "Microsoft 365" }, correctAnswer: "C" }
  ],
  part2: [
    { id: 11, question: "What means RAM in Computer Science?", options: { A: "Risk Assessment Model", B: "Risk Assessment Matrix", C: "Random Access Memory", D: "Remote Access Module" }, correctAnswers: ["C"], wrongAnswers: ["A", "B", "D"] },
    { id: 12, question: "Which of the following advanced expertise is related to the Captain?", options: { A: "Systems leadership and strategic alignment", B: "AI Engineering and LLM Application development", C: "Technical evaluation and ecosystem building", D: "AI strategy, governance and risk management" }, correctAnswers: ["A", "C", "D"], wrongAnswers: ["B"] },
    { id: 13, question: "Which of the following advanced expertise is related to the Scout?", options: { A: "Trend forecasting and opportunity mapping", B: "Full-Stack Development and Cloud Architecture", C: "Experimental design and validation", D: "AI research and technology scouting" }, correctAnswers: ["A", "C", "D"], wrongAnswers: ["B"] },
    { id: 14, question: "Which of the following advanced expertise is related to the Builder?", options: { A: "RAG, Vector DBs and knowledge systems", B: "Multi-Agent systems and orchestration", C: "Evaluation engineering and AI quality systems", D: "Human-AI product design and automation" }, correctAnswers: ["A", "B", "C", "D"], wrongAnswers: [] },
    { id: 15, question: "In the below list, which are Domain providers?", options: { A: "Hostinger", B: "GoDaddy", C: "Google Workspace", D: "Microsoft 365" }, correctAnswers: ["A", "B", "C", "D"], wrongAnswers: [] },
    { id: 16, question: "In which platform can we deploy a website?", options: { A: "Vercel", B: "PyCharm", C: "Render", D: "Railway" }, correctAnswers: ["A", "C", "D"], wrongAnswers: ["B"] },
    { id: 17, question: "What are the different types of Servers?", options: { A: "Web Server / Application Server / Database Server / Storage server / Proxy server / Monitoring server", B: "File server / Mail server / DNS Server / DHCP server", C: "Print server / Directory server / Backup server", D: "Virtualization server / Cloud server / GPU server / Neural Server" }, correctAnswers: ["A", "B", "C", "D"], wrongAnswers: [] },
    { id: 18, question: "What comes under the interconnected triangle of mastery within the framework of Spark Engine?", options: { A: "Collaborative mastery / Personal intelligence / AI-Augmented symbiosis", B: "Personal mastery / Collaborative intelligence / AI-Augmented symbiosis", C: "Collaborative mastery / AI-Augmented symbiosis / Collaborative intelligence", D: "Personal mastery / AI-Augmented symbiosis / Personal intelligence" }, correctAnswers: ["B"], wrongAnswers: ["A", "C", "D"] },
    { id: 19, question: "Which are the projects elaborated within the framework of SPARK Engine V2?", options: { A: "SmartGrade10, Sayyutraa SmartOps, RSGS, SETA", B: "Alesia, Hermes-Nexus, KNIPEX India FIFA World Cup", C: "Lutetia, Hermes-Nexus, KNIPEX India FIFA World Cup", D: "Alesia, RSGS, Sayyutraa SmartOps, SmartGrade10" }, correctAnswers: ["A", "C"], wrongAnswers: ["B", "D"] },
    { id: 20, question: "What are the benefits of Vibe coding?", options: { A: "Faster prototyping", B: "Encourages experimentation", C: "Better collaboration", D: "Lower barrier to entry" }, correctAnswers: ["A", "B", "C", "D"], wrongAnswers: [] }
  ]
};

const test2Questions = {
  part1: [
    { id: 1, question: "What means AGI?", options: { A: "Artificial Growing Intelligence", B: "Artificial Generative Intelligence", C: "Artificial General Intelligence", D: "Artificial Generated Intelligence" }, correctAnswer: "C" },
    { id: 2, question: "What means ASI?", options: { A: "Artificial Sonic Intelligence", B: "Artificial Super Intelligence", C: "Artificial Supersonic Intelligence", D: "Artificial Superseeded Intelligence" }, correctAnswer: "B" },
    { id: 3, question: "What means AEO?", options: { A: "Anthropic Ecosystem Optimization", B: "Anthropic Engine Optimization", C: "Answer Ecosystem Optimization", D: "Answer Engine Optimization" }, correctAnswer: "D" },
    { id: 4, question: "In Prompting techniques, what means PEX?", options: { A: "Prompt / Example / Expected output", B: "Prompt / Example / Expected outcome", C: "Purpose / Example / Expected output", D: "Purpose / Example / Expected outcome" }, correctAnswer: "C" },
    { id: 5, question: "What means DNS?", options: { A: "Domain Neural System", B: "Domain Neuro System", C: "Domain Naming System", D: "Domain Name System" }, correctAnswer: "D" },
    { id: 6, question: "Can you find Web browsers from the below list?", options: { A: "JS, HTML, PHP, CSS", B: "Avast, AVG, McAfee, Norton", C: "Chrome, Edge, Firefox, Safari", D: "Bitdefender, Kaspersky, Avira, ESET NOD32" }, correctAnswer: "C" },
    { id: 7, question: 'What means the "s" in "https"?', options: { A: "safe", B: "security", C: "secure", D: "safety" }, correctAnswer: "C" },
    { id: 8, question: "Who discovers opportunities, validates ideas, understands emerging technologies, and identifies the future before it happens?", options: { A: "Captain", B: "Scout", C: "Builder", D: "All the three of them" }, correctAnswer: "B" },
    { id: 9, question: "Who transforms ideas into intelligent products, agents and infrastructures that create real-world impact at scale?", options: { A: "Captain", B: "Scout", C: "Builder", D: "All the three of them" }, correctAnswer: "C" },
    { id: 10, question: "Who orchestrates people, AI, and systems to achieve extraordinary outcomes that individuals cannot achieve alone?", options: { A: "Captain", B: "Scout", C: "Builder", D: "All the three of them" }, correctAnswer: "A" }
  ],
  part2: [
    { id: 11, question: "Which information mentioned below are related to FastAPI?", options: { A: "A modern, high-performance Python framework used to build APIs quickly and efficiently", B: "A modern, high-performance Python framework used to check APIs quickly and efficiently", C: "Fast to develop (we can build APIs with very little code)", D: "Fast to run (one of the fastest Python web frameworks, thanks to asynchronous programming)" }, correctAnswers: ["A", "C", "D"], wrongAnswers: ["B"] },
    { id: 12, question: "Which are the best free AI Chatbots on your mobile in June 2026?", options: { A: "ChatGPT, Perplexity, DeepSeek, Claude", B: "Mistral, Copilot, Kimi, Pi, ElevenLabs", C: "Capcut, Clipchamp, Alphasignal, Manus", D: "Qwen, Grok, Suno, Notion, Gemini" }, correctAnswers: ["A", "B", "D"], wrongAnswers: ["C"] },
    { id: 13, question: "Which information mentioned below are related to Opencode?", options: { A: "OpenCode is not an open-source AI coding agent", B: "OpenCode helps developers write, edit, debug, explain, and manage code", C: "OpenCode cannot run in your terminal, as a desktop application, or as an IDE extension", D: "OpenCode supports many leading AI models instead of locking you into one provider" }, correctAnswers: ["B", "D"], wrongAnswers: ["A", "C"] },
    { id: 14, question: "What are the two different working modes in OpenCode that help develop software more effectively?", options: { A: "Plan", B: "Review", C: "Test", D: "Build" }, correctAnswers: ["A", "D"], wrongAnswers: ["B", "C"] },
    { id: 15, question: "What are the benefits of the SPARK ENGINE Team Commitment Agreement?", options: { A: "Be part of a skilled and knowledgeable professionals network", B: "Learn Technical/Hard skills and soft skills through challenging projects within a period of one year", C: "Helping / guiding / assisting / advising each other", D: "Develop the T-shaped engineer vision (broad knowledge and deep expertise)" }, correctAnswers: ["A", "B", "C", "D"], wrongAnswers: [] },
    { id: 16, question: "What means SETA?", options: { A: "Spart Engine Testing Application", B: "Spark Engine Test Aptitude", C: "Spark Engine Test Application", D: "Spark Engine Testing Aptitude" }, correctAnswers: ["C"], wrongAnswers: ["A", "B", "D"] },
    { id: 17, question: "In the options given below, identify which one/s is/are related to a laptop's motherboard?", options: { A: "DBMS, SQL Lite", B: "CPU, SSD", C: "GPU, RAM", D: "CSS, IDE" }, correctAnswers: ["B", "C"], wrongAnswers: ["A", "D"] },
    { id: 18, question: "Which of the following are databases?", options: { A: "MySQL", B: "PostgreSQL", C: "MongoDB", D: "React" }, correctAnswers: ["A", "B", "C"], wrongAnswers: ["D"] },
    { id: 19, question: "Which of the following are authentication methods?", options: { A: "Password Authentication", B: "OTP Verification", C: "Biometric Authentication", D: "Screen Brightness" }, correctAnswers: ["A", "B", "C"], wrongAnswers: ["D"] },
    { id: 20, question: "What are the benefits of using a Database?", options: { A: "Stores data efficiently", B: "Reduces data duplication", C: "Increases battery life", D: "Enables fast data retrieval" }, correctAnswers: ["A", "B", "D"], wrongAnswers: ["C"] }
  ]
};

function generateBrowserId(req) {
  return (req.headers['user-agent'] || '') + '|' + (req.ip || req.connection.remoteAddress || '');
}

function scoreTest1(submission) {
  const { part1Answers, part2Answers } = submission;
  let score = 0;
  const details = [];
  for (const q of test1Questions.part1) {
    const userAnswer = part1Answers[q.id] || '';
    const isCorrect = userAnswer === q.correctAnswer;
    if (isCorrect) score++;
    details.push({ id: q.id, part: 1, question: q.question, userAnswer: userAnswer ? q.options[userAnswer] : 'No answer', correctAnswer: q.options[q.correctAnswer], userAnswerKey: userAnswer || null, correctAnswerKey: q.correctAnswer, isCorrect });
  }
  for (const q of test1Questions.part2) {
    const userAnswers = part2Answers[q.id] || [];
    const correctSet = new Set(q.correctAnswers);
    const userSet = new Set(userAnswers);
    const isCorrect = correctSet.size === userSet.size && [...userSet].every(a => correctSet.has(a));
    if (isCorrect) score++;
    details.push({ id: q.id, part: 2, question: q.question, userAnswers: userAnswers.map(a => q.options[a]), correctAnswers: q.correctAnswers.map(a => q.options[a]), userAnswerKeys: userAnswers, correctAnswerKeys: q.correctAnswers, wrongSelections: userAnswers.filter(a => !correctSet.has(a)).map(a => q.options[a]), missedSelections: q.correctAnswers.filter(a => !userSet.has(a)).map(a => q.options[a]), isCorrect });
  }
  return { score, total: 20, percentage: Math.round((score / 20) * 100), details };
}

function scoreTest2(submission) {
  const { part1Answers, part2Answers } = submission;
  let score = 0;
  const details = [];
  for (const q of test2Questions.part1) {
    const userAnswer = part1Answers[q.id] || '';
    const isCorrect = userAnswer === q.correctAnswer;
    if (isCorrect) score++;
    details.push({ id: q.id, part: 1, question: q.question, userAnswer: userAnswer ? q.options[userAnswer] : 'No answer', correctAnswer: q.options[q.correctAnswer], userAnswerKey: userAnswer || null, correctAnswerKey: q.correctAnswer, isCorrect });
  }
  for (const q of test2Questions.part2) {
    const userAnswers = part2Answers[q.id] || [];
    const correctSet = new Set(q.correctAnswers);
    const userSet = new Set(userAnswers);
    const isCorrect = correctSet.size === userSet.size && [...userSet].every(a => correctSet.has(a));
    if (isCorrect) score++;
    details.push({ id: q.id, part: 2, question: q.question, userAnswers: userAnswers.map(a => q.options[a]), correctAnswers: q.correctAnswers.map(a => q.options[a]), userAnswerKeys: userAnswers, correctAnswerKeys: q.correctAnswers, wrongSelections: userAnswers.filter(a => !correctSet.has(a)).map(a => q.options[a]), missedSelections: q.correctAnswers.filter(a => !userSet.has(a)).map(a => q.options[a]), isCorrect });
  }
  return { score, total: 20, percentage: Math.round((score / 20) * 100), details };
}

app.post('/api/admin/signin', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
  try {
    let admin = await db.getAdminByUsername(username);
    if (!admin) {
      if (username === 'admin' && password === 'SETAadmin2026!') {
        const hashed = await bcrypt.hash(password, 10);
        try { admin = await db.createAdmin('admin', hashed); } catch (e) { admin = await db.getAdminByUsername('admin'); }
      } else {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
    }
    const valid = await bcrypt.compare(password, admin.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    req.session.adminId = admin.id || admin._id;
    req.session.adminUser = admin.username;
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/admin/check-auth', (req, res) => {
  res.json({ authenticated: !!req.session.adminId });
});

app.post('/api/admin/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

app.get('/api/admin/stats', async (req, res) => {
  if (!req.session.adminId) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const [stats, config] = await Promise.all([db.getStats(), db.getConfig()]);
    res.json({ ...stats, config });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/admin/results', async (req, res) => {
  if (!req.session.adminId) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const { search, testName, team, dateFrom, dateTo, sortBy } = req.query;
    const results = await db.getFilteredResults({ search, testName, team, dateFrom, dateTo, sortBy });
    res.json(results);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/admin/results/:id', async (req, res) => {
  if (!req.session.adminId) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const result = await db.getResultById(parseInt(req.params.id));
    if (!result) return res.status(404).json({ error: 'Not found' });
    try { if (typeof result.answers === 'string') result.answers = JSON.parse(result.answers); } catch (e) { result.answers = []; }
    res.json(result);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/admin/results/:id', async (req, res) => {
  if (!req.session.adminId) return res.status(401).json({ error: 'Not authenticated' });
  try { await db.deleteResult(parseInt(req.params.id)); res.json({ success: true }); }
  catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/admin/reset-student', async (req, res) => {
  if (!req.session.adminId) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const { studentName, browserId } = req.body;
    if (!studentName) return res.status(400).json({ error: 'Student name required' });
    await db.deleteStudentAttempts(studentName, browserId || '');
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/admin/config', async (req, res) => {
  if (!req.session.adminId) return res.status(401).json({ error: 'Not authenticated' });
  try { res.json(await db.getConfig()); } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/admin/config', async (req, res) => {
  if (!req.session.adminId) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const { passMark, test1Enabled, test2Enabled } = req.body;
    const updates = {};
    if (passMark !== undefined) updates.passMark = parseInt(passMark);
    if (test1Enabled !== undefined) updates.test1Enabled = !!test1Enabled;
    if (test2Enabled !== undefined) updates.test2Enabled = !!test2Enabled;
    res.json(await db.updateConfig(updates));
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/admin/export/csv', async (req, res) => {
  if (!req.session.adminId) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const [results, config] = await Promise.all([db.getResults(), db.getConfig()]);
    const passMark = config.passMark;
    const header = 'ID,Student Name,Team,Register Number,Test Name,Score,Total Marks,Percentage,Attempt Number,Duration (s),Status,Submitted At\n';
    const rows = results.map(r => {
      const status = r.percentage >= passMark ? 'Pass' : 'Fail';
      return `${r.id},"${r.studentName}","${r.team}","${r.registerNumber}","${r.testName}",${r.score},${r.totalMarks},${r.percentage},${r.attemptNumber},${r.duration},${status},"${r.submittedAt}"`;
    }).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=seta-results.csv');
    res.send(header + rows);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/admin/export/json', async (req, res) => {
  if (!req.session.adminId) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const results = await db.getResults();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=seta-results.json');
    res.json(results);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/test1/questions', async (req, res) => {
  try {
    const config = await db.getConfig();
    if (!config.test1Enabled) return res.status(403).json({ error: 'Test 1 is currently disabled' });
    const q = test1Questions;
    const part1ForClient = q.part1.map(q => ({ id: q.id, question: q.question, options: q.options, type: 'scq' }));
    const part2ForClient = q.part2.map(q => ({ id: q.id, question: q.question, options: q.options, type: 'mcq' }));
    res.json({ part1: part1ForClient, part2: part2ForClient, config });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/test2/questions', async (req, res) => {
  try {
    const config = await db.getConfig();
    if (!config.test2Enabled) return res.status(403).json({ error: 'Test 2 is currently disabled' });
    const q = test2Questions;
    const part1ForClient = q.part1.map(q => ({ id: q.id, question: q.question, options: q.options, type: 'scq' }));
    const part2ForClient = q.part2.map(q => ({ id: q.id, question: q.question, options: q.options, type: 'mcq' }));
    res.json({ part1: part1ForClient, part2: part2ForClient, config });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/test1/submit', async (req, res) => {
  try {
    const config = await db.getConfig();
    if (!config.test1Enabled) return res.status(403).json({ error: 'Test 1 is currently disabled' });
    const { studentName, team, registerNumber, part1Answers, part2Answers, duration } = req.body;
    if (!studentName || !team) return res.status(400).json({ error: 'Name and team are required' });
    const browserId = generateBrowserId(req);
    const result = scoreTest1({ part1Answers, part2Answers });
    const attemptNumber = await db.getAttemptNumber(studentName, browserId, 'Test 1');
    const saved = await db.saveResult({
      studentName, team, registerNumber: registerNumber || '', testName: 'Test 1',
      score: result.score, totalMarks: result.total, percentage: result.percentage,
      answers: JSON.stringify(result.details), attemptNumber, duration: duration || 0, browserId
    });
    res.json({ success: true, id: saved.id, score: result.score, total: result.total, percentage: result.percentage, details: result.details, attemptNumber });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/test2/submit', async (req, res) => {
  try {
    const config = await db.getConfig();
    if (!config.test2Enabled) return res.status(403).json({ error: 'Test 2 is currently disabled' });
    const { studentName, team, registerNumber, part1Answers, part2Answers, duration } = req.body;
    if (!studentName || !team) return res.status(400).json({ error: 'Name and team are required' });
    const browserId = generateBrowserId(req);
    const result = scoreTest2({ part1Answers, part2Answers });
    const attemptNumber = await db.getAttemptNumber(studentName, browserId, 'Test 2');
    const saved = await db.saveResult({
      studentName, team, registerNumber: registerNumber || '', testName: 'Test 2',
      score: result.score, totalMarks: result.total, percentage: result.percentage,
      answers: JSON.stringify(result.details), attemptNumber, duration: duration || 0, browserId
    });
    res.json({ success: true, id: saved.id, score: result.score, total: result.total, percentage: result.percentage, details: result.details, attemptNumber });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/admin/questions/:testName', (req, res) => {
  if (!req.session.adminId) return res.status(401).json({ error: 'Not authenticated' });
  const testName = req.params.testName;
  if (testName === 'Test 1') return res.json({ part1: test1Questions.part1, part2: test1Questions.part2 });
  if (testName === 'Test 2') return res.json({ part1: test2Questions.part1, part2: test2Questions.part2 });
  res.status(404).json({ error: 'Test not found' });
});

app.post('/api/admin/questions/:testName', (req, res) => {
  if (!req.session.adminId) return res.status(401).json({ error: 'Not authenticated' });
  const testName = req.params.testName;
  const { part, question } = req.body;
  if (!question) return res.status(400).json({ error: 'Question data required' });
  let target;
  if (testName === 'Test 1') target = parseInt(part) === 2 ? test1Questions.part2 : test1Questions.part1;
  else if (testName === 'Test 2') target = parseInt(part) === 2 ? test2Questions.part2 : test2Questions.part1;
  else return res.status(404).json({ error: 'Test not found' });
  const newId = target.length > 0 ? Math.max(...target.map(q => q.id)) + 1 : 1;
  question.id = newId;
  target.push(question);
  res.json({ success: true, question });
});

app.put('/api/admin/questions/:testName/:id', (req, res) => {
  if (!req.session.adminId) return res.status(401).json({ error: 'Not authenticated' });
  const testName = req.params.testName;
  const qId = parseInt(req.params.id);
  const updates = req.body;
  let target;
  if (testName === 'Test 1') target = [...test1Questions.part1, ...test1Questions.part2];
  else if (testName === 'Test 2') target = [...test2Questions.part1, ...test2Questions.part2];
  else return res.status(404).json({ error: 'Test not found' });
  const existing = target.find(q => q.id === qId);
  if (!existing) return res.status(404).json({ error: 'Question not found' });
  Object.assign(existing, updates);
  res.json({ success: true, question: existing });
});

app.delete('/api/admin/questions/:testName/:id', (req, res) => {
  if (!req.session.adminId) return res.status(401).json({ error: 'Not authenticated' });
  const testName = req.params.testName;
  const qId = parseInt(req.params.id);
  let target1, target2;
  if (testName === 'Test 1') { target1 = test1Questions.part1; target2 = test1Questions.part2; }
  else if (testName === 'Test 2') { target1 = test2Questions.part1; target2 = test2Questions.part2; }
  else return res.status(404).json({ error: 'Test not found' });
  const idx1 = target1.findIndex(q => q.id === qId);
  if (idx1 !== -1) { target1.splice(idx1, 1); return res.json({ success: true }); }
  const idx2 = target2.findIndex(q => q.id === qId);
  if (idx2 !== -1) { target2.splice(idx2, 1); return res.json({ success: true }); }
  res.status(404).json({ error: 'Question not found' });
});

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SETA server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
