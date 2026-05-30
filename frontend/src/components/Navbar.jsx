import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, BookOpen, Sprout, Bell, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

function Navbar({ pendingReminders }) {
  const location = useLocation();
  const { darkMode, toggleDarkMode } = useTheme();

  const navItems = [
    { path: '/', icon: Home, label: '首页' },
    { path: '/library', icon: BookOpen, label: '图鉴库' },
    { path: '/plantings', icon: Sprout, label: '我的种植' },
    { path: '/reminders', icon: Bell, label: '提醒', badge: pendingReminders },
  ];

  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'var(--bg-primary)',
      borderBottom: '1px solid var(--border-color)',
      backdropFilter: 'blur(10px)',
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '64px',
      }}>
        <Link to="/" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          textDecoration: 'none',
          color: 'var(--text-primary)',
        }}>
          <Sprout style={{ width: '28px', height: '28px', color: 'var(--primary-500)' }} />
          <span style={{ fontSize: '20px', fontWeight: '600' }}>草药园</span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '10px 16px',
                  borderRadius: '10px',
                  textDecoration: 'none',
                  color: isActive ? 'var(--primary-600)' : 'var(--text-secondary)',
                  background: isActive ? 'var(--primary-50)' : 'transparent',
                  transition: 'all 0.2s ease',
                  fontWeight: isActive ? '500' : '400',
                }}
              >
                <item.icon style={{ width: '18px', height: '18px' }} />
                <span style={{ fontSize: '14px' }}>{item.label}</span>
                {item.badge > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '4px',
                    right: '4px',
                    minWidth: '18px',
                    height: '18px',
                    background: '#ef4444',
                    color: 'white',
                    fontSize: '11px',
                    fontWeight: '600',
                    borderRadius: '9px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 5px',
                  }}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
          
          <button
            onClick={toggleDarkMode}
            className="btn btn-secondary"
            style={{ padding: '10px', marginLeft: '8px' }}
            title={darkMode ? '切换到浅色模式' : '切换到深色模式'}
          >
            {darkMode ? <Sun style={{ width: '18px', height: '18px' }} /> : <Moon style={{ width: '18px', height: '18px' }} />}
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
