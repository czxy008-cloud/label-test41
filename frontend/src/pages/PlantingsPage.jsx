import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Calendar, MapPin, Trash2, BookHeart } from 'lucide-react';
import api from '../services/api';

function PlantingsPage() {
  const [plantings, setPlantings] = useState([]);

  useEffect(() => {
    fetchPlantings();
  }, []);

  const fetchPlantings = async () => {
    try {
      const response = await api.get('/plantings');
      setPlantings(response.data);
    } catch (error) {
      console.error('获取种植记录失败:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('确定要删除这条种植记录吗？相关的提醒和日记也会被删除。')) {
      try {
        await api.delete(`/plantings/${id}`);
        fetchPlantings();
      } catch (error) {
        console.error('删除种植记录失败:', error);
      }
    }
  };

  const getDaysPlanted = (plantingDate) => {
    const start = new Date(plantingDate);
    const now = new Date();
    const diffTime = Math.abs(now - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="page-container">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '4px' }}>
            🌱 我的种植
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            管理您正在种植的草药
          </p>
        </div>
        <Link to="/library" className="btn btn-primary">
          <Sprout style={{ width: '18px', height: '18px' }} />
          添加植物
        </Link>
      </div>

      {plantings.length === 0 ? (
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
            <Sprout style={{ width: '40px', height: '40px', color: 'var(--text-muted)' }} />
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>
            还没有种植记录
          </h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
            去图鉴库选择一株草药开始种植吧！
          </p>
          <Link to="/library" className="btn btn-primary">
            浏览图鉴库
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2">
          {plantings.map((planting) => (
            <div key={planting.id} className="card" style={{ overflow: 'hidden' }}>
              <div style={{ display: 'flex' }}>
                <div style={{
                  width: '140px',
                  height: '140px',
                  flexShrink: 0,
                }}>
                  <img
                    src={planting.herbPhoto || 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=200'}
                    alt={planting.herbName}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </div>
                <div style={{ padding: '16px', flex: 1 }}>
                  <h3 style={{
                    fontSize: '18px',
                    fontWeight: '600',
                    marginBottom: '8px',
                  }}>
                    {planting.herbName}
                  </h3>
                  
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px',
                    marginBottom: '12px',
                  }}>
                    <span className="badge badge-success">
                      <Calendar style={{ width: '12px', height: '12px', marginRight: '4px' }} />
                      已种植 {getDaysPlanted(planting.plantingDate)} 天
                    </span>
                    {planting.location && (
                      <span className="badge badge-info">
                        <MapPin style={{ width: '12px', height: '12px', marginRight: '4px' }} />
                        {planting.location}
                      </span>
                    )}
                  </div>

                  {planting.notes && (
                    <p style={{
                      fontSize: '13px',
                      color: 'var(--text-secondary)',
                      marginBottom: '12px',
                    }}>
                      {planting.notes}
                    </p>
                  )}

                  <div className="flex gap-2">
                    <Link
                      to={`/journal/${planting.id}`}
                      className="btn btn-outline"
                      style={{ flex: 1, fontSize: '13px', padding: '8px 12px' }}
                    >
                      <BookHeart style={{ width: '14px', height: '14px' }} />
                      成长日记
                    </Link>
                    <button
                      className="btn btn-secondary"
                      style={{ padding: '8px' }}
                      onClick={() => handleDelete(planting.id)}
                    >
                      <Trash2 style={{ width: '14px', height: '14px' }} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PlantingsPage;
