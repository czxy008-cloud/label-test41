const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const db = require('./database');
const reminderService = require('./services/reminderService');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

app.get('/api/herbs', (req, res) => {
  try {
    const herbs = db.prepare('SELECT * FROM herbs ORDER BY createdAt DESC').all();
    res.json(herbs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/herbs/:id', (req, res) => {
  try {
    const herb = db.prepare('SELECT * FROM herbs WHERE id = ?').get(req.params.id);
    res.json(herb);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/herbs', upload.single('photo'), (req, res) => {
  try {
    const { name, scientificName, description, habits, lightNeeds, wateringFrequency, fertilizingFrequency, pruningFrequency } = req.body;
    const photo = req.file ? `/uploads/${req.file.filename}` : null;
    
    const result = db.prepare(`INSERT INTO herbs 
      (name, scientificName, description, habits, lightNeeds, wateringFrequency, fertilizingFrequency, pruningFrequency, photo) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      name, 
      scientificName || null, 
      description || null, 
      habits || null, 
      lightNeeds || null,
      wateringFrequency ? parseInt(wateringFrequency) : null,
      fertilizingFrequency ? parseInt(fertilizingFrequency) : null,
      pruningFrequency ? parseInt(pruningFrequency) : null,
      photo
    );
    
    res.json({ id: result.lastInsertRowid, message: '草药添加成功' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/plantings', (req, res) => {
  try {
    const plantings = db.prepare(`SELECT p.*, h.name as herbName, h.photo as herbPhoto 
      FROM plantings p JOIN herbs h ON p.herbId = h.id 
      ORDER BY p.createdAt DESC`).all();
    res.json(plantings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/plantings', (req, res) => {
  try {
    const { herbId, plantingDate, location, notes, reminderTime } = req.body;
    
    const result = db.prepare(`INSERT INTO plantings (herbId, plantingDate, location, notes, reminderTime) 
      VALUES (?, ?, ?, ?, ?)`).run(
      herbId, plantingDate, location || null, notes || null, reminderTime || '09:00'
    );
    
    const plantingId = result.lastInsertRowid;
    reminderService.generateReminders(plantingId, herbId, plantingDate);
    
    res.json({ id: plantingId, message: '种植记录创建成功' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/plantings/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    db.prepare('DELETE FROM plantings WHERE id = ?').run(id);
    db.prepare('DELETE FROM reminders WHERE plantingId = ?').run(id);
    db.prepare('DELETE FROM journals WHERE plantingId = ?').run(id);
    res.json({ message: '种植记录已删除' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reminders', (req, res) => {
  try {
    const { date } = req.query;
    let query = `SELECT r.*, p.herbId, p.reminderTime, h.name as herbName, h.photo as herbPhoto 
      FROM reminders r 
      JOIN plantings p ON r.plantingId = p.id 
      JOIN herbs h ON p.herbId = h.id`;
    
    const params = [];
    if (date) {
      query += ' WHERE DATE(r.dueDate) = DATE(?)';
      params.push(date);
    }
    query += ' ORDER BY r.dueDate ASC';
    
    const reminders = db.prepare(query).all(...params);
    res.json(reminders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/reminders/:id/complete', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    db.prepare('UPDATE reminders SET completed = 1 WHERE id = ?').run(id);
    res.json({ message: '提醒已完成' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/journals/:plantingId', (req, res) => {
  try {
    const plantingId = parseInt(req.params.plantingId);
    const journals = db.prepare('SELECT * FROM journals WHERE plantingId = ? ORDER BY date DESC').all(plantingId);
    res.json(journals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/journals', upload.single('photo'), (req, res) => {
  try {
    const { plantingId, date, content, mood } = req.body;
    const photo = req.file ? `/uploads/${req.file.filename}` : null;
    
    const result = db.prepare(`INSERT INTO journals (plantingId, date, content, photo, mood) 
      VALUES (?, ?, ?, ?, ?)`).run(parseInt(plantingId), date, content || null, photo, mood || null);
    
    res.json({ id: result.lastInsertRowid, message: '日记记录成功' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/journals/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    db.prepare('DELETE FROM journals WHERE id = ?').run(id);
    res.json({ message: '日记已删除' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`🌿 草药种植助手后端运行在 http://localhost:${PORT}`);
  reminderService.checkDailyReminders();
});
