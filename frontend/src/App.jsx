import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ReminderToast from './components/ReminderToast';
import HomePage from './pages/HomePage';
import HerbLibraryPage from './pages/HerbLibraryPage';
import PlantingsPage from './pages/PlantingsPage';
import RemindersPage from './pages/RemindersPage';
import JournalPage from './pages/JournalPage';
import api from './services/api';

function App() {
  const [reminders, setReminders] = useState([]);
  const [dismissedReminders, setDismissedReminders] = useState(new Set());
  const [triggeredReminders, setTriggeredReminders] = useState(new Set());
  const triggeredRef = useRef(new Set());

  const isTimeReached = (reminderTime) => {
    if (!reminderTime) return false;
    const now = new Date();
    const [hours, minutes] = reminderTime.split(':').map(Number);
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const targetMinutes = hours * 60 + minutes;
    return currentMinutes >= targetMinutes;
  };

  const getTodayKey = () => {
    return new Date().toISOString().split('T')[0];
  };

  const getReminderKey = (reminder) => {
    return `${getTodayKey()}-${reminder.id}`;
  };

  const fetchReminders = useCallback(async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await api.get(`/reminders?date=${today}`);
      const pendingReminders = response.data.filter(r => !r.completed);
      setReminders(pendingReminders);
      
      const dueReminders = pendingReminders.filter(r => {
        const key = getReminderKey(r);
        return isTimeReached(r.reminderTime) && !triggeredRef.current.has(key);
      });

      if (dueReminders.length > 0) {
        dueReminders.forEach(reminder => {
          const key = getReminderKey(reminder);
          triggeredRef.current.add(key);
          setTriggeredReminders(prev => new Set([...prev, key]));
          
          if (!dismissedReminders.has(reminder.id)) {
            if (Notification.permission === 'granted') {
              showBrowserNotification(reminder);
            }
          }
        });
      }
    } catch (error) {
      console.error('获取提醒失败:', error);
    }
  }, [dismissedReminders]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    
    fetchReminders();
    const interval = setInterval(fetchReminders, 60 * 1000);
    
    return () => clearInterval(interval);
  }, [fetchReminders]);

  const showBrowserNotification = (reminder) => {
    const typeNames = {
      watering: '浇水',
      fertilizing: '施肥',
      pruning: '修剪',
    };
    
    new Notification(`🌿 ${reminder.herbName} 需要${typeNames[reminder.type] || '护理'}`, {
      body: '点击查看详情',
      icon: reminder.herbPhoto || '/favicon.ico',
    });
  };

  const handleDismiss = (id) => {
    setDismissedReminders(prev => new Set([...prev, id]));
  };

  const handleComplete = async (id) => {
    try {
      await api.put(`/reminders/${id}/complete`);
      setDismissedReminders(prev => new Set([...prev, id]));
      fetchReminders();
    } catch (error) {
      console.error('完成提醒失败:', error);
    }
  };

  const activeReminders = reminders.filter(r => 
    !dismissedReminders.has(r.id) && triggeredRef.current.has(getReminderKey(r))
  );

  return (
    <div className="app">
      <Navbar pendingReminders={reminders.length} />
      
      <ReminderToast
        reminders={activeReminders}
        onDismiss={handleDismiss}
        onComplete={handleComplete}
      />
      
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/library" element={<HerbLibraryPage />} />
          <Route path="/plantings" element={<PlantingsPage />} />
          <Route path="/reminders" element={<RemindersPage onUpdate={fetchReminders} />} />
          <Route path="/journal/:plantingId" element={<JournalPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
