import express from 'express';
import sqlite3 from 'sqlite3';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import chokidar from 'chokidar';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Database configuration
const DB_PATH = path.join(__dirname, 'msgstore.db');
let dbLastModified = null;
let cachedData = {};

// Demo data for fallback
const demoData = {
  messages: [
    {
      timestamp: '2024-01-15 14:30:00',
      group_name: 'Support Technique',
      sender_jid: '+33612345678@s.whatsapp.net',
      message: 'Nouvelle installation de pylône terminée sur le site de Paris Nord'
    },
    {
      timestamp: '2024-01-15 14:32:00',
      group_name: 'Support Technique',
      sender_jid: 'You',
      message: 'Parfait, merci pour la confirmation'
    },
    {
      timestamp: '2024-01-15 15:15:00',
      group_name: 'Maintenance Équipes',
      sender_jid: '+33687654321@s.whatsapp.net',
      message: 'Maintenance préventive programmée pour demain sur site Lyon'
    },
    {
      timestamp: '2024-01-16 09:00:00',
      group_name: 'Support Technique',
      sender_jid: '+33698765432@s.whatsapp.net',
      message: 'Panne détectée sur antenne secteur 3, réparation en cours'
    },
    {
      timestamp: '2024-01-16 11:30:00',
      group_name: 'Audit Qualité',
      sender_jid: '+33612789456@s.whatsapp.net',
      message: 'Audit de contrôle terminé, rapport disponible'
    }
  ],
  groups: ['Support Technique', 'Maintenance Équipes', 'Audit Qualité']
};

// Check if database exists and is accessible
function isDatabaseAvailable() {
  try {
    return fs.existsSync(DB_PATH) && fs.statSync(DB_PATH).size > 0;
  } catch (error) {
    return false;
  }
}

// Get database modification time
function getDbModificationTime() {
  try {
    return fs.statSync(DB_PATH).mtime.getTime();
  } catch (error) {
    return null;
  }
}

// Watch for database file changes
if (isDatabaseAvailable()) {
  chokidar.watch(DB_PATH).on('change', () => {
    console.log('Database file changed, clearing cache...');
    cachedData = {};
    dbLastModified = getDbModificationTime();
  });
}

// Execute query with error handling
function executeQuery(query, params = []) {
  return new Promise((resolve, reject) => {
    if (!isDatabaseAvailable()) {
      resolve([]);
      return;
    }

    const db = new sqlite3.Database(DB_PATH, sqlite3.OPEN_READONLY, (err) => {
      if (err) {
        console.error('Database connection error:', err);
        resolve([]);
        return;
      }
    });

    db.all(query, params, (err, rows) => {
      if (err) {
        console.error('Query execution error:', err);
        resolve([]);
      } else {
        resolve(rows || []);
      }
      db.close();
    });
  });
}

// API Routes

// Get messages with filters
app.get('/api/messages', async (req, res) => {
  try {
    const { limit = '100', since, group } = req.query;
    
    let query = `
      SELECT 
        datetime(m.timestamp / 1000, 'unixepoch', 'localtime') AS timestamp,
        c.subject AS group_name,
        COALESCE(j.raw_string, 'You') AS sender_jid,
        m.text_data AS message
      FROM message m
      LEFT JOIN chat c ON m.chat_row_id = c._id
      LEFT JOIN jid j ON m.sender_jid_row_id = j._id
      WHERE m.text_data IS NOT NULL
        AND c.jid_row_id IN (
          SELECT _id FROM jid WHERE raw_string LIKE '%@g.us'
        )
    `;
    
    const params = [];
    
    if (group && group !== 'all') {
      query += ' AND c.subject = ?';
      params.push(group);
    }
    
    if (since) {
      const hoursMap = { '24h': 24, '7d': 168, '30d': 720 };
      const hours = hoursMap[since] || 24;
      query += ' AND m.timestamp >= ?';
      params.push((Date.now() - hours * 60 * 60 * 1000) * 1000);
    }
    
    query += ' ORDER BY m.timestamp DESC';
    
    if (limit !== 'all') {
      query += ' LIMIT ?';
      params.push(parseInt(limit));
    }
    
    const messages = await executeQuery(query, params);
    
    // Use demo data if no real data
    if (messages.length === 0 && !isDatabaseAvailable()) {
      return res.json(demoData.messages);
    }
    
    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.json(demoData.messages);
  }
});

// Get statistics
app.get('/api/stats', async (req, res) => {
  try {
    const totalQuery = `
      SELECT COUNT(*) as total
      FROM message m
      LEFT JOIN chat c ON m.chat_row_id = c._id
      WHERE m.text_data IS NOT NULL
        AND c.jid_row_id IN (
          SELECT _id FROM jid WHERE raw_string LIKE '%@g.us'
        )
    `;
    
    const dailyQuery = `
      SELECT 
        date(m.timestamp / 1000, 'unixepoch', 'localtime') AS date,
        COUNT(*) as count
      FROM message m
      LEFT JOIN chat c ON m.chat_row_id = c._id
      WHERE m.text_data IS NOT NULL
        AND c.jid_row_id IN (
          SELECT _id FROM jid WHERE raw_string LIKE '%@g.us'
        )
        AND m.timestamp >= ?
      GROUP BY date
      ORDER BY date DESC
      LIMIT 30
    `;
    
    const sendersQuery = `
      SELECT 
        COALESCE(j.raw_string, 'You') as sender,
        COUNT(*) as count
      FROM message m
      LEFT JOIN chat c ON m.chat_row_id = c._id
      LEFT JOIN jid j ON m.sender_jid_row_id = j._id
      WHERE m.text_data IS NOT NULL
        AND c.jid_row_id IN (
          SELECT _id FROM jid WHERE raw_string LIKE '%@g.us'
        )
      GROUP BY sender
      ORDER BY count DESC
      LIMIT 10
    `;
    
    const thirtyDaysAgo = (Date.now() - 30 * 24 * 60 * 60 * 1000) * 1000;
    
    const [totalResult, dailyStats, topSenders] = await Promise.all([
      executeQuery(totalQuery),
      executeQuery(dailyQuery, [thirtyDaysAgo]),
      executeQuery(sendersQuery)
    ]);
    
    const stats = {
      total: totalResult[0]?.total || 0,
      daily: dailyStats,
      topSenders: topSenders
    };
    
    // Use demo stats if no real data
    if (stats.total === 0 && !isDatabaseAvailable()) {
      const demoStats = {
        total: 150,
        daily: [
          { date: '2024-01-16', count: 12 },
          { date: '2024-01-15', count: 18 },
          { date: '2024-01-14', count: 8 },
          { date: '2024-01-13', count: 15 },
          { date: '2024-01-12', count: 22 }
        ],
        topSenders: [
          { sender: '+33612345678@s.whatsapp.net', count: 45 },
          { sender: 'You', count: 38 },
          { sender: '+33687654321@s.whatsapp.net', count: 32 },
          { sender: '+33698765432@s.whatsapp.net', count: 25 }
        ]
      };
      return res.json(demoStats);
    }
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Get operation classifications
app.get('/api/operations', async (req, res) => {
  try {
    const operationsQuery = `
      SELECT m.text_data as message
      FROM message m
      LEFT JOIN chat c ON m.chat_row_id = c._id
      WHERE m.text_data IS NOT NULL
        AND c.jid_row_id IN (
          SELECT _id FROM jid WHERE raw_string LIKE '%@g.us'
        )
    `;
    
    const messages = await executeQuery(operationsQuery);
    
    const operations = {
      'Création d\'un nouveau site': 0,
      'Maintenance préventive': 0,
      'Maintenance corrective': 0,
      'Upgrade / Modernisation': 0,
      'Audit': 0,
      'Démantèlement': 0
    };
    
    const keywords = {
      'Création d\'un nouveau site': ['fondation', 'pylône', 'antenne', 'installation'],
      'Maintenance préventive': ['inspection', 'maintenance'],
      'Maintenance corrective': ['panne', 'réparation'],
      'Upgrade / Modernisation': ['upgrade', 'modernisation', 'swap'],
      'Audit': ['audit', 'contrôle'],
      'Démantèlement': ['démantèlement', 'dépose']
    };
    
    messages.forEach(row => {
      const message = (row.message || '').toLowerCase();
      Object.entries(keywords).forEach(([category, words]) => {
        if (words.some(word => message.includes(word))) {
          operations[category]++;
        }
      });
    });
    
    // Use demo operations if no real data
    if (messages.length === 0 && !isDatabaseAvailable()) {
      const demoOperations = {
        'Création d\'un nouveau site': 25,
        'Maintenance préventive': 35,
        'Maintenance corrective': 18,
        'Upgrade / Modernisation': 12,
        'Audit': 8,
        'Démantèlement': 3
      };
      return res.json(demoOperations);
    }
    
    res.json(operations);
  } catch (error) {
    console.error('Error fetching operations:', error);
    res.status(500).json({ error: 'Failed to fetch operations' });
  }
});

// Get available groups
app.get('/api/groups', async (req, res) => {
  try {
    const groupsQuery = `
      SELECT DISTINCT c.subject as group_name
      FROM chat c
      WHERE c.jid_row_id IN (
        SELECT _id FROM jid WHERE raw_string LIKE '%@g.us'
      )
      AND c.subject IS NOT NULL
      ORDER BY c.subject
    `;
    
    const groups = await executeQuery(groupsQuery);
    const groupNames = groups.map(g => g.group_name);
    
    // Use demo groups if no real data
    if (groupNames.length === 0 && !isDatabaseAvailable()) {
      return res.json(demoData.groups);
    }
    
    res.json(groupNames);
  } catch (error) {
    console.error('Error fetching groups:', error);
    res.json(demoData.groups);
  }
});

// Health check
app.get('/api/health', (req, res) => {
  const dbExists = isDatabaseAvailable();
  const currentModTime = getDbModificationTime();
  
  res.json({
    database: dbExists ? 'connected' : 'missing',
    lastModified: currentModTime,
    usingDemoData: !dbExists
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Database available: ${isDatabaseAvailable()}`);
  if (!isDatabaseAvailable()) {
    console.log('Using demo data - place msgstore.db in the project root to use real data');
  }
});