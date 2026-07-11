import { useStore } from '../store/useStore';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, MessageCircle, Ban, Star, UserPlus, ShieldAlert } from 'lucide-react';
import React, { useEffect } from 'react';
import { VipAvatar, VIP_BORDERS } from '../components/VipAvatar';

export default function OtherProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const users = useStore(state => state.users);
  const currentUser = useStore(state => state.currentUser);
  const addView = useStore(state => state.addView);
  const getOrCreateChat = useStore(state => state.getOrCreateChat);
  const blockUser = useStore(state => state.blockUser);
  const toggleFavorite = useStore(state => state.toggleFavorite);
  const requestFriend = useStore(state => state.requestFriend);

  const user = users.find(u => u.id === id);

  useEffect(() => {
    if (user && id !== 'me') {
      addView(id as string);
    }
  }, [id, addView, user]);

  if (!user) return <div className="p-10 text-center">User not found</div>;

  const profile = user.profiles.find(p => p.id === user.activeProfileId) || user.profiles[0];

  const isFriend = currentUser.friends.some(f => f.userId === user.id);
  const isFavorite = currentUser.favorites.includes(user.id);

  const handleMessage = () => {
    const chatId = getOrCreateChat(user.id);
    navigate(`/chat/${chatId}`);
  };

  const handleBlock = () => {
    if (!currentUser.isVip && currentUser.blocks.length >= 5) {
      if (window.confirm('免費會員每日封鎖上限為 5 人，是否升級 VIP 解鎖無上限？')) navigate('/wallet');
      return;
    }
    if (window.confirm('確定要封鎖此用戶嗎？')) {
      blockUser(user.id);
      navigate(-1);
    }
  };

  const handleFriendRequest = () => {
    if (isFriend) return;
    if (!currentUser.isVip && currentUser.friends.length >= 5) {
      if (window.confirm('免費會員最多只能加 5 個好友，是否升級 VIP 享受無上限好友？')) navigate('/wallet');
      return;
    }
    requestFriend(user.id);
    alert('好友邀請已發送！（為測試目的已直接成為好友）');
  };

  const handleFavorite = () => {
    toggleFavorite(user.id);
  };

  return (
    <div className="flex flex-col h-full bg-[#050505] overflow-y-auto">
      <div className="relative aspect-square w-full">
        <img src={profile.avatar} className="w-full h-full object-cover" />
        
        {/* VIP Glowing Cover Border Overlay */}
        {user.isVip && user.vipBorder && (
          <div 
            className={`absolute inset-0 border-[6px] pointer-events-none z-10 ${
              user.vipBorder === 'neon' ? 'border-[#00f0ff]' :
              user.vipBorder === 'fire' ? 'border-[#ff3c00]' :
              user.vipBorder === 'cosmic' ? 'border-[#bf55ec]' :
              user.vipBorder === 'rainbow' ? 'border-pink-500' :
              'border-[#00ff87]'
            }`} 
            style={{
              boxShadow: `inset 0 0 40px ${
                user.vipBorder === 'neon' ? '#00f0ff' :
                user.vipBorder === 'fire' ? '#ff3c00' :
                user.vipBorder === 'cosmic' ? '#bf55ec' :
                user.vipBorder === 'rainbow' ? '#ff007f' :
                '#00ff87'
              }`
            }}
          />
        )}

        <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-start bg-gradient-to-b from-black/60 to-transparent z-20">
          <button onClick={() => navigate(-1)} className="text-white hover:text-[#FFC107]">
            <ChevronLeft size={24} />
          </button>
          <div className="flex gap-4 text-white">
            <button onClick={handleBlock} className="hover:text-red-500 transition-colors" title="封鎖">
              <Ban size={24} />
            </button>
            <button onClick={handleFriendRequest} className={`transition-colors ${isFriend ? 'text-[#4CAF50]' : 'hover:text-[#FFC107]'}`} title={isFriend ? "已是好友" : "加為好友"}>
              <UserPlus size={24} />
            </button>
            <button onClick={handleFavorite} className={`transition-colors ${isFavorite ? 'text-[#FFC107]' : 'hover:text-[#FFC107]'}`} title="收藏">
              <Star size={24} fill={isFavorite ? '#FFC107' : 'none'} />
            </button>
          </div>
        </div>
        
        <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black via-black/80 to-transparent z-20">
          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-3xl font-black text-white flex items-center flex-wrap gap-2">
                {profile.name} <span className="text-[#4CAF50] text-sm">●</span>
                {user.isVip && (
                  <span className="text-[10px] bg-gradient-to-r from-[#FFC107] to-[#FF9800] text-black font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                    👑 VIP {user.vipBorder && (VIP_BORDERS.find(b => b.id === user.vipBorder)?.name || '專屬')}
                  </span>
                )}
                {user.location?.isPeterPan && (
                  <span className="text-[10px] bg-[#6200ea] text-white font-extrabold px-2 py-0.5 rounded-full animate-pulse flex items-center gap-0.5">
                    🦸 小飛俠 (虛擬定位)
                  </span>
                )}
              </h1>
              {user.location?.isPeterPan && (
                <div className="text-[11px] text-[#FFC107] font-semibold mt-1 bg-[#FFC107]/10 border border-[#FFC107]/20 rounded-md px-2 py-1 inline-block">
                  ⚠️ 系統提示：此用戶目前正使用小飛俠模擬虛擬位置，並非真實地理位置。
                </div>
              )}
              <div className="flex gap-3 text-sm text-white/80 mt-2 font-medium">
                <span>{profile.age} 歲</span>
                <span>{profile.height} cm</span>
                <span>{profile.weight} kg</span>
                <span>{profile.role}</span>
              </div>
            </div>
            <button 
              onClick={handleMessage}
              className="w-14 h-14 bg-[#FFC107] rounded-full flex items-center justify-center text-black hover:scale-105 transition-transform shadow-[0_4px_15px_rgba(255,193,7,0.4)]"
            >
              <MessageCircle size={28} />
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 pb-[100px]">
        <div className="mb-6">
          <h3 className="text-[#FFC107] font-bold mb-2">關於我</h3>
          <p className="text-white/80 text-sm leading-relaxed">
            {profile.bio || '這個人很懶，什麼都沒寫。'}
          </p>
        </div>

        {/* Detailed Fields Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white/5 rounded-xl p-4">
            <div className="text-xs text-white/50 mb-1">尋找對象</div>
            <div className="text-sm text-white font-bold">{profile.lookingFor || '未設定'}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <div className="text-xs text-white/50 mb-1">感情狀態</div>
            <div className="text-sm text-white font-bold">{profile.relationshipStatus || '未設定'}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <div className="text-xs text-white/50 mb-1">星座</div>
            <div className="text-sm text-white font-bold">{profile.horoscope || '未設定'}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <div className="text-xs text-white/50 mb-1">MBTI</div>
            <div className="text-sm text-[#FFC107] font-extrabold">{profile.mbti || '未設定'}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <div className="text-xs text-white/50 mb-1">職業</div>
            <div className="text-sm text-white font-bold">{profile.occupation || '未設定'}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <div className="text-xs text-white/50 mb-1">學歷</div>
            <div className="text-sm text-white font-bold">{profile.education || '未設定'}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <div className="text-xs text-white/50 mb-1">居住地</div>
            <div className="text-sm text-white font-bold">{profile.locationCity || '未設定'}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <div className="text-xs text-white/50 mb-1">家鄉</div>
            <div className="text-sm text-white font-bold">{profile.hometown || '未設定'}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <div className="text-xs text-white/50 mb-1">抽菸習慣</div>
            <div className="text-sm text-white font-bold">{profile.smoking || '未設定'}</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <div className="text-xs text-white/50 mb-1">喝酒習慣</div>
            <div className="text-sm text-white font-bold">{profile.drinking || '未設定'}</div>
          </div>
        </div>

        {profile.interests && profile.interests.length > 0 && (
          <div className="mb-8">
            <h3 className="text-[#FFC107] font-bold mb-3">興趣愛好</h3>
            <div className="flex flex-wrap gap-1.5">
              {profile.interests.map((interest, idx) => (
                <span key={idx} className="bg-white/5 text-white/80 text-xs px-3 py-1.5 rounded-full border border-white/10 font-medium">
                  # {interest}
                </span>
              ))}
            </div>
          </div>
        )}

        {profile.photos && profile.photos.length > 0 && (
          <div>
            <h3 className="text-[#FFC107] font-bold mb-3">相簿</h3>
            <div className="grid grid-cols-3 gap-2">
              {profile.photos.map((photo, index) => {
                const isPrivate = index >= 5;
                const isFriend = currentUser.friends.some(f => f.userId === user.id && f.status === 'accepted');
                const canView = !isPrivate || isFriend;

                return (
                  <div key={index} className="aspect-square rounded-lg overflow-hidden relative border border-white/10">
                    <img 
                      src={photo} 
                      className={`w-full h-full object-cover ${!canView ? 'blur-md grayscale' : ''}`} 
                    />
                    {!canView && (
                      <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-center p-2">
                        <ShieldAlert size={20} className="text-[#FFC107] mb-1" />
                        <span className="text-[10px] text-white font-bold leading-tight">僅限好友<br/>解鎖</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
