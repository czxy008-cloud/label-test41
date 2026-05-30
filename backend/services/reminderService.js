const db = require('../database');
const schedule = require('node-schedule');

function generateReminders(plantingId, herbId, plantingDate) {
  const herb = db.prepare('SELECT * FROM herbs WHERE id = ?').get(herbId);
  if (!herb) return;

  const startDate = new Date(plantingDate);
  const insert = db.prepare('INSERT INTO reminders (plantingId, type, dueDate) VALUES (?, ?, ?)');

  const insertMany = db.transaction((reminders) => {
    for (const r of reminders) {
      insert.run(r.plantingId, r.type, r.dueDate);
    }
  });

  const reminders = [];

  for (let i = 1; i <= 30; i++) {
    if (herb.wateringFrequency) {
      const waterDate = new Date(startDate);
      waterDate.setDate(startDate.getDate() + i * herb.wateringFrequency);
      reminders.push({
        plantingId,
        type: 'watering',
        dueDate: waterDate.toISOString().split('T')[0],
      });
    }

    if (herb.fertilizingFrequency) {
      const fertDate = new Date(startDate);
      fertDate.setDate(startDate.getDate() + i * herb.fertilizingFrequency);
      reminders.push({
        plantingId,
        type: 'fertilizing',
        dueDate: fertDate.toISOString().split('T')[0],
      });
    }

    if (herb.pruningFrequency) {
      const pruneDate = new Date(startDate);
      pruneDate.setDate(startDate.getDate() + i * herb.pruningFrequency);
      reminders.push({
        plantingId,
        type: 'pruning',
        dueDate: pruneDate.toISOString().split('T')[0],
      });
    }
  }

  insertMany(reminders);
}

function checkDailyReminders() {
  const today = new Date().toISOString().split('T')[0];
  const reminders = db.prepare(`SELECT r.*, h.name as herbName, p.reminderTime 
    FROM reminders r 
    JOIN plantings p ON r.plantingId = p.id 
    JOIN herbs h ON p.herbId = h.id 
    WHERE DATE(r.dueDate) = DATE(?) AND r.completed = 0`).all(today);
  
  console.log(`🌱 今日有 ${reminders.length} 个待处理的植物护理提醒`);
  return reminders;
}

schedule.scheduleJob('0 0 * * *', () => {
  checkDailyReminders();
});

module.exports = {
  generateReminders,
  checkDailyReminders
};
