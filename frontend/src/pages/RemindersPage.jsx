import React, { useState, useEffect } from 'react';
import { Droplets, Leaf, Scissors, Check, Bell } from 'lucide-react';
import api from '../services/api';

function RemindersPage({ onUpdate }) {
  const [reminders, setReminders] = useState([]);
  const [filter, setFilter] = useState('pending');

  useEffect(() => {
    fetchReminders();
  }, [filter]);

  const fetchReminders = async () => {
    try {
      const response = await api.get('/reminders');
      let data = response.data;
      
      if (filter === 'pending') {
        data = data.filter(r => !r.completed);
      } else if (filter === 'completed') {
        data = data.filter(r => r.completed);
      }
      
      setReminders(data.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)));
    } catch (error) {
      console.error('获取提醒失败:', error);
    }
  };

  const handleComplete = async (id) => {
    try {
      await api.put(`/reminders/${id}/complete`);
      fetchReminders();
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('完成提醒失败:', error);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'watering':
        return <Droplets style={{ width: '20px', height: '20px' }} />;
      case 'fertilizing':
        return <Leaf style={{ width: '20px', height: '20px' }} />;
      case 'pruning':
        return <Scissors style={{ width: '20px', height: '20px' }} />;
      default:
        return <Bell style={{ width: '20px', height: '20px' }} />;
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
      case 'watering': return '#3b82f6';
      case 'fertilizing': return '#22c55e';
      case 'pruning': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date(new Date().toDateString());
  };

  return (
    <div className="page-container">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '4px' }}>
            🔔 智能提醒
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            植物护理提醒，让您的草药茁壮成长
          </p>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {[
          { key: 'pending', label: '待处理' },
          { key: 'completed', label: '已完成' },
          { key: 'all', label: '全部' },
        ].map((item) => (
          <button
            key={item.key}
            className={filter === item.key ? 'btn btn-primary' : 'btn btn-secondary'}
            onClick={() => setFilter(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {reminders.length === 0 ? (
        <div className="card" style={{
          padding: '60px 24px',
          textAlign: 'center',
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'var(--bg-tertiary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
          }}>
            <Bell style={{ width: '40px', height: '40px', color: 'var(--text-muted)' }} />
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>
            {filter === 'pending' ? '暂无待处理提醒' : '暂无提醒记录'}
          </h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            {filter === 'pending' 
              ? '您的植物都被照顾得很好！' 
              : '开始种植后，系统会自动生成护理提醒'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2">
          {reminders.map((reminder) => (
            <div
              key={reminder.id}
              className="card"
              style={{
                padding: '20px',
                opacity: reminder.completed ? 0.6 : 1,
              }}
            >
              <div className="flex items-start gap-4">
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: `${getTypeColor(reminder.type)}20`,
                  color: getTypeColor(reminder.type),
                  flexShrink: 0,
                }}>
                  {getTypeIcon(reminder.type)}
                </div>
                
                <div style={{ flex: 1 }}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 style={{
                        fontSize: '16px',
                        fontWeight: '600',
                        marginBottom: '4px',
                      }}>
                        {getTypeName(reminder.type)} - {reminder.herbName}
                      </h4>
                      <div className="flex items-center gap-2">
                        <span style={{
                          fontSize: '13px',
                          color: isOverdue(reminder.dueDate) && !reminder.completed
                            ? '#ef4444'
                            : 'var(--text-secondary)',
                        }}>
                          {new Date(reminder.dueDate).toLocaleDateString('zh-CN', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                          {isOverdue(reminder.dueDate) && !reminder.completed && ' (已逾期)'}
                        </span>
                      </div>
                    </div>
                    
                    {!reminder.completed && (
                      <button
                        className="btn btn-primary"
                        style={{ padding: '8px' }}
                        onClick={() => handleComplete(reminder.id)}
                      >
                        <Check style={{ width: '16px', height: '16px' }} />
                      </button>
                    )}
                  </div>
                  
                  {reminder.completed && (
                    <span className="badge badge-success mt-2">
                      <Check style={{ width: '12px', height: '12px', marginRight: '4px' }} />
                      已完成
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default RemindersPage;
