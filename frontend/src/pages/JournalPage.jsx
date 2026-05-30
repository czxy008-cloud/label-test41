import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus, X, Camera, Heart, Calendar, ChevronLeft, Trash2 } from 'lucide-react';
import api from '../services/api';

const moods = ['😊 开心', '🌱 期待', '💚 欣慰', '😢 担心', '🤔 观察', '✨ 惊喜'];

function JournalPage() {
  const { plantingId } = useParams();
  const [journals, setJournals] = useState([]);
  const [planting, setPlanting] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    content: '',
    mood: '😊 开心',
    photo: null,
  });

  useEffect(() => {
    fetchPlanting();
    fetchJournals();
  }, [plantingId]);

  const fetchPlanting = async () => {
    try {
      const response = await api.get('/plantings');
      const found = response.data.find(p => p.id === parseInt(plantingId));
      setPlanting(found);
    } catch (error) {
      console.error('获取种植信息失败:', error);
    }
  };

  const fetchJournals = async () => {
    try {
      const response = await api.get(`/journals/${plantingId}`);
      setJournals(response.data);
    } catch (error) {
      console.error('获取日记失败:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('plantingId', plantingId);
      formDataToSend.append('date', formData.date);
      formDataToSend.append('content', formData.content);
      formDataToSend.append('mood', formData.mood);
      if (formData.photo) {
        formDataToSend.append('photo', formData.photo);
      }

      await api.post('/journals', formDataToSend);
      
      setShowAddModal(false);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        content: '',
        mood: '😊 开心',
        photo: null,
      });
      fetchJournals();
    } catch (error) {
      console.error('添加日记失败:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('确定要删除这条日记吗？')) {
      try {
        await api.delete(`/journals/${id}`);
        fetchJournals();
      } catch (error) {
        console.error('删除日记失败:', error);
      }
    }
  };

  const handlePhotoChange = (e) => {
    setFormData({ ...formData, photo: e.target.files[0] });
  };

  return (
    <div className="page-container">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <Link to="/plantings" className="btn btn-secondary" style={{ padding: '8px' }}>
            <ChevronLeft style={{ width: '20px', height: '20px' }} />
          </Link>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '4px' }}>
              📔 成长日记
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              {planting ? `${planting.herbName} 的成长记录` : '记录植物的成长历程'}
            </p>
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus style={{ width: '18px', height: '18px' }} />
          写日记
        </button>
      </div>

      {journals.length === 0 ? (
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
            <Heart style={{ width: '40px', height: '40px', color: 'var(--text-muted)' }} />
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>
            还没有日记记录
          </h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
            记录下您和植物的每一个美好瞬间吧！
          </p>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            写下第一篇日记
          </button>
        </div>
      ) : (
        <div style={{ position: 'relative', maxWidth: '800px', margin: '0 auto' }}>
          <div style={{
            position: 'absolute',
            left: '24px',
            top: 0,
            bottom: 0,
            width: '2px',
            background: 'var(--border-color)',
          }} />
          
          {journals.map((journal, index) => (
            <div key={journal.id} style={{
              position: 'relative',
              paddingLeft: '60px',
              marginBottom: '24px',
            }}>
              <div style={{
                position: 'absolute',
                left: '12px',
                top: '20px',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                background: 'var(--primary-500)',
                border: '4px solid var(--bg-secondary)',
                zIndex: 1,
              }} />
              
              <div className="card" style={{ padding: '20px' }}>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <span style={{
                      fontSize: '12px',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}>
                      <Calendar style={{ width: '14px', height: '14px' }} />
                      {new Date(journal.date).toLocaleDateString('zh-CN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                    <span className="badge badge-info">{journal.mood}</span>
                  </div>
                  <button
                    className="btn btn-secondary"
                    style={{ padding: '6px' }}
                    onClick={() => handleDelete(journal.id)}
                  >
                    <Trash2 style={{ width: '14px', height: '14px' }} />
                  </button>
                </div>
                
                {journal.photo && (
                  <div style={{
                    marginBottom: '12px',
                    borderRadius: '12px',
                    overflow: 'hidden',
                  }}>
                    <img
                      src={journal.photo}
                      alt="日记照片"
                      style={{
                        width: '100%',
                        maxHeight: '300px',
                        objectFit: 'cover',
                      }}
                    />
                  </div>
                )}
                
                {journal.content && (
                  <p style={{
                    color: 'var(--text-secondary)',
                    lineHeight: '1.8',
                  }}>
                    {journal.content}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">写成长日记</h2>
              <button className="btn btn-secondary" style={{ padding: '8px' }} onClick={() => setShowAddModal(false)}>
                <X style={{ width: '18px', height: '18px' }} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="label">日期</label>
                  <input
                    type="date"
                    className="input"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">心情</label>
                  <select
                    className="select"
                    value={formData.mood}
                    onChange={(e) => setFormData({ ...formData, mood: e.target.value })}
                  >
                    {moods.map(mood => (
                      <option key={mood} value={mood}>{mood}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mb-4">
                <label className="label">
                  <Camera style={{ width: '14px', height: '14px', display: 'inline', marginRight: '6px' }} />
                  上传照片
                </label>
                <input
                  type="file"
                  accept="image/*"
                  className="input"
                  onChange={handlePhotoChange}
                  style={{ padding: '8px' }}
                />
              </div>

              <div className="mb-4">
                <label className="label">日记内容</label>
                <textarea
                  className="textarea"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="记录今天的观察和感受..."
                  style={{ minHeight: '150px' }}
                />
              </div>

              <div className="flex gap-3">
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  保存日记
                </button>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowAddModal(false)}>
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default JournalPage;
