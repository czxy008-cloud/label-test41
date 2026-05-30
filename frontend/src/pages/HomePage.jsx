import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Droplets, Scissors, Plus, BookOpen, Calendar, Heart } from 'lucide-react';
import api from '../services/api';

function HomePage() {
  const [stats, setStats] = useState({ herbs: 0, plantings: 0, reminders: 0 });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [herbsRes, plantingsRes, remindersRes] = await Promise.all([
        api.get('/herbs'),
        api.get('/plantings'),
        api.get('/reminders'),
      ]);
      
      const today = new Date().toISOString().split('T')[0];
      const todayReminders = remindersRes.data.filter(r => 
        !r.completed && r.dueDate <= today
      );
      
      setStats({
        herbs: herbsRes.data.length,
        plantings: plantingsRes.data.length,
        reminders: todayReminders.length,
      });
    } catch (error) {
      console.error('获取统计数据失败:', error);
    }
  };

  const quickActions = [
    { 
      icon: BookOpen,
      title: '浏览图鉴',
      desc: '探索各种草药',
      link: '/library',
      color: 'var(--primary-500)',
    },
    { 
      icon: Plus,
      title: '开始种植',
      desc: '添加新植物',
      link: '/library',
      color: '#3b82f6',
    },
    { 
      icon: Calendar,
      title: '查看提醒',
      desc: '今日待办事项',
      link: '/reminders',
      color: '#f59e0b',
    },
    { 
      icon: Heart,
      title: '成长记录',
      desc: '记录植物变化',
      link: '/plantings',
      color: '#ec4899',
    },
  ];

  return (
    <div className="page-container">
      <div style={{
        padding: '48px 0 32px',
        textAlign: 'center',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '20px',
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '24px',
            background: 'linear-gradient(135deg, var(--primary-400), var(--primary-600))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 12px 24px rgba(34, 197, 94, 0.3)',
          }}>
            <Sprout style={{ width: '40px', height: '40px', color: 'white' }} />
          </div>
        </div>
        <h1 style={{
          fontSize: '36px',
          fontWeight: '700',
          marginBottom: '12px',
          background: 'linear-gradient(135deg, var(--primary-600), var(--primary-400))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          欢迎来到草药园
        </h1>
        <p style={{
          fontSize: '18px',
          color: 'var(--text-secondary)',
        }}>
          用心呵护每一株植物，记录它们的成长历程 🌿
        </p>
      </div>

      <div className="grid grid-cols-3" style={{ marginBottom: '40px' }}>
        <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, var(--primary-100), var(--primary-200))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px',
          }}>
            <BookOpen style={{ width: '28px', height: '28px', color: 'var(--primary-600)' }} />
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--text-primary)' }}>
            {stats.herbs}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            草药种类
          </div>
        </div>

        <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px',
          }}>
            <Sprout style={{ width: '28px', height: '28px', color: '#2563eb' }} />
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--text-primary)' }}>
            {stats.plantings}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            正在种植
          </div>
        </div>

        <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px',
          }}>
            <Droplets style={{ width: '28px', height: '28px', color: '#d97706' }} />
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--text-primary)' }}>
            {stats.reminders}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            今日待办
          </div>
        </div>
      </div>

      <h2 style={{
        fontSize: '20px',
        fontWeight: '600',
        marginBottom: '20px',
      }}>
        快捷操作
      </h2>

      <div className="grid grid-cols-4">
        {quickActions.map((action, index) => (
          <Link to={action.link} key={index} className="card" style={{
            padding: '24px',
            textDecoration: 'none',
            color: 'inherit',
          }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: `${action.color}20`,
            }}>
              <action.icon style={{ width: '24px', height: '24px', color: action.color }} />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>
              {action.title}
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              {action.desc}
            </p>
          </Link>
        ))}
      </div>

      <div className="card" style={{
        marginTop: '40px',
        padding: '32px',
        background: 'linear-gradient(135deg, var(--primary-50), #ecfdf5)',
        border: '1px solid var(--primary-200)',
      }}>
        <div className="flex items-center gap-4">
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '20px',
            background: 'linear-gradient(135deg, var(--primary-400), var(--primary-600))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Scissors style={{ width: '32px', height: '32px', color: 'white' }} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px' }}>
              草药小知识
            </h3>
            <p style={{ color: 'var(--text-secondary)' }}>
              不同的草药有不同的光照需求。薄荷喜欢散射光，而薰衣草和迷迭香则需要充足的阳光。
              了解每株植物的习性，才能让它们茁壮成长！
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
