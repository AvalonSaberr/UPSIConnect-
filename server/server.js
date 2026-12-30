require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '5mb' }));

// --- Minimum Cybersecurity: OWASP Standard Security Headers ---
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob: https:; img-src 'self' data: blob: https:;"
  );
  next();
});

// --- Minimum Cybersecurity: In-Memory Request Rate Limiter (120 req/min per IP) ---
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 120;

// Periodic cleanup to avoid memory leak
setInterval(() => {
  const now = Date.now();
  for (const [ip, record] of rateLimitMap.entries()) {
    if (now - record.startTime > RATE_LIMIT_WINDOW_MS) {
      rateLimitMap.delete(ip);
    }
  }
}, 5 * 60 * 1000);

app.use('/api', (req, res, next) => {
  if (req.path === '/health') return next();

  const clientIp = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').toString().split(',')[0].trim();
  const now = Date.now();
  let record = rateLimitMap.get(clientIp);

  if (!record || (now - record.startTime > RATE_LIMIT_WINDOW_MS)) {
    record = { startTime: now, count: 1 };
    rateLimitMap.set(clientIp, record);
  } else {
    record.count++;
  }

  res.setHeader('X-RateLimit-Limit', RATE_LIMIT_MAX_REQUESTS);
  res.setHeader('X-RateLimit-Remaining', Math.max(0, RATE_LIMIT_MAX_REQUESTS - record.count));

  if (record.count > RATE_LIMIT_MAX_REQUESTS) {
    res.setHeader('Retry-After', '60');
    return res.status(429).json({
      error: 'Too many requests from this IP address. Please slow down and try again later.',
      retryAfter: 60
    });
  }

  next();
});

// --- Minimum Cybersecurity: Input Sanitization (Recursive XSS Stripping) ---
function sanitizePayload(obj) {
  if (typeof obj === 'string') {
    return obj
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/\son\w+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+)/gi, '');
  }
  if (Array.isArray(obj)) {
    return obj.map(sanitizePayload);
  }
  if (obj && typeof obj === 'object') {
    const cleaned = {};
    for (const key of Object.keys(obj)) {
      cleaned[key] = sanitizePayload(obj[key]);
    }
    return cleaned;
  }
  return obj;
}

app.use((req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizePayload(req.body);
  }
  next();
});

// Ensure data directory exists before opening SQLite DB
const dataDir = path.resolve(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.resolve(dataDir, 'upsiconnect.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to open DB', err);
    process.exit(1);
  }
  console.log('Connected to SQLite DB at', dbPath);
});

const initSql = `
CREATE TABLE IF NOT EXISTS state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  json TEXT NOT NULL
);
INSERT OR IGNORE INTO state (id, json) VALUES (1, '{}');

CREATE TABLE IF NOT EXISTS social_hub (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  json TEXT NOT NULL
);
INSERT OR IGNORE INTO social_hub (id, json) VALUES (1, '{"forumPosts":[],"blogPosts":[],"groups":[],"groupChats":{},"directMessages":{},"groupStudySessions":[],"publicProfiles":[],"reviews":[]}');
`;

db.exec(initSql, (err) => {
  if (err) console.error('Error initializing DB', err);
});

function getState(callback) {
  db.get('SELECT json FROM state WHERE id = 1', (err, row) => {
    if (err) return callback(err);
    const data = row?.json ? JSON.parse(row.json) : {};
    callback(null, data);
  });
}

function setState(newState, callback) {
  const json = JSON.stringify(newState);
  db.run('UPDATE state SET json = ? WHERE id = 1', [json], function (err) {
    callback(err);
  });
}

function getSocialHub(callback) {
  db.get('SELECT json FROM social_hub WHERE id = 1', (err, row) => {
    if (err) return callback(err);
    let data = { forumPosts: [], blogPosts: [], groups: [], groupChats: {}, publicProfiles: [], reviews: [] };
    try {
      if (row?.json) data = { ...data, ...JSON.parse(row.json) };
    } catch (e) {}
    callback(null, data);
  });
}

function setSocialHub(newSocial, callback) {
  const json = JSON.stringify(newSocial);
  db.run('UPDATE social_hub SET json = ? WHERE id = 1', [json], function (err) {
    callback(err);
  });
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'online', mode: 'vite-tunnel-ready', timestamp: new Date().toISOString() });
});

// GET full state
app.get('/api/state', (req, res) => {
  getState((err, data) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(data);
  });
});

// PATCH partial state (merge)
app.patch('/api/state', (req, res) => {
  const patch = req.body;
  getState((err, current) => {
    if (err) return res.status(500).json({ error: err.message });
    const updated = { ...current, ...patch };
    setState(updated, (err2) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json(updated);
    });
  });
});

// GET shared online social hub (forums, blogs, groups, group chats, public student profiles)
app.get('/api/social', (req, res) => {
  getSocialHub((err, data) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(data);
  });
});

// POST incremental online social action
app.post('/api/social', (req, res) => {
  const { action, payload } = req.body || {};
  getSocialHub((err, hub) => {
    if (err) return res.status(500).json({ error: err.message });

    if (action === 'UPSERT_PROFILE' && payload?.id) {
      const idx = hub.publicProfiles.findIndex((p) => p.id === payload.id);
      if (idx >= 0) hub.publicProfiles[idx] = { ...hub.publicProfiles[idx], ...payload };
      else hub.publicProfiles.unshift(payload);
    } else if (action === 'ADD_FORUM_POST' && payload?.id) {
      if (!hub.forumPosts.some((p) => p.id === payload.id)) {
        hub.forumPosts.unshift(payload);
      }
    } else if (action === 'ADD_FORUM_REPLY' && payload?.postId && payload?.reply) {
      const post = hub.forumPosts.find((p) => p.id === payload.postId);
      if (post) {
        if (!post.replies) post.replies = [];
        post.replies.push(payload.reply);
      }
    } else if (action === 'ADD_BLOG_POST' && payload?.id) {
      if (!hub.blogPosts.some((b) => b.id === payload.id)) {
        hub.blogPosts.unshift(payload);
      }
    } else if (action === 'CREATE_GROUP' && payload?.id) {
      if (!hub.groups.some((g) => g.id === payload.id)) {
        hub.groups.push(payload);
      }
    } else if (action === 'SEND_GROUP_MESSAGE' && payload?.groupId && payload?.message) {
      if (!hub.groupChats[payload.groupId]) hub.groupChats[payload.groupId] = [];
      hub.groupChats[payload.groupId].push(payload.message);
      if (hub.groupChats[payload.groupId].length > 100) {
        hub.groupChats[payload.groupId] = hub.groupChats[payload.groupId].slice(-100);
      }
    } else if (action === 'SEND_DIRECT_MESSAGE' && payload?.conversationId && payload?.message) {
      if (!hub.directMessages) hub.directMessages = {};
      if (!hub.directMessages[payload.conversationId]) hub.directMessages[payload.conversationId] = [];
      hub.directMessages[payload.conversationId].push(payload.message);
      if (hub.directMessages[payload.conversationId].length > 150) {
        hub.directMessages[payload.conversationId] = hub.directMessages[payload.conversationId].slice(-150);
      }
    } else if (action === 'UPSERT_GROUP_STUDY_SESSION' && payload?.id) {
      if (!Array.isArray(hub.groupStudySessions)) hub.groupStudySessions = [];
      const idx = hub.groupStudySessions.findIndex((s) => s.id === payload.id);
      if (idx >= 0) hub.groupStudySessions[idx] = { ...hub.groupStudySessions[idx], ...payload };
      else hub.groupStudySessions.unshift(payload);
    } else if (action === 'REMOVE_PROFILE' && payload?.id) {
      hub.publicProfiles = (hub.publicProfiles || []).filter(p => p.id !== payload.id);
    } else if (action === 'ADD_REVIEW' && payload?.id) {
      if (!Array.isArray(hub.reviews)) hub.reviews = [];
      if (!hub.reviews.some((r) => r.id === payload.id)) {
        hub.reviews.unshift(payload);
        if (hub.reviews.length > 200) {
          hub.reviews = hub.reviews.slice(0, 200);
        }
      }
    }

    setSocialHub(hub, (err2) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json(hub);
    });
  });
});

// --- Serve Static Production Frontend (Render / Full-Stack Web Mode) ---
const distDir = path.resolve(__dirname, '../dist');
const assetsDir = path.resolve(__dirname, '../assets');
const rootDir = path.resolve(__dirname, '..');

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
}
if (fs.existsSync(assetsDir)) {
  app.use('/assets', express.static(assetsDir));
}
app.get('/sw.js', (req, res) => {
  const swPath = path.join(rootDir, 'sw.js');
  if (fs.existsSync(swPath)) return res.sendFile(swPath);
  res.status(404).end();
});
app.get('/manifest.json', (req, res) => {
  const manifestPath = path.join(rootDir, 'manifest.json');
  if (fs.existsSync(manifestPath)) return res.sendFile(manifestPath);
  res.status(404).end();
});

// SPA fallback for non-API routes
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  const indexPath = path.join(distDir, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  res.status(404).send('Frontend build not found. Run "npm run build" first.');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`UPSIConnect+ Web & API server listening on port ${PORT}`);
});
