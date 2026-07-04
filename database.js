const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const DATA_FILE = path.join(__dirname, 'data', 'seta.json');
const DATABASE_URL = process.env.DATABASE_URL;

let pool = null;

// ------- PostgreSQL implementation -------

async function initPostgres() {
  pool = new Pool({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS config (
      id INTEGER PRIMARY KEY DEFAULT 1,
      pass_mark INTEGER DEFAULT 50,
      test1_enabled BOOLEAN DEFAULT true,
      test2_enabled BOOLEAN DEFAULT true
    )
  `);
  await pool.query(`
    INSERT INTO config (id, pass_mark, test1_enabled, test2_enabled)
    VALUES (1, 50, true, true)
    ON CONFLICT (id) DO NOTHING
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS results (
      id SERIAL PRIMARY KEY,
      student_name TEXT NOT NULL,
      team TEXT NOT NULL,
      register_number TEXT DEFAULT '',
      test_name TEXT NOT NULL,
      score INTEGER NOT NULL,
      total_marks INTEGER NOT NULL,
      percentage INTEGER NOT NULL,
      answers TEXT NOT NULL,
      attempt_number INTEGER DEFAULT 1,
      duration INTEGER DEFAULT 0,
      browser_id TEXT DEFAULT '',
      submitted_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_results_student ON results(student_name, browser_id, test_name)
  `);
  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_results_submitted ON results(submitted_at DESC)
  `);

  process.on('exit', () => pool?.end());
  process.on('SIGINT', () => { pool?.end(); process.exit(); });
  process.on('SIGTERM', () => { pool?.end(); process.exit(); });
}

// ------- JSON file implementation -------

function initJson() {
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    writeJson({ admins: [], results: [], config: { passMark: 50, test1Enabled: true, test2Enabled: true }, nextResultId: 1 });
    return;
  }

  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  const data = JSON.parse(raw);
  let changed = false;

  if (!data.config) { data.config = { passMark: 50, test1Enabled: true, test2Enabled: true }; changed = true; }
  if (!data.admins) { data.admins = []; changed = true; }
  if (!data.nextResultId) { data.nextResultId = (data.results || []).length + 1; changed = true; }

  if (data.results) {
    data.results = data.results.map(r => {
      if (r.studentName) return r;
      changed = true;
      return {
        id: r.id, studentName: r.name || 'Unknown', team: r.team || '', registerNumber: '',
        testName: 'Test 1', score: r.score || 0, totalMarks: r.total || 20,
        percentage: r.total ? Math.round((r.score / r.total) * 100) : 0,
        answers: r.answers_json || r.answers || '[]', attemptNumber: 1, duration: 0, browserId: '',
        submittedAt: r.submitted_at || new Date().toISOString()
      };
    });
  }
  if (changed) writeJson(data);
}

function readJson() {
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  if (!data.config) data.config = { passMark: 50, test1Enabled: true, test2Enabled: true };
  if (!data.admins) data.admins = [];
  if (!data.nextResultId) data.nextResultId = (data.results || []).length + 1;
  return data;
}

function writeJson(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function isPg() { return !!DATABASE_URL; }

async function ensureDb() {
  if (isPg() && !pool) await initPostgres();
}

// ------- Row mapping helpers -------

function rowToResult(r) {
  return {
    id: r.id, studentName: r.student_name, team: r.team,
    registerNumber: r.register_number || '', testName: r.test_name,
    score: r.score, totalMarks: r.total_marks, percentage: r.percentage,
    answers: r.answers, attemptNumber: r.attempt_number,
    duration: r.duration, browserId: r.browser_id || '',
    submittedAt: r.submitted_at ? new Date(r.submitted_at).toISOString() : new Date().toISOString()
  };
}

const api = {
  async saveResult(input) {
    await ensureDb();
    if (isPg()) {
      const { rows } = await pool.query(`
        INSERT INTO results (student_name, team, register_number, test_name, score, total_marks, percentage, answers, attempt_number, duration, browser_id)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        RETURNING id, submitted_at
      `, [input.studentName, input.team, input.registerNumber || '', input.testName,
          input.score, input.totalMarks, input.percentage, input.answers,
          input.attemptNumber || 1, input.duration || 0, input.browserId || '']);
      return {
        id: rows[0].id, studentName: input.studentName, team: input.team,
        registerNumber: input.registerNumber || '', testName: input.testName,
        score: input.score, totalMarks: input.totalMarks, percentage: input.percentage,
        answers: input.answers, attemptNumber: input.attemptNumber || 1,
        duration: input.duration || 0, browserId: input.browserId || '',
        submittedAt: new Date(rows[0].submitted_at).toISOString()
      };
    }

    const db = readJson();
    const result = {
      id: db.nextResultId++, studentName: input.studentName, team: input.team,
      registerNumber: input.registerNumber || '', testName: input.testName,
      score: input.score, totalMarks: input.totalMarks, percentage: input.percentage,
      answers: input.answers, attemptNumber: input.attemptNumber || 1,
      duration: input.duration || 0, browserId: input.browserId || '',
      submittedAt: new Date().toISOString()
    };
    db.results.push(result);
    writeJson(db);
    return result;
  },

  async getResults() {
    await ensureDb();
    if (isPg()) {
      const { rows } = await pool.query('SELECT * FROM results ORDER BY submitted_at DESC');
      return rows.map(rowToResult);
    }
    return readJson().results.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  },

  async getResultById(id) {
    await ensureDb();
    if (isPg()) {
      const { rows } = await pool.query('SELECT * FROM results WHERE id = $1', [parseInt(id)]);
      return rows.length ? rowToResult(rows[0]) : null;
    }
    return readJson().results.find(r => r.id === parseInt(id)) || null;
  },

  async getStudentResults(studentName, browserId, testName) {
    await ensureDb();
    if (isPg()) {
      const { rows } = await pool.query(
        'SELECT * FROM results WHERE student_name = $1 AND browser_id = $2 AND test_name = $3 ORDER BY submitted_at DESC',
        [studentName, browserId, testName]
      );
      return rows.map(rowToResult);
    }
    const db = readJson();
    return db.results.filter(r => r.studentName === studentName && r.browserId === browserId && r.testName === testName)
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  },

  async getAttemptNumber(studentName, browserId, testName) {
    const existing = await this.getStudentResults(studentName, browserId, testName);
    return existing.length + 1;
  },

  async deleteResult(id) {
    await ensureDb();
    if (isPg()) {
      const { rowCount } = await pool.query('DELETE FROM results WHERE id = $1', [parseInt(id)]);
      return rowCount > 0;
    }
    const db = readJson();
    const idx = db.results.findIndex(r => r.id === parseInt(id));
    if (idx === -1) return false;
    db.results.splice(idx, 1);
    writeJson(db);
    return true;
  },

  async deleteStudentAttempts(studentName, browserId) {
    await ensureDb();
    if (isPg()) {
      if (browserId) {
        await pool.query('DELETE FROM results WHERE student_name = $1 AND browser_id = $2', [studentName, browserId]);
      } else {
        await pool.query('DELETE FROM results WHERE student_name = $1', [studentName]);
      }
      return true;
    }
    const db = readJson();
    db.results = db.results.filter(r =>
      !(r.studentName === studentName && (r.browserId === browserId || !browserId))
    );
    writeJson(db);
    return true;
  },

  async getConfig() {
    await ensureDb();
    if (isPg()) {
      const { rows } = await pool.query('SELECT * FROM config WHERE id = 1');
      if (!rows.length) return { passMark: 50, test1Enabled: true, test2Enabled: true };
      return { passMark: rows[0].pass_mark, test1Enabled: rows[0].test1_enabled, test2Enabled: rows[0].test2_enabled };
    }
    return readJson().config || { passMark: 50, test1Enabled: true, test2Enabled: true };
  },

  async updateConfig(updates) {
    await ensureDb();
    if (isPg()) {
      const sets = []; const vals = []; let i = 1;
      if (updates.passMark !== undefined) { sets.push(`pass_mark = $${i++}`); vals.push(parseInt(updates.passMark)); }
      if (updates.test1Enabled !== undefined) { sets.push(`test1_enabled = $${i++}`); vals.push(!!updates.test1Enabled); }
      if (updates.test2Enabled !== undefined) { sets.push(`test2_enabled = $${i++}`); vals.push(!!updates.test2Enabled); }
      if (sets.length) {
        await pool.query(`UPDATE config SET ${sets.join(', ')} WHERE id = 1`, vals);
      }
      return await this.getConfig();
    }
    const db = readJson();
    if (!db.config) db.config = { passMark: 50, test1Enabled: true, test2Enabled: true };
    Object.assign(db.config, updates);
    writeJson(db);
    return db.config;
  },

  async getAdminByUsername(username) {
    await ensureDb();
    if (isPg()) {
      const { rows } = await pool.query('SELECT * FROM admins WHERE username = $1', [username]);
      return rows.length ? { id: rows[0].id, username: rows[0].username, password: rows[0].password, created_at: rows[0].created_at } : null;
    }
    return readJson().admins.find(a => a.username === username) || null;
  },

  async createAdmin(username, hashedPassword) {
    await ensureDb();
    if (isPg()) {
      const existing = await this.getAdminByUsername(username);
      if (existing) throw new Error('Admin already exists');
      const { rows } = await pool.query(
        'INSERT INTO admins (username, password) VALUES ($1, $2) RETURNING id, username, created_at',
        [username, hashedPassword]
      );
      return { id: rows[0].id, username: rows[0].username, password: hashedPassword, created_at: rows[0].created_at };
    }
    const db = readJson();
    if (!db.admins) db.admins = [];
    if (db.admins.find(a => a.username === username)) throw new Error('Admin already exists');
    const admin = { id: db.admins.length + 1, username, password: hashedPassword, created_at: new Date().toISOString() };
    db.admins.push(admin);
    writeJson(db);
    return admin;
  },

  async getStats() {
    const results = await this.getResults();
    const totalStudents = new Set(results.map(r => r.studentName + (r.browserId || ''))).size;
    const totalAttempts = results.length;
    const test1Attempts = results.filter(r => r.testName === 'Test 1').length;
    const test2Attempts = results.filter(r => r.testName === 'Test 2').length;
    const scores = results.map(r => r.percentage || 0);
    const today = new Date().toISOString().split('T')[0];
    const todayAttempts = results.filter(r => r.submittedAt && r.submittedAt.startsWith(today)).length;
    const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const highestScore = scores.length ? Math.max(...scores) : 0;
    const lowestScore = scores.length ? Math.min(...scores) : 0;
    return { totalStudents, totalAttempts, test1Attempts, test2Attempts, avgScore, highestScore, lowestScore, todayAttempts };
  },

  async getFilteredResults(filters = {}) {
    let results = await this.getResults();
    if (filters.testName) results = results.filter(r => r.testName === filters.testName);
    if (filters.team) results = results.filter(r => r.team === filters.team);
    if (filters.search) {
      const s = filters.search.toLowerCase();
      results = results.filter(r =>
        (r.studentName || '').toLowerCase().includes(s) ||
        (r.team || '').toLowerCase().includes(s) ||
        (r.registerNumber || '').toLowerCase().includes(s)
      );
    }
    if (filters.dateFrom) results = results.filter(r => r.submittedAt >= filters.dateFrom);
    if (filters.dateTo) results = results.filter(r => r.submittedAt <= filters.dateTo + 'T23:59:59.999Z');
    if (filters.sortBy === 'marks') results.sort((a, b) => b.score - a.score);
    else results.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
    return results;
  }
};

module.exports = api;
