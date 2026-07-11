import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { LogOut, Settings, Star, ShieldAlert, Edit2, AlertTriangle, Upload, X, Image, Lock, Unlock, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState, useRef } from 'react';
import { VipAvatar, VIP_BORDERS } from '../components/VipAvatar';

export default function Profile() {
  const currentUser = useStore(state => state.currentUser);
  const updateCurrentUser = useStore(state => state.updateCurrentUser);
  const updateProfile = useStore(state => state.updateProfile);
  const logoutApp = useStore(state => state.logoutApp);
  const navigate = useNavigate();

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showVipConfirm, setShowVipConfirm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const activeProfile = currentUser.profiles.find(p => p.id === currentUser.activeProfileId);
  const [editForm, setEditForm] = useState({
    name: '',
    age: 25,
    height: 170,
    weight: 60,
    role: '',
    bio: '',
    avatar: '',
    horoscope: '',
    relationshipStatus: '',
    lookingFor: '',
    occupation: '',
    education: '',
    locationCity: '',
    interests: '',
    mbti: '',
    hometown: '',
    smoking: '',
    drinking: ''
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const albumFileInputRef = useRef<HTMLInputElement>(null);

  const handleSwitchProfile = (profileId: string) => {
    if (!currentUser.isVip) {
      setShowVipConfirm(true);
      return;
    }
    updateCurrentUser({ activeProfileId: profileId });
  };

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const executeLogout = () => {
    setShowLogoutConfirm(false);
    logoutApp();
    navigate('/login');
  };

  const handleEditClick = () => {
    if (activeProfile) {
      setEditForm({
        name: activeProfile.name || '',
        age: activeProfile.age || 25,
        height: activeProfile.height || 170,
        weight: activeProfile.weight || 60,
        role: activeProfile.role || '',
        bio: activeProfile.bio || '',
        avatar: activeProfile.avatar || '',
        horoscope: activeProfile.horoscope || '',
        relationshipStatus: activeProfile.relationshipStatus || '',
        lookingFor: activeProfile.lookingFor || '',
        occupation: activeProfile.occupation || '',
        education: activeProfile.education || '',
        locationCity: activeProfile.locationCity || '',
        interests: activeProfile.interests ? activeProfile.interests.join(', ') : '',
        mbti: activeProfile.mbti || '',
        hometown: activeProfile.hometown || '',
        smoking: activeProfile.smoking || '',
        drinking: activeProfile.drinking || ''
      });
      setIsEditing(true);
    }
  };

  const handleSaveEdit = () => {
    if (activeProfile) {
      updateProfile(activeProfile.id, {
        ...editForm,
        interests: editForm.interests.split(',').map(item => item.trim()).filter(item => item !== '')
      });
      setIsEditing(false);
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditForm(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAlbumPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0 && activeProfile) {
      const currentPhotos = activeProfile.photos || [];
      const newPhotos: string[] = [...currentPhotos];
      let loadedCount = 0;

      Array.from(files).forEach((fileObj) => {
        const file = fileObj as File;
        const reader = new FileReader();
        reader.onloadend = () => {
          if (reader.result) {
            newPhotos.push(reader.result as string);
          }
          loadedCount++;
          if (loadedCount === files.length) {
            updateProfile(activeProfile.id, { photos: newPhotos });
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleDeleteAlbumPhoto = (indexToDelete: number) => {
    if (activeProfile && window.confirm('確定要刪除這張相片嗎？')) {
      const updatedPhotos = (activeProfile.photos || []).filter((_, idx) => idx !== indexToDelete);
      updateProfile(activeProfile.id, { photos: updatedPhotos });
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#050505] overflow-y-auto">
      <div className="p-4 bg-[#121212]/80 backdrop-blur-md sticky top-0 z-10 border-b border-white/10 flex justify-between items-center">
        <h2 className="text-xl font-bold text-white tracking-wide">個人檔案</h2>
        <div className="flex gap-4">
          <Settings size={24} className="text-white hover:text-[#FFC107] cursor-pointer transition-colors" />
          <LogOut size={24} className="text-red-500 hover:text-red-400 cursor-pointer transition-colors" onClick={handleLogout} />
        </div>
      </div>

      <div className="p-4 pb-[100px]">
        {/* VIP Banner */}
        {!currentUser.isVip ? (
          <div 
            onClick={() => navigate('/wallet')}
            className="bg-gradient-to-r from-[#FFC107] to-[#FF9800] p-4 rounded-2xl mb-6 cursor-pointer hover:scale-[1.02] transition-transform shadow-[0_4px_15px_rgba(255,193,7,0.3)]"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-black text-lg">升級 VIP PRO</h3>
                <p className="text-black/80 text-sm mt-1">解鎖無限制瀏覽、隱身模式、自選檔案</p>
              </div>
              <Star size={32} className="text-black/50" />
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-r from-[#333] to-[#222] border border-[#FFC107]/50 p-4 rounded-2xl mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="text-[#FFC107]" />
              <span className="font-bold text-[#FFC107]">VIP PRO 已啟用</span>
            </div>
            <span className="text-xs text-white/50">尊爵會員</span>
          </div>
        )}

        {/* Profile Profiles */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-white">自選個人檔案</h3>
            <span className="text-[10px] text-[#888888]">3 組切換</span>
          </div>
          
          <div className="flex gap-3">
            {[0, 1, 2].map((index) => {
              const profile = currentUser.profiles[index];
              const isActive = profile ? currentUser.activeProfileId === profile.id : false;
              const isLocked = index > 0 && !currentUser.isVip;
              return (
                <div 
                  key={profile ? profile.id : `empty_${index}`}
                  onClick={() => profile ? handleSwitchProfile(profile.id) : null}
                  className={`flex-1 aspect-square rounded-xl overflow-hidden relative border-2 transition-all ${isActive ? 'border-[#FFC107] scale-105 cursor-pointer' : 'border-transparent opacity-60 hover:opacity-100 cursor-pointer'} ${isLocked ? 'grayscale blur-[1px]' : ''} ${!profile && !isLocked ? 'border-dashed border-white/20 flex items-center justify-center' : ''}`}
                >
                  {profile ? (
                    <>
                      <img src={profile.avatar} className="w-full h-full object-cover" />
                      {isActive && currentUser.isVip && currentUser.vipBorder && (
                        <div 
                          className={`absolute inset-0 border-2 pointer-events-none z-10 ${
                            currentUser.vipBorder === 'neon' ? 'border-[#00f0ff]' :
                            currentUser.vipBorder === 'fire' ? 'border-[#ff3c00]' :
                            currentUser.vipBorder === 'cosmic' ? 'border-[#bf55ec]' :
                            currentUser.vipBorder === 'rainbow' ? 'border-pink-500' :
                            'border-[#00ff87]'
                          }`} 
                          style={{
                            boxShadow: `inset 0 0 8px ${
                              currentUser.vipBorder === 'neon' ? '#00f0ff' :
                              currentUser.vipBorder === 'fire' ? '#ff3c00' :
                              currentUser.vipBorder === 'cosmic' ? '#bf55ec' :
                              currentUser.vipBorder === 'rainbow' ? '#ff007f' :
                              '#00ff87'
                            }`
                          }}
                        />
                      )}
                    </>
                  ) : (
                    <div className="text-white/30 text-[10px] text-center p-2">+ 新增<br/>個人檔案</div>
                  )}
                  {isLocked && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <ShieldAlert size={20} className="text-[#FFC107]" />
                    </div>
                  )}
                  {isActive && (
                    <div className="absolute bottom-1 right-1 bg-[#FFC107] w-3 h-3 rounded-full border border-black z-20" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Info */}
        <div 
          onClick={handleEditClick}
          className="bg-white/5 rounded-2xl p-5 relative group cursor-pointer hover:bg-white/10 transition-colors"
        >
          <Edit2 className="absolute top-4 right-4 text-white/40 group-hover:text-white transition-colors" size={20} />
          
          {activeProfile?.name && (
            <>
              <h1 className="text-2xl font-black text-white mb-1">
                {activeProfile.name}
              </h1>
              <div className="flex gap-3 text-sm text-[#FFC107] font-medium mb-4">
                <span>{activeProfile.age} 歲</span>
                <span>{activeProfile.height} cm</span>
                <span>{activeProfile.weight} kg</span>
                <span>{activeProfile.role}</span>
              </div>
              <p className="text-white/70 text-sm leading-relaxed mb-4">
                {activeProfile.bio || '尚未設定自我介紹'}
              </p>

              {/* Detailed Fields Grid */}
              <div className="border-t border-white/5 pt-4 mt-4 grid grid-cols-2 gap-y-3 gap-x-4 text-xs text-white/60">
                {activeProfile.horoscope && (
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>星座</span>
                    <span className="text-white font-bold">{activeProfile.horoscope}</span>
                  </div>
                )}
                {activeProfile.mbti && (
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>MBTI</span>
                    <span className="text-[#FFC107] font-extrabold">{activeProfile.mbti}</span>
                  </div>
                )}
                {activeProfile.relationshipStatus && (
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>感情狀態</span>
                    <span className="text-white font-bold">{activeProfile.relationshipStatus}</span>
                  </div>
                )}
                {activeProfile.lookingFor && (
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>尋找對象</span>
                    <span className="text-white font-bold">{activeProfile.lookingFor}</span>
                  </div>
                )}
                {activeProfile.occupation && (
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>職業</span>
                    <span className="text-white font-bold">{activeProfile.occupation}</span>
                  </div>
                )}
                {activeProfile.education && (
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>學歷</span>
                    <span className="text-white font-bold">{activeProfile.education}</span>
                  </div>
                )}
                {activeProfile.locationCity && (
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>居住地</span>
                    <span className="text-white font-bold">{activeProfile.locationCity}</span>
                  </div>
                )}
                {activeProfile.hometown && (
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>家鄉</span>
                    <span className="text-white font-bold">{activeProfile.hometown}</span>
                  </div>
                )}
                {activeProfile.smoking && (
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>抽菸習慣</span>
                    <span className="text-white font-bold">{activeProfile.smoking}</span>
                  </div>
                )}
                {activeProfile.drinking && (
                  <div className="flex justify-between border-b border-white/5 pb-1.5">
                    <span>喝酒習慣</span>
                    <span className="text-white font-bold">{activeProfile.drinking}</span>
                  </div>
                )}
              </div>

              {activeProfile.interests && activeProfile.interests.length > 0 && (
                <div className="border-t border-white/5 pt-4 mt-4">
                  <div className="text-xs text-white/50 mb-2">興趣愛好</div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeProfile.interests.map((interest, idx) => (
                      <span key={idx} className="bg-white/5 text-white/80 text-[11px] px-2.5 py-1 rounded-full border border-white/10 font-medium">
                        # {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Profile Album (專屬相簿) */}
        {activeProfile && (
          <div className="bg-white/5 rounded-2xl p-5 mt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-white flex items-center gap-2 text-base">
                  <Image size={18} className="text-[#FFC107]" /> 專屬相簿
                </h3>
                <p className="text-[10px] text-white/50 mt-1">
                  前 5 張為公開，第 6 張起為私密（僅限好友解鎖）
                </p>
              </div>
              <button
                onClick={() => albumFileInputRef.current?.click()}
                className="bg-[#FFC107] text-black font-extrabold text-xs px-3.5 py-1.5 rounded-full flex items-center gap-1 hover:brightness-110 active:scale-95 transition-all shadow-[0_2px_8px_rgba(255,193,7,0.3)]"
              >
                <Plus size={14} /> 上傳相片
              </button>
              <input
                type="file"
                accept="image/*"
                ref={albumFileInputRef}
                onChange={handleAlbumPhotoUpload}
                className="hidden"
                multiple
              />
            </div>

            {(!activeProfile.photos || activeProfile.photos.length === 0) ? (
              <div 
                onClick={() => albumFileInputRef.current?.click()}
                className="border-2 border-dashed border-white/10 hover:border-[#FFC107]/50 rounded-2xl p-8 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-2 group"
              >
                <Plus size={24} className="text-white/30 group-hover:text-[#FFC107] transition-colors" />
                <span className="text-xs text-white/40 group-hover:text-white/60">目前尚無相片，點擊直接上傳</span>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2.5">
                {activeProfile.photos.map((photo, index) => {
                  const isPrivate = index >= 5;
                  return (
                    <div 
                      key={index} 
                      className="aspect-square rounded-xl overflow-hidden relative border border-white/10 group bg-black/40"
                    >
                      <img 
                        src={photo} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Privacy Tag */}
                      <div className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[8px] font-bold flex items-center gap-0.5 shadow-md ${isPrivate ? 'bg-black/60 text-red-400 border border-red-500/30' : 'bg-[#FFC107] text-black'}`}>
                        {isPrivate ? <Lock size={8} /> : <Unlock size={8} />}
                        {isPrivate ? '私密' : '公開'}
                      </div>

                      {/* Delete Overlay */}
                      <button
                        onClick={() => handleDeleteAlbumPhoto(index)}
                        className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-red-500 hover:text-red-400 transition-colors"
                        title="刪除相片"
                      >
                        <Trash2 size={20} className="transform scale-90 hover:scale-105 transition-transform" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Confirmation Modals */}
      <AnimatePresence>
        {isEditing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex justify-center items-end sm:items-center p-0 sm:p-4"
          >
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="bg-[#121212] w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl flex flex-col max-h-[90vh] overflow-hidden"
            >
              <div className="flex items-center justify-between p-4 border-b border-white/10 shrink-0">
                <button onClick={() => setIsEditing(false)} className="p-2 text-white/60 hover:text-white">
                  <X size={20} />
                </button>
                <h3 className="font-bold text-white">編輯個人檔案</h3>
                <button onClick={handleSaveEdit} className="p-2 text-[#FFC107] font-bold">
                  儲存
                </button>
              </div>

              <div className="overflow-y-auto p-6 flex-1 flex flex-col gap-6">
                {/* Avatar Upload */}
                <div className="flex flex-col items-center">
                  <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-white/20 mb-3 group">
                    <img src={editForm.avatar} className="w-full h-full object-cover" />
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity"
                    >
                      <Upload className="text-white" size={24} />
                    </div>
                  </div>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[#FFC107] text-sm font-bold"
                  >
                    更換照片
                  </button>
                  <input 
                    type="file" 
                    accept="image/*" 
                    ref={fileInputRef}
                    onChange={handleAvatarUpload}
                    className="hidden" 
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-white/60 mb-1.5 block">暱稱</label>
                    <input 
                      type="text" 
                      value={editForm.name}
                      onChange={e => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-white/60 mb-1.5 block">年齡</label>
                      <input 
                        type="number" 
                        value={editForm.age}
                        onChange={e => setEditForm(prev => ({ ...prev, age: parseInt(e.target.value) || 0 }))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-white/60 mb-1.5 block">角色</label>
                      <select 
                        value={editForm.role}
                        onChange={e => setEditForm(prev => ({ ...prev, role: e.target.value }))}
                        className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors appearance-none"
                      >
                        <option value="不分">不分</option>
                        <option value="1號">1號</option>
                        <option value="0號">0號</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-white/60 mb-1.5 block">身高 (cm)</label>
                      <input 
                        type="number" 
                        value={editForm.height}
                        onChange={e => setEditForm(prev => ({ ...prev, height: parseInt(e.target.value) || 0 }))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-white/60 mb-1.5 block">體重 (kg)</label>
                      <input 
                        type="number" 
                        value={editForm.weight}
                        onChange={e => setEditForm(prev => ({ ...prev, weight: parseInt(e.target.value) || 0 }))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-white/60 mb-1.5 block">自我介紹</label>
                    <textarea 
                      value={editForm.bio}
                      onChange={e => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                      rows={3}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors resize-none"
                      placeholder="寫點關於你自己的事..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-white/60 mb-1.5 block">星座</label>
                      <select 
                        value={editForm.horoscope}
                        onChange={e => setEditForm(prev => ({ ...prev, horoscope: e.target.value }))}
                        className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors appearance-none"
                      >
                        <option value="">未設定</option>
                        <option value="白羊座">白羊座</option>
                        <option value="金牛座">金牛座</option>
                        <option value="雙子座">雙子座</option>
                        <option value="巨蟹座">巨蟹座</option>
                        <option value="獅子座">獅子座</option>
                        <option value="處女座">處女座</option>
                        <option value="天秤座">天秤座</option>
                        <option value="天蠍座">天蠍座</option>
                        <option value="射手座">射手座</option>
                        <option value="摩羯座">摩羯座</option>
                        <option value="水瓶座">水瓶座</option>
                        <option value="雙魚座">雙魚座</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-white/60 mb-1.5 block">MBTI</label>
                      <input 
                        type="text" 
                        value={editForm.mbti}
                        placeholder="例如：INFJ"
                        onChange={e => setEditForm(prev => ({ ...prev, mbti: e.target.value.toUpperCase() }))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-white/60 mb-1.5 block">感情狀態</label>
                      <select 
                        value={editForm.relationshipStatus}
                        onChange={e => setEditForm(prev => ({ ...prev, relationshipStatus: e.target.value }))}
                        className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors appearance-none"
                      >
                        <option value="">未設定</option>
                        <option value="單身">單身</option>
                        <option value="穩定交往中">穩定交往中</option>
                        <option value="已婚">已婚</option>
                        <option value="開放式關係">開放式關係</option>
                        <option value="複雜的關係">複雜的關係</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-white/60 mb-1.5 block">尋找對象</label>
                      <select 
                        value={editForm.lookingFor}
                        onChange={e => setEditForm(prev => ({ ...prev, lookingFor: e.target.value }))}
                        className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors appearance-none"
                      >
                        <option value="">未設定</option>
                        <option value="穩定伴侶">穩定伴侶</option>
                        <option value="短期約會">短期約會</option>
                        <option value="聊天交友">聊天交友</option>
                        <option value="純粹好玩">純粹好玩</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-white/60 mb-1.5 block">職業</label>
                      <input 
                        type="text" 
                        value={editForm.occupation}
                        placeholder="例如：工程師"
                        onChange={e => setEditForm(prev => ({ ...prev, occupation: e.target.value }))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-white/60 mb-1.5 block">學歷</label>
                      <select 
                        value={editForm.education}
                        onChange={e => setEditForm(prev => ({ ...prev, education: e.target.value }))}
                        className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors appearance-none"
                      >
                        <option value="">未設定</option>
                        <option value="高中">高中</option>
                        <option value="專科">專科</option>
                        <option value="大學">大學</option>
                        <option value="碩士">碩士</option>
                        <option value="博士">博士</option>
                        <option value="其他">其他</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-white/60 mb-1.5 block">居住地</label>
                      <input 
                        type="text" 
                        value={editForm.locationCity}
                        placeholder="例如：台北市"
                        onChange={e => setEditForm(prev => ({ ...prev, locationCity: e.target.value }))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-white/60 mb-1.5 block">家鄉</label>
                      <input 
                        type="text" 
                        value={editForm.hometown}
                        placeholder="例如：高雄市"
                        onChange={e => setEditForm(prev => ({ ...prev, hometown: e.target.value }))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-white/60 mb-1.5 block">抽菸習慣</label>
                      <select 
                        value={editForm.smoking}
                        onChange={e => setEditForm(prev => ({ ...prev, smoking: e.target.value }))}
                        className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors appearance-none"
                      >
                        <option value="">未設定</option>
                        <option value="不抽菸">不抽菸</option>
                        <option value="偶爾抽">偶爾抽</option>
                        <option value="經常抽">經常抽</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-white/60 mb-1.5 block">喝酒習慣</label>
                      <select 
                        value={editForm.drinking}
                        onChange={e => setEditForm(prev => ({ ...prev, drinking: e.target.value }))}
                        className="w-full bg-[#1e1e1e] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors appearance-none"
                      >
                        <option value="">未設定</option>
                        <option value="不喝酒">不喝酒</option>
                        <option value="偶爾喝">偶爾喝</option>
                        <option value="經常喝">經常喝</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-white/60 mb-1.5 block">興趣愛好 (以逗號隔開)</label>
                    <input 
                      type="text" 
                      value={editForm.interests}
                      placeholder="例如：健身, 電影, 旅行, 烹飪"
                      onChange={e => setEditForm(prev => ({ ...prev, interests: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#FFC107] focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showLogoutConfirm && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogoutConfirm(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm z-[100] flex justify-center items-center p-4"
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-[#121212] border border-white/10 rounded-2xl p-6 w-full max-w-xs text-center shadow-2xl"
              >
                <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto mb-4">
                  <LogOut size={24} />
                </div>
                <h3 className="text-white font-bold text-lg mb-2">確定要登出嗎？</h3>
                <p className="text-[#888888] text-xs mb-6">登出後將返回登入畫面，需要重新驗證身分才可登入。</p>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setShowLogoutConfirm(false)}
                    className="flex-1 bg-white/5 hover:bg-white/10 text-white py-2.5 rounded-xl font-bold text-xs transition-colors border border-white/5"
                  >
                    取消
                  </button>
                  <button 
                    onClick={executeLogout}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-xl font-bold text-xs transition-colors shadow-lg shadow-red-500/10"
                  >
                    確定登出
                  </button>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}

        {showVipConfirm && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowVipConfirm(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm z-[100] flex justify-center items-center p-4"
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-[#121212] border border-[#FFC107]/20 rounded-2xl p-6 w-full max-w-xs text-center shadow-2xl"
              >
                <div className="w-12 h-12 rounded-full bg-[#FFC107]/10 text-[#FFC107] flex items-center justify-center mx-auto mb-4">
                  <Star size={24} className="fill-[#FFC107]" />
                </div>
                <h3 className="text-white font-bold text-lg mb-2">此功能為 VIP 專屬</h3>
                <p className="text-[#888888] text-xs mb-6">升級 VIP PRO 即可解鎖 3 組個人檔案切換、閱後即焚、已讀狀態等多重特權！</p>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setShowVipConfirm(false)}
                    className="flex-1 bg-white/5 hover:bg-white/10 text-white py-2.5 rounded-xl font-bold text-xs transition-colors border border-white/5"
                  >
                    再想想
                  </button>
                  <button 
                    onClick={() => {
                      setShowVipConfirm(false);
                      navigate('/wallet');
                    }}
                    className="flex-1 bg-[#FFC107] hover:bg-[#ffa000] text-black py-2.5 rounded-xl font-bold text-xs transition-colors shadow-lg shadow-[#FFC107]/10"
                  >
                    前往升級
                  </button>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
