import React, { useEffect, useState } from 'react';
import { X, Droplets, Leaf, Scissors, Bell } from 'lucide-react';

function ReminderToast({ reminders, onDismiss, onComplete }) {
  const [visibleReminders, setVisibleReminders] = useState([]);

  useEffect(() => {
    setVisibleReminders(reminders.slice(0, 3));
  }, [reminders]);

  const getTypeIcon = (type) => {
    switch (type) {
      case 'watering': return <Droplets style={{ width: '20px', height: '20px' }} />;
      case 'fertilizing': return <Leaf style={{ width: '20px', height: '20px' }} />;
      case 'pruning': return <Scissors style={{ width: '20px', height: '20px' }} />;
      default: return <Bell style={{ width: '20px', height: '20px' }} />;
    }
  };

  const getTypeName = (type) => {
    switch (type) {
      case 'watering': return '浇水';
      case 'fertilizing': return '施肥';
      case 'pruning': return '修剪';
      default: return '护理';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'watering': return { bg: '#dbeafe', color: '#2563eb' };
      case 'fertilizing': return { bg: '#dcfce7', color: '#16a34a' };
      case 'pruning': return { bg: '#fef3c7', color: '#d97706' };
      default: return { bg: '#f3f4f6', color: '#4b5563' };
    }
  };

  if (visibleReminders.length === 0) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '80px',
      right: '24px',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      maxWidth: '360px',
    }}>
      {visibleReminders.map((reminder) => {
        const colors = getTypeColor(reminder.type);
        return (
          <div
            key={reminder.id}
            className="card"
            style={{
              padding: '16px',
              animation: 'slideIn 0.3s ease',
              borderLeft: `4px solid ${colors.color}`,
            }}
          >
            <div className="flex items-start gap-3">
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: colors.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: colors.color,
                flexShrink: 0,
              }}>
                {getTypeIcon(reminder.type)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h4 style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  marginBottom: '2px',
                }}>
                  {getTypeName(reminder.type)} - {reminder.herbName}
                </h4>
                <p style={{
                  fontSize: '12px',
                  color: 'var(--text-secondary)',
                  marginBottom: '10px',
                }}>
                  今天需要您的照顾哦 🌿
                </p>
                <div className="flex gap-2">
                  <button
                    className="btn btn-primary"
                    style={{ padding: '6px 12px', fontSize: '12px', flex: 1 }}
                    onClick={() => onComplete(reminder.id)}
                  >
                    已完成
                  </button>
                  <button
                    className="btn btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '12px', flex: 1 }}
                    onClick={() => onDismiss(reminder.id)}
                  >
                    稍后
                  </button>
                </div>
              </div>
              <button
                className="btn btn-secondary"
                style={{ padding: '4px' }}
                onClick={() => onDismiss(reminder.id)}
              >
                <X style={{ width: '14px', height: '14px' }} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ReminderToast;
