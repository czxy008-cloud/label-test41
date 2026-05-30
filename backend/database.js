const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'herb_garden.db');
const db = new Database(dbPath, { verbose: console.log });

db.exec(`CREATE TABLE IF NOT EXISTS herbs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  scientificName TEXT,
  description TEXT,
  habits TEXT,
  lightNeeds TEXT,
  wateringFrequency INTEGER,
  fertilizingFrequency INTEGER,
  pruningFrequency INTEGER,
  photo TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

db.exec(`CREATE TABLE IF NOT EXISTS plantings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  herbId INTEGER NOT NULL,
  plantingDate DATE NOT NULL,
  location TEXT,
  notes TEXT,
  reminderTime TEXT DEFAULT '09:00',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (herbId) REFERENCES herbs(id)
)`);

db.exec(`CREATE TABLE IF NOT EXISTS reminders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  plantingId INTEGER NOT NULL,
  type TEXT NOT NULL,
  dueDate DATE NOT NULL,
  completed BOOLEAN DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (plantingId) REFERENCES plantings(id)
)`);

db.exec(`CREATE TABLE IF NOT EXISTS journals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  plantingId INTEGER NOT NULL,
  date DATE NOT NULL,
  content TEXT,
  photo TEXT,
  mood TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (plantingId) REFERENCES plantings(id)
)`);

const count = db.prepare('SELECT COUNT(*) as count FROM herbs').get();
if (count.count === 0) {
  const insertHerb = db.prepare(`INSERT INTO herbs 
    (name, scientificName, description, habits, lightNeeds, wateringFrequency, fertilizingFrequency, pruningFrequency, photo) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  
  insertHerb.run(
    '薄荷',
    'Mentha',
    '薄荷是一种常见的香草植物，具有清凉的香气和多种药用价值。可以用于泡茶、调味和制作草药。',
    '喜湿润环境，生长迅速，容易繁殖。建议盆栽种植以免过度蔓延。',
    '充足散射光',
    2,
    14,
    30,
    'https://images.unsplash.com/photo-1629157297255-f1e6a4c9fc91?w=400'
  );
  
  insertHerb.run(
    '罗勒',
    'Ocimum basilicum',
    '罗勒是一种香气浓郁的香草，常用于意大利料理。它具有舒缓神经、促进消化的功效。',
    '喜温暖湿润气候，不耐寒。生长季节需要充足的水分和营养。',
    '全日照',
    3,
    10,
    20,
    'https://images.unsplash.com/photo-1628556281207-08fa97a44a2c?w=400'
  );
  
  insertHerb.run(
    '薰衣草',
    'Lavandula',
    '薰衣草以其独特的紫色花朵和宁静的香气闻名。有助于放松身心、改善睡眠。',
    '喜阳光充足、通风良好的环境。耐干旱，忌水湿。',
    '全日照',
    7,
    30,
    60,
    'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=400'
  );
  
  insertHerb.run(
    '迷迭香',
    'Rosmarinus officinalis',
    '迷迭香是一种常绿灌木，具有强烈的香气。可以增强记忆力、促进血液循环。',
    '喜温暖气候，耐旱性强。适合在排水良好的土壤中生长。',
    '全日照',
    7,
    21,
    45,
    'https://images.unsplash.com/photo-1611909023032-2d6b3134ecba?w=400'
  );
}

module.exports = db;
