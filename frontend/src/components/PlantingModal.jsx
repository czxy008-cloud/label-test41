import React, { useState } from 'react';
import { X, Calendar as CalendarIcon, MapPin, Clock } from 'lucide-react';
import api from '../services/api';

function PlantingModal({ herb, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    plantingDate: new Date().toISOString().split('T')[0],
    location: '',
    notes: '',
    reminderTime: '09:00',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/plantings', {
        herbId: herb.id,
        ...formData,
      });
      onSuccess();
    } catch (error) {
      console.error('创建种植记录失败:', error);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">开始种植 {herb.name}</h2>
          <button className="btn btn-secondary" style={{ padding: '8px' }} onClick={onClose}>
            <X style={{ width: '18px', height: '18px' }} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          padding: '16px',
          background: 'var(--bg-tertiary)',
          borderRadius: '12px',
          marginBottom: '20px',
        }}>
          <img
            src={herb.photo || 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=100'}
            alt={herb.name}
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '8px',
              objectFit: 'cover',
            }}
          />
          <div>
            <h3 style={{ fontWeight: '600' }}>{herb.name}</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              {herb.scientificName}
            </p>
          </div>
        </div>

        <div className="mb-4">
          <label className="label">
            <CalendarIcon style={{ width: '14px', height: '14px', display: 'inline', marginRight: '6px' }} />
            种植日期
          </label>
          <input
            type="date"
            className="input"
            value={formData.plantingDate}
            onChange={(e) => setFormData({ ...formData, plantingDate: e.target.value })}
          />
        </div>

        <div className="mb-4">
          <label className="label">
            <MapPin style={{ width: '14px', height: '14px', display: 'inline', marginRight: '6px' }} />
            种植位置
          </label>
          <input
            type="text"
            className="input"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            placeholder="例如：阳台、花园、客厅..."
          />
        </div>

        <div className="mb-4">
          <label className="label">
            <Clock style={{ width: '14px', height: '14px', display: 'inline', marginRight: '6px' }} />
            每日提醒时间
          </label>
          <input
            type="time"
            className="input"
            value={formData.reminderTime}
            onChange={(e) => setFormData({ ...formData, reminderTime: e.target.value })}
          />
        </div>

        <div className="mb-4">
          <label className="label">备注</label>
          <textarea
            className="textarea"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="记录一些注意事项..."
          />
        </div>

        <div style={{
          padding: '16px',
          background: 'var(--bg-tertiary)',
          borderRadius: '12px',
          marginBottom: '20px',
        }}>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            💡 根据这株植物的特性，系统将自动为您生成护理提醒：
          </p>
          <ul style={{
            fontSize: '13px',
            color: 'var(--text-secondary)',
            marginTop: '8px',
            paddingLeft: '20px',
          }}>
            {herb.wateringFrequency && (
              <li>每 {herb.wateringFrequency} 天浇水一次</li>
            )}
            {herb.fertilizingFrequency && (
              <li>每 {herb.fertilizingFrequency} 天施肥一次</li>
            )}
            {herb.pruningFrequency && (
              <li>每 {herb.pruningFrequency} 天修剪一次</li>
            )}
          </ul>
        </div>

        <div className="flex gap-3">
          <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
            确认种植
          </button>
          <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>
            取消
          </button>
        </div>
        </form>
      </div>
    </div>
  );
}

export default PlantingModal;
