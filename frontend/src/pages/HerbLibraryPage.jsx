import React, { useState, useEffect } from 'react';
import { Plus, X, Sun, Droplets, Scissors, Info, Sprout } from 'lucide-react';
import api from '../services/api';
import PlantingModal from '../components/PlantingModal';

function HerbLibraryPage() {
  const [herbs, setHerbs] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedHerb, setSelectedHerb] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showPlantingModal, setShowPlantingModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    scientificName: '',
    description: '',
    habits: '',
    lightNeeds: '',
    wateringFrequency: '',
    fertilizingFrequency: '',
    pruningFrequency: '',
    photo: null,
  });

  useEffect(() => {
    fetchHerbs();
  }, []);

  const fetchHerbs = async () => {
    try {
      const response = await api.get('/herbs');
      setHerbs(response.data);
    } catch (error) {
      console.error('获取草药列表失败:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          formDataToSend.append(key, formData[key]);
        }
      });

      await api.post('/herbs', formDataToSend);
      
      setShowAddModal(false);
      setFormData({
        name: '',
        scientificName: '',
        description: '',
        habits: '',
        lightNeeds: '',
        wateringFrequency: '',
        fertilizingFrequency: '',
        pruningFrequency: '',
        photo: null,
      });
      fetchHerbs();
    } catch (error) {
      console.error('添加草药失败:', error);
    }
  };

  const handlePhotoChange = (e) => {
    setFormData({ ...formData, photo: e.target.files[0] });
  };

  return (
    <div className="page-container">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '4px' }}>
            🌿 草药图鉴库
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            探索和管理您的草药收藏
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus style={{ width: '18px', height: '18px' }} />
          添加草药
        </button>
      </div>

      <div className="grid grid-cols-4">
        {herbs.map((herb) => (
          <div key={herb.id} className="card" style={{ overflow: 'hidden' }}>
            <div
            onClick={() => { setSelectedHerb(herb); setShowDetailModal(true); }}
            style={{ cursor: 'pointer' }}
            >
              <div style={{
                height: '160px',
                overflow: 'hidden',
                background: 'var(--bg-tertiary)',
              }}>
                <img
                  src={herb.photo || 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400'}
                  alt={herb.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              </div>
              <div style={{ padding: '16px' }}>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: '600',
                  marginBottom: '4px',
                }}>
                  {herb.name}
                </h3>
                {herb.scientificName && (
                  <p style={{
                    fontSize: '12px',
                    color: 'var(--text-muted)',
                    fontStyle: 'italic',
                    marginBottom: '12px',
                  }}>
                    {herb.scientificName}
                  </p>
                )}
                <div className="flex gap-2">
                  <span className="badge badge-success">
                    <Sun style={{ width: '12px', height: '12px', marginRight: '4px' }} />
                    {herb.lightNeeds}
                  </span>
                </div>
              </div>
            </div>
            <div style={{ padding: '0 16px 16px' }}>
              <button
                className="btn btn-outline"
                style={{ width: '100%' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedHerb(herb);
                  setShowPlantingModal(true);
                }}
              >
                <Sprout style={{ width: '16px', height: '16px' }} />
                开始种植
              </button>
            </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">添加新草药</h2>
              <button className="btn btn-secondary" style={{ padding: '8px' }} onClick={() => setShowAddModal(false)}>
                <X style={{ width: '18px', height: '18px' }} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">草药名称 *</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label">学名</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.scientificName}
                    onChange={(e) => setFormData({ ...formData, scientificName: e.target.value })}
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="label">描述</label>
                <textarea
                  className="textarea"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="mt-4">
                <label className="label">生长习性</label>
                <textarea
                  className="textarea"
                  value={formData.habits}
                  onChange={(e) => setFormData({ ...formData, habits: e.target.value })}
                  placeholder="描述植物的生长特点和注意事项..."
                />
              </div>

              <div className="mt-4">
                <label className="label">光照需求</label>
                <select
                  className="select"
                  value={formData.lightNeeds}
                  onChange={(e) => setFormData({ ...formData, lightNeeds: e.target.value })}
                >
                  <option value="">请选择</option>
                  <option value="全日照">全日照</option>
                  <option value="半日照">半日照</option>
                  <option value="充足散射光">充足散射光</option>
                  <option value="耐阴">耐阴</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-4">
                <div>
                  <label className="label">浇水频率 (天)</label>
                  <input
                    type="number"
                    className="input"
                    value={formData.wateringFrequency}
                    onChange={(e) => setFormData({ ...formData, wateringFrequency: e.target.value })}
                    min="1"
                  />
                </div>
                <div>
                  <label className="label">施肥频率 (天)</label>
                  <input
                    type="number"
                    className="input"
                    value={formData.fertilizingFrequency}
                    onChange={(e) => setFormData({ ...formData, fertilizingFrequency: e.target.value })}
                    min="1"
                  />
                </div>
                <div>
                  <label className="label">修剪频率 (天)</label>
                  <input
                    type="number"
                    className="input"
                    value={formData.pruningFrequency}
                    onChange={(e) => setFormData({ ...formData, pruningFrequency: e.target.value })}
                    min="1"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="label">上传照片</label>
                <input
                  type="file"
                  accept="image/*"
                  className="input"
                  onChange={handlePhotoChange}
                  style={{ padding: '8px' }}
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  添加草药
                </button>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowAddModal(false)}>
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDetailModal && selectedHerb && (
        <div className="modal-overlay" onClick={() => setShowDetailModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{selectedHerb.name}</h2>
              <button className="btn btn-secondary" style={{ padding: '8px' }} onClick={() => setShowDetailModal(false)}>
                <X style={{ width: '18px', height: '18px' }} />
              </button>
            </div>

            <div style={{
              height: '200px',
              borderRadius: '12px',
              overflow: 'hidden',
              marginBottom: '20px',
            }}>
              <img
                src={selectedHerb.photo || 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600'}
                alt={selectedHerb.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            {selectedHerb.scientificName && (
              <p style={{
                color: 'var(--text-muted)',
                fontStyle: 'italic',
                marginBottom: '16px',
              }}>
                {selectedHerb.scientificName}
              </p>
            )}

            {selectedHerb.description && (
                <p style={{ marginBottom: '20px', color: 'var(--text-secondary)' }}>
                  {selectedHerb.description}
                </p>
              )}

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="card" style={{ padding: '16px', textAlign: 'center' }}>
                <Sun style={{ width: '24px', height: '24px', color: 'var(--primary-500)', margin: '0 auto 8px' }} />
                <div style={{ fontSize: '14px', fontWeight: '500' }}>光照需求</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {selectedHerb.lightNeeds || '-'}
                </div>
              </div>
              <div className="card" style={{ padding: '16px', textAlign: 'center' }}>
                <Droplets style={{ width: '24px', height: '24px', color: '#3b82f6', margin: '0 auto 8px' }} />
                <div style={{ fontSize: '14px', fontWeight: '500' }}>浇水</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  每 {selectedHerb.wateringFrequency || '-'} 天
                </div>
              </div>
              <div className="card" style={{ padding: '16px', textAlign: 'center' }}>
                <Scissors style={{ width: '24px', height: '24px', color: '#f59e0b', margin: '0 auto 8px' }} />
                <div style={{ fontSize: '14px', fontWeight: '500' }}>修剪</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  每 {selectedHerb.pruningFrequency || '-'} 天
                </div>
              </div>
            </div>

            {selectedHerb.habits && (
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                  <Info style={{ width: '16px', height: '16px', display: 'inline', marginRight: '6px' }} />
                  生长习性
                </h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                  {selectedHerb.habits}
                </p>
              </div>
            )}

            <button
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '20px' }}
              onClick={() => {
                setShowDetailModal(false);
                setShowPlantingModal(true);
              }}
            >
              <Sprout style={{ width: '18px', height: '18px' }} />
              开始种植这株草药
            </button>
          </div>
        </div>
      )}

      {showPlantingModal && selectedHerb && (
        <PlantingModal
        herb={selectedHerb}
        onClose={() => {
          setShowPlantingModal(false);
          setSelectedHerb(null);
        }}
        onSuccess={() => {
          setShowPlantingModal(false);
          setSelectedHerb(null);
        }}
      />
    )}
    </div>
  );
}

export default HerbLibraryPage;
