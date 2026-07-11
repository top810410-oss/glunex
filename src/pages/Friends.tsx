import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Users, MessageSquare, Trash2, Shield, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Friends() {
  const users = useStore(state => state.users);
  const currentUser = useStore(state => state.currentUser);
  const getOrCreateChat = useStore(state => state.getOrCreateChat);
  const assignFriendProfile = useStore(state => state.assignFriendProfile);
  const navigate = useNavigate();

  // Selected friend for profile assignment settings (VIP only)
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null);

  // Haversine formula to calculate distance in meters
  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3; // Earth radius in meters
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
              Math.cos(phi1) * Math.cos(phi2) *
              Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // distance in meters
  };

  const formatDistance = (meters: number): string => {
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(1)}km`;
  };

  // Get active friends
  const activeFriendsList = currentUser.friends.filter(f => f.status === 'accepted');
  const friendUsers = users.map(user => {
    const friendInfo = activeFriendsList.find(f => f.userId === user.id);
    if (!friendInfo) return null;

    const lat1 = currentUser.location?.lat ?? 25.0330;
    const lng1 = currentUser.location?.lng ?? 121.5654;
    const lat2 = user.location?.lat ?? 25.0330;
    const lng2 = user.location?.lng ?? 121.5654;
    const distance = getDistance(lat1, lng1, lat2, lng2);

    return {
      ...user,
      distance,
      assignedProfileId: friendInfo.assignedProfileId
    };
  }).filter((u): u is NonNullable<typeof u> => u !== null);

  // Sort by closest distance
  const sortedFriends = friendUsers.sort((a, b) => a.distance - b.distance);

  const handleStartChat = (userId: string) => {
    const chatId = getOrCreateChat(userId);
    navigate(`/chat/${chatId}`);
  };

  const handleRemoveFriend = (userId: string) => {
    if (window.confirm('確定要解除好友關係嗎？')) {
      useStore.setState((state) => ({
        currentUser: {
          ...state.currentUser,
          friends: state.currentUser.friends.filter(f => f.userId !== userId)
        },
        users: state.users.map(u => {
          if (u.id === state.currentUser.id) {
            return {
              ...u,
              friends: u.friends.filter(f => f.userId !== userId)
            };
          }
          return u;
        })
      }));
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#050505] overflow-y-auto text-white">
      {/* Header */}
      <div className="p-4 bg-[#121212]/80 backdrop-blur-md sticky top-0 z-10 border-b border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center">
          <button onClick={() => navigate(-1)} className="mr-4 text-white hover:text-[#FFC107]">
            <ChevronLeft size={24} />
          </button>
          <h2 className="text-xl font-bold text-white tracking-wide flex items-center gap-2">
            <Users className="text-[#FFC107]" /> 好友名單
          </h2>
        </div>
        <div className="text-xs text-[#888888] font-bold bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
          好友：{sortedFriends.length} / {currentUser.isVip ? '無上限' : '5'}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 flex flex-col gap-3 pb-[100px]">
        {sortedFriends.length === 0 ? (
          <div className="text-center text-[#888888] mt-24 flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center text-white/30">
              <Users size={32} />
            </div>
            <p className="text-sm">你目前還沒有好友</p>
            <button 
              onClick={() => navigate('/')} 
              className="bg-[#FFC107] text-black font-extrabold text-xs px-4 py-2 rounded-xl hover:brightness-110 active:scale-95 transition-all"
            >
              去附近找朋友
            </button>
          </div>
        ) : (
          sortedFriends.map(user => {
            const profile = user.profiles.find(p => p.id === user.activeProfileId) || user.profiles[0];
            const assignedProfile = user.assignedProfileId 
              ? currentUser.profiles.find(p => p.id === user.assignedProfileId) 
              : currentUser.profiles.find(p => p.id === currentUser.activeProfileId);

            return (
              <div 
                key={user.id}
                className="bg-[#121212] border border-white/5 p-4 rounded-2xl flex items-center justify-between hover:border-white/10 transition-all shadow-md group"
              >
                <div 
                  onClick={() => navigate(`/user/${user.id}`)}
                  className="flex items-center gap-3.5 flex-1 cursor-pointer"
                >
                  <div className="relative">
                    <img 
                      src={profile.avatar} 
                      className="w-12 h-12 rounded-full object-cover border border-white/10" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#4CAF50] border-2 border-[#121212] shadow-[0_0_8px_#4CAF50]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-sm text-white group-hover:text-[#FFC107] transition-colors">
                        {profile.name}
                      </span>
                      {user.isVip && (
                        <span className="bg-[#FFC107] text-black text-[9px] px-1.5 py-0.5 rounded-md font-black shadow-[0_2px_8px_rgba(255,193,7,0.3)]">
                          VIP
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-[#888888] bg-white/5 px-1.5 py-0.5 rounded font-mono">
                        {user.location?.isPeterPan ? '🦸 小飛俠(虛擬)' : formatDistance(user.distance)}
                      </span>
                      {currentUser.isVip && (
                        <span className="text-[9px] text-[#FFC107] bg-[#FFC107]/10 px-1.5 py-0.5 rounded flex items-center gap-0.5 border border-[#FFC107]/20">
                          <Shield size={10} /> 對其顯示：{assignedProfile?.name || '默認'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5">
                  {currentUser.isVip && (
                    <button 
                      onClick={() => setSelectedFriendId(selectedFriendId === user.id ? null : user.id)}
                      className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#FFC107] transition-colors"
                      title="設定對其顯示之分身"
                    >
                      <Settings size={16} />
                    </button>
                  )}
                  <button 
                    onClick={() => handleStartChat(user.id)}
                    className="p-2.5 rounded-xl bg-[#FFC107] text-black hover:brightness-110 active:scale-95 transition-all flex items-center justify-center shadow-lg shadow-[#FFC107]/10"
                    title="發起聊天"
                  >
                    <MessageSquare size={16} />
                  </button>
                  <button 
                    onClick={() => handleRemoveFriend(user.id)}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-red-500/10 text-white/40 hover:text-red-500 transition-colors"
                    title="解除好友"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* VIP Profile Assignment Modal */}
      <AnimatePresence>
        {selectedFriendId && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-[#121212] border-2 border-[#FFC107] rounded-3xl p-6 shadow-2xl"
            >
              <h3 className="text-lg font-black text-[#FFC107] mb-2 flex items-center gap-2">
                <Shield size={20} /> 設定好友可視分身
              </h3>
              <p className="text-xs text-white/60 leading-relaxed mb-4">
                身為尊貴的 VIP 會員，你可以為此好友指定看見你的特定分身（可在 3 個分身中隨時切換）。
              </p>

              <div className="flex flex-col gap-2">
                {currentUser.profiles.map(profile => {
                  const friendObj = currentUser.friends.find(f => f.userId === selectedFriendId);
                  const isAssigned = friendObj?.assignedProfileId === profile.id || 
                    (!friendObj?.assignedProfileId && profile.id === currentUser.activeProfileId);

                  return (
                    <button
                      key={profile.id}
                      onClick={() => {
                        assignFriendProfile(selectedFriendId, profile.id);
                        setSelectedFriendId(null);
                      }}
                      className={`w-full p-3 rounded-2xl flex items-center gap-3 border text-left transition-all ${
                        isAssigned 
                          ? 'bg-[#FFC107]/10 border-[#FFC107] text-white' 
                          : 'bg-white/5 border-white/5 text-white/60 hover:bg-white/10'
                      }`}
                    >
                      <img src={profile.avatar} className="w-8 h-8 rounded-full object-cover" />
                      <div className="flex-1">
                        <div className="text-xs font-bold">{profile.name}</div>
                        <div className="text-[10px] opacity-60 mt-0.5">年齡：{profile.age || '未填'} | 身高：{profile.height}cm | 體重：{profile.weight}kg</div>
                      </div>
                      {isAssigned && (
                        <span className="text-[10px] font-black text-[#FFC107] bg-[#FFC107]/10 px-2 py-0.5 rounded-full border border-[#FFC107]/20">
                          已選定
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setSelectedFriendId(null)}
                className="w-full bg-white/5 hover:bg-white/10 text-white font-bold text-xs py-3 rounded-2xl mt-4 transition-colors"
              >
                取消
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
