import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { Star, MapPin, Navigation, Map, X, Globe, Compass, Crown, SlidersHorizontal, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState, useEffect } from 'react';
import { VipAvatar, VIP_BORDERS } from '../components/VipAvatar';

export default function Nearby() {
  const users = useStore(state => state.users);
  const currentUser = useStore(state => state.currentUser);
  const showMockUsers = useStore(state => state.showMockUsers);
  const togglePeterPan = useStore(state => state.togglePeterPan);
  const updateLocation = useStore(state => state.updateLocation);
  const navigate = useNavigate();
  const [locationGranted, setLocationGranted] = useState<boolean | null>(null);
  const [showVipLimitConfirm, setShowVipLimitConfirm] = useState(false);
  const [sortByVipFirst, setSortByVipFirst] = useState(false);
  const activeProfile = currentUser.profiles.find(p => p.id === currentUser.activeProfileId) || currentUser.profiles[0];

  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [selectedCoords, setSelectedCoords] = useState<{ lat: number; lng: number }>({ lat: 25.0330, lng: 121.5654 });

  const TaiwanCities = [
    { name: '台北市', lat: 25.0330, lng: 121.5654 },
    { name: '新竹市', lat: 24.8036, lng: 120.9686 },
    { name: '台中市', lat: 24.1477, lng: 120.6736 },
    { name: '花蓮縣', lat: 23.9872, lng: 121.6016 },
    { name: '台南市', lat: 22.9997, lng: 120.2270 },
    { name: '高雄市', lat: 22.6273, lng: 120.3014 },
    { name: '台東縣', lat: 22.7583, lng: 121.1444 },
    { name: '墾丁', lat: 21.9483, lng: 120.7967 }
  ];

  const getMarkerPos = (lat: number, lng: number) => {
    const y = ((25.5 - lat) / (25.5 - 21.7)) * 360;
    const x = ((lng - 119.8) / (122.3 - 119.8)) * 260;
    return { x, y };
  };

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const clampedX = Math.max(0, Math.min(260, x));
    const clampedY = Math.max(0, Math.min(360, y));

    const lat = 25.5 - (clampedY / 360) * (25.5 - 21.7);
    const lng = 119.8 + (clampedX / 260) * (122.3 - 119.8);

    setSelectedCoords({ 
      lat: parseFloat(lat.toFixed(4)), 
      lng: parseFloat(lng.toFixed(4)) 
    });
  };

  const handlePeterPanClick = () => {
    if (currentUser.location?.isPeterPan) {
      const change = window.confirm("您目前已啟用小飛俠虛擬定位。\n\n點選「確定」：關閉虛擬定位，回復真實位置。\n點選「取消」：開啟台灣地圖，重新選擇要飛往的座標。");
      if (change) {
        togglePeterPan(false);
      } else {
        setSelectedCoords({
          lat: currentUser.location.lat,
          lng: currentUser.location.lng
        });
        setIsMapModalOpen(true);
      }
    } else {
      setSelectedCoords({ lat: 25.0330, lng: 121.5654 }); // default Taipei
      setIsMapModalOpen(true);
    }
  };

  const confirmVirtualFlight = () => {
    togglePeterPan(true, selectedCoords);
    setIsMapModalOpen(false);
    alert(`🛸 飛越成功！\n位置已設定至：[緯度: ${selectedCoords.lat}, 經度: ${selectedCoords.lng}]。\n\n⚠️ 提示：其他玩家將會看到您的位置標記為「小飛俠(虛擬)」，提示非真實位置！`);
  };

  const requestLocation = () => {
    if (currentUser.location.isPeterPan) {
      setLocationGranted(true);
      return;
    }
    try {
      if (typeof navigator !== 'undefined' && navigator && 'geolocation' in navigator) {
        setLocationGranted(null);
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setLocationGranted(true);
            updateLocation(position.coords.latitude, position.coords.longitude);
          },
          (error) => {
            console.error("Location error:", error);
            // Fallback to default location instead of blocking the user completely
            setLocationGranted(true);
            updateLocation(25.0330, 121.5654); 
          },
          { enableHighAccuracy: true, timeout: 8000 }
        );
      } else {
        setLocationGranted(true);
        updateLocation(25.0330, 121.5654); 
      }
    } catch (e) {
      console.error("Geolocation safety catch:", e);
      setLocationGranted(true);
      updateLocation(25.0330, 121.5654);
    }
  };

  useEffect(() => {
    requestLocation();
  }, [currentUser.location.isPeterPan, updateLocation]);

  // Filter blocked and self
  let visibleUsers = users.filter(u => !currentUser.blocks.includes(u.id) && u.id !== currentUser.id);
  
  if (!showMockUsers) {
    visibleUsers = visibleUsers.filter(u => !u.id.startsWith('user_'));
  }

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

  // Map users with actual calculated distance
  const usersWithDistance = visibleUsers.map(user => {
    const lat1 = currentUser.location?.lat ?? 25.0330;
    const lng1 = currentUser.location?.lng ?? 121.5654;
    const lat2 = user.location?.lat ?? 25.0330;
    const lng2 = user.location?.lng ?? 121.5654;
    const distance = getDistance(lat1, lng1, lat2, lng2);
    return { ...user, distance };
  });

  // Sort by VIP first or distance in ascending order (closest first)
  const sortedUsers = [...usersWithDistance].sort((a, b) => {
    if (sortByVipFirst) {
      if (a.isVip && !b.isVip) return -1;
      if (!a.isVip && b.isVip) return 1;
    }
    return a.distance - b.distance;
  });

  const handleUserClick = (index: number, userId: string) => {
    if (!currentUser.isVip && index >= 30) {
      setShowVipLimitConfirm(true);
      return;
    }
    navigate(`/user/${userId}`);
  };

  return (
    <div className="flex flex-col h-full bg-[#050505]">
      <div className="sticky top-0 z-20 bg-[#121212]/80 backdrop-blur-md border-b border-white/10 flex flex-col">
        <div className="flex items-center justify-between p-4 pb-2">
          <div className="flex items-center gap-2">
            <h2 className="text-[#FFC107] text-xl font-black tracking-tighter">G-GRINDR</h2>
            <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-full border border-white/5">
              <button 
                onClick={handlePeterPanClick}
                className={`py-1 px-2.5 rounded-full text-[11px] font-bold flex items-center gap-1 transition-all ${
                  currentUser.location.isPeterPan 
                    ? 'bg-[#FFC107] text-black shadow-md shadow-[#FFC107]/20 scale-100' 
                    : 'text-white/50 hover:bg-white/5 hover:text-white'
                }`}
                title="小飛俠模式 (自訂台灣座標)"
              >
                <Navigation size={12} className={currentUser.location.isPeterPan ? "animate-bounce" : ""} />
                小飛俠
              </button>
              <button 
                onClick={() => {
                  if (currentUser.location.isPeterPan) {
                    togglePeterPan(false);
                    setTimeout(() => {
                      requestLocation();
                    }, 200);
                    alert("📍 已切換回您的真實精準定位！");
                  } else {
                    requestLocation();
                    alert("📍 已重新整理並更新您的真實定位座標！");
                  }
                }}
                className={`py-1 px-2.5 rounded-full text-[11px] font-bold flex items-center gap-1 transition-all ${
                  !currentUser.location.isPeterPan 
                    ? 'bg-[#4CAF50] text-white shadow-md shadow-[#4CAF50]/20' 
                    : 'text-white/50 hover:bg-white/5 hover:text-white'
                }`}
                title="回復或重新偵測真實精準定位"
              >
                <MapPin size={12} />
                精準位置
              </button>
            </div>
          </div>
          <button onClick={() => navigate('/favorites')} className="p-2 bg-white/5 rounded-full text-[#FFC107] hover:bg-white/10 transition-colors">
            <Star size={20} />
          </button>
        </div>
        <div 
          onClick={() => navigate('/shop')}
          className="h-[60px] bg-gradient-to-r from-[#6200ea] to-[#d500f9] mx-3 mb-3 rounded-xl flex items-center justify-between px-5 cursor-pointer shadow-[0_4px_15px_rgba(130,0,255,0.3)] shrink-0 hover:scale-[1.02] transition-transform"
        >
          <div>
            <div className="text-sm font-bold text-white">G-Store 情趣精品店</div>
            <div className="text-[11px] text-white opacity-80">全台 24H 快速到貨 | 隱密包裝</div>
          </div>
          <button className="bg-white text-[#6200ea] px-3 py-1 rounded-full font-bold text-xs">立即選購</button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-[80px]">
        {/* 我的目前展示個人檔 (My Exhibited Profile) */}
        {activeProfile && (
          <div 
            onClick={() => navigate('/profile')}
            className="mx-3 mt-1 mb-4 bg-[#121212]/90 hover:bg-[#181818] border border-white/5 hover:border-[#FFC107]/30 rounded-xl p-3 flex items-center justify-between cursor-pointer transition-all duration-200"
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <VipAvatar 
                  avatar={activeProfile.avatar} 
                  isVip={currentUser.isVip} 
                  vipBorder={currentUser.vipBorder} 
                  sizeClass="w-12 h-12" 
                />
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-[#4CAF50] rounded-full border-2 border-[#121212] z-30" />
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <span className="text-white font-extrabold text-sm">{activeProfile.name}</span>
                  <span className="text-[#FFC107] text-[10px] font-extrabold bg-[#FFC107]/10 px-1.5 py-0.5 rounded border border-[#FFC107]/20">我的展示檔</span>
                </div>
                <div className="text-[11px] text-[#aaaaaa] mt-1 flex items-center gap-1.5 font-medium">
                  <span>{activeProfile.age} 歲</span>
                  {activeProfile.horoscope && <span>• {activeProfile.horoscope}</span>}
                  {activeProfile.mbti && <span className="text-[#FFC107] font-bold">{activeProfile.mbti}</span>}
                </div>
              </div>
            </div>
            <div className="text-right flex flex-col items-end justify-center">
              <span className="text-xs text-[#FFC107] font-extrabold flex items-center gap-0.5">
                切換檔案 ➜
              </span>
              <span className="text-[9px] text-white/40 mt-0.5">3組個人檔案隨時切</span>
            </div>
          </div>
        )}

        {locationGranted === false ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-black/40">
            <MapPin size={48} className="text-[#FFC107] mb-4 animate-bounce" />
            <h3 className="text-white font-extrabold text-lg mb-2">需要精準位置授權</h3>
            <p className="text-[#888888] text-sm mb-6 max-w-xs">
              請在瀏覽器設定中允許位置存取，以查看附近的其他用戶。
            </p>

            <div className="flex flex-col gap-3 w-full max-w-xs mb-8">
              <button 
                onClick={() => {
                  requestLocation();
                  setTimeout(() => {
                    // Fallback to reload if direct request didn't immediately resolve
                    window.location.reload();
                  }, 1200);
                }}
                className="bg-[#FFC107] text-black w-full py-3 rounded-full font-bold hover:bg-[#ffa000] transition-colors shadow-lg shadow-[#FFC107]/20"
              >
                重新整理並允許
              </button>

              <button 
                onClick={() => {
                  setSelectedCoords({ lat: 25.0330, lng: 121.5654 });
                  setIsMapModalOpen(true);
                }}
                className="bg-[#6200ea] text-white w-full py-3 rounded-full font-bold hover:bg-[#7c4dff] transition-colors"
              >
                直接選位置啟用「小飛俠」
              </button>
            </div>

            <div className="bg-[#121212] border border-white/10 rounded-xl p-4 text-left text-xs text-white/70 max-w-sm leading-relaxed">
              <p className="font-bold text-[#FFC107] mb-1">💡 為什麼沒有跳出定位授權視窗？</p>
              <ul className="list-disc pl-4 space-y-1 text-[11px] text-[#aaaaaa]">
                <li>如果您曾拒絕過位置授權，瀏覽器會記住此設定，請至網址列左側鎖頭 🔒 內重設權限。</li>
                <li>由於此應用在 AI Studio 預覽內嵌框架（IFrame）中執行，部分瀏覽器基於安全性會主動停用定位提示。</li>
                <li><strong>解決方案：</strong> 請點擊畫面右上角<strong>「在新分頁中開啟」</strong>，在新分頁中直接重新整理網頁，即可正常顯示位置詢問授權！</li>
              </ul>
            </div>
          </div>
        ) : locationGranted === null ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center text-[#888888]">
            <Map size={48} className="animate-pulse mb-4 opacity-50" />
            <p>正在獲取您的精準位置...</p>
          </div>
        ) : (
          <>
            {/* 排序切換開關 */}
            <div className="mx-3 mb-3 p-3 bg-[#121212]/90 border border-white/5 rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={14} className="text-[#FFC107]" />
                <span className="text-white/60">排序模式：</span>
                <span className="font-extrabold text-[#FFC107] flex items-center gap-1">
                  {sortByVipFirst ? (
                    <>
                      <Crown size={12} className="text-[#FFC107] fill-[#FFC107]/20" />
                      顯示 VIP 用戶優先
                    </>
                  ) : (
                    <>
                      <MapPin size={12} className="text-[#4CAF50]" />
                      距離優先
                    </>
                  )}
                </span>
              </div>
              
              <button 
                onClick={() => setSortByVipFirst(!sortByVipFirst)}
                className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  sortByVipFirst ? 'bg-gradient-to-r from-[#FFC107] to-[#FF9800]' : 'bg-white/10'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    sortByVipFirst ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-[2px] px-1">
              {sortedUsers.map((user, index) => {
                const profile = user.profiles.find(p => p.id === user.activeProfileId) || user.profiles[0];
                const isClickLocked = !currentUser.isVip && index >= 30;
                return (
                  <motion.div 
                    key={user.id}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleUserClick(index, user.id)}
                    className="aspect-square relative bg-[#222] overflow-hidden cursor-pointer group"
                  >
                    <img src={profile.avatar} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                    
                    {/* VIP Spectacular Glowing Outline Frame */}
                    {user.isVip && user.vipBorder && (
                      <div 
                        className={`absolute inset-0 border-2 pointer-events-none z-10 ${
                          user.vipBorder === 'neon' ? 'border-[#00f0ff]' :
                          user.vipBorder === 'fire' ? 'border-[#ff3c00]' :
                          user.vipBorder === 'cosmic' ? 'border-[#bf55ec]' :
                          user.vipBorder === 'rainbow' ? 'border-pink-500' :
                          'border-[#00ff87]'
                        }`} 
                        style={{
                          boxShadow: `inset 0 0 8px ${
                            user.vipBorder === 'neon' ? '#00f0ff' :
                            user.vipBorder === 'fire' ? '#ff3c00' :
                            user.vipBorder === 'cosmic' ? '#bf55ec' :
                            user.vipBorder === 'rainbow' ? '#ff007f' :
                            '#00ff87'
                          }`
                        }}
                      />
                    )}

                    {/* VIP High-End Status Label */}
                    {user.isVip && (
                      <div className="absolute top-1.5 left-1.5 z-20 bg-black/80 border border-white/10 text-[8px] font-black px-1 py-0.5 rounded text-[#FFC107] flex items-center gap-1 shadow-md scale-95 origin-top-left">
                        <span className="w-1 h-1 rounded-full bg-[#FFC107] animate-pulse" />
                        VIP • {user.vipBorder && (VIP_BORDERS.find(b => b.id === user.vipBorder)?.name || '專屬')}
                      </div>
                    )}

                    {/* Small Lock Icon Indicator for click-locked profiles */}
                    {isClickLocked && (
                      <div className="absolute top-1.5 right-1.5 z-20 bg-black/80 p-1 rounded border border-white/10 text-[#FFC107] shadow-md flex items-center justify-center scale-90">
                        <Lock size={10} />
                      </div>
                    )}

                    <div className="absolute bottom-2 left-2 text-[10px] flex items-center gap-1 font-medium bg-black/60 px-1.5 py-0.5 rounded backdrop-blur-sm text-white z-10">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#4CAF50] shadow-[0_0_5px_#4CAF50]" /> 
                      {user.location?.isPeterPan ? '🦸 小飛俠(虛擬)' : formatDistance(user.distance)}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <AnimatePresence>
        {showVipLimitConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowVipLimitConfirm(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm z-50 flex justify-center items-center p-4"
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
              <h3 className="text-white font-bold text-lg mb-2">升級 VIP 解鎖全部</h3>
              <p className="text-[#888888] text-xs mb-6">普通會員僅限查看前 30 位附近用戶，升級 VIP 即可解鎖查看無限多位附近優質對象！</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowVipLimitConfirm(false)}
                  className="flex-1 bg-white/5 hover:bg-white/10 text-white py-2.5 rounded-xl font-bold text-xs transition-colors border border-white/5"
                >
                  再看看
                </button>
                <button 
                  onClick={() => {
                    setShowVipLimitConfirm(false);
                    navigate('/wallet');
                  }}
                  className="flex-1 bg-[#FFC107] hover:bg-[#ffa000] text-black py-2.5 rounded-xl font-bold text-xs transition-colors shadow-lg shadow-[#FFC107]/10"
                >
                  立即升級
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {isMapModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col justify-center items-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ y: 50, scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 50, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#121212] border border-[#FFC107]/30 rounded-2xl p-5 w-full max-w-md shadow-[0_0_50px_rgba(255,193,7,0.15)] flex flex-col gap-4 text-center my-8"
            >
              {/* Header */}
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-[#FFC107]/10 text-[#FFC107] rounded-lg">
                    <Compass size={18} className="animate-spin" style={{ animationDuration: '6s' }} />
                  </div>
                  <h3 className="text-white font-extrabold text-lg text-left">小飛俠虛擬飛行</h3>
                </div>
                <button 
                  onClick={() => setIsMapModalOpen(false)}
                  className="p-1 text-white/50 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Description */}
              <p className="text-white/70 text-xs text-left leading-relaxed">
                📍 <strong>點擊下方台灣地圖</strong>任一位置，或選擇右側的<strong>熱門城市</strong>，即可將您在 G-GRINDR 中的定位飛越過去。
              </p>

              {/* Map container */}
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
                
                {/* SVG MAP */}
                <div className="relative w-[260px] h-[360px] bg-[#1a1a1a] rounded-xl border border-white/10 shadow-inner overflow-hidden select-none cursor-crosshair shrink-0">
                  {/* Grid lines to make it look technical and scientific */}
                  <div className="absolute inset-0 grid grid-cols-6 grid-rows-8 pointer-events-none opacity-5">
                    {Array.from({ length: 48 }).map((_, i) => (
                      <div key={i} className="border border-white" />
                    ))}
                  </div>

                  <svg 
                    width="260" 
                    height="360" 
                    className="absolute inset-0 pointer-events-none"
                    viewBox="0 0 260 360"
                  >
                    <defs>
                      <linearGradient id="taiwan-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#2c2c2c" />
                        <stop offset="50%" stopColor="#3d3d3d" />
                        <stop offset="100%" stopColor="#1a1a1a" />
                      </linearGradient>
                    </defs>

                    {/* Ocean / Island outline */}
                    <path
                      d="M 183 44 C 210 40, 230 70, 210 95 C 200 110, 195 130, 190 150 C 180 180, 175 220, 155 260 C 145 280, 135 310, 115 350 C 110 358, 105 358, 105 345 C 90 320, 60 300, 52 271 C 40 230, 45 180, 75 130 C 95 100, 115 80, 155 52 Z"
                      fill="url(#taiwan-grad)"
                      stroke="#FFC107"
                      strokeWidth="2"
                      strokeLinejoin="round"
                      className="opacity-80"
                    />

                    {/* Penghu Islands (澎湖) */}
                    <circle cx="28" cy="210" r="5" fill="#3d3d3d" stroke="#FFC107" strokeWidth="1" />
                    <circle cx="32" cy="215" r="3" fill="#3d3d3d" stroke="#FFC107" strokeWidth="1" />

                    {/* City pin markers on SVG for visuals */}
                    {TaiwanCities.map((city) => {
                      const pos = getMarkerPos(city.lat, city.lng);
                      return (
                        <g key={city.name} className="opacity-40">
                          <circle cx={pos.x} cy={pos.y} r="3" fill="#FFC107" />
                        </g>
                      );
                    })}
                  </svg>

                  {/* Click overlay catcher */}
                  <div 
                    className="absolute inset-0"
                    onClick={handleMapClick}
                  />

                  {/* Selected Marker */}
                  {(() => {
                    const pos = getMarkerPos(selectedCoords.lat, selectedCoords.lng);
                    return (
                      <motion.div 
                        initial={{ scale: 0.5 }}
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        style={{ 
                          top: `${pos.y - 14}px`, 
                          left: `${pos.x - 14}px` 
                        }}
                        className="absolute pointer-events-none w-7 h-7 flex items-center justify-center bg-red-500/20 border border-red-500 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.5)]"
                      >
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                      </motion.div>
                    );
                  })()}

                  {/* Click coordinates feedback inside map */}
                  <div className="absolute bottom-2 left-2 bg-black/85 border border-white/10 px-2 py-1 rounded text-[9px] font-mono text-white/90 text-left">
                    Lat: {selectedCoords.lat.toFixed(3)}°N<br/>
                    Lng: {selectedCoords.lng.toFixed(3)}°E
                  </div>
                </div>

                {/* City selection panel */}
                <div className="flex-1 flex flex-col gap-2 w-full">
                  <div className="text-left text-[11px] font-bold text-white/40 tracking-wider uppercase mb-1">
                    熱門目的地
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {TaiwanCities.map((city) => {
                      const isSelected = Math.abs(selectedCoords.lat - city.lat) < 0.01 && Math.abs(selectedCoords.lng - city.lng) < 0.01;
                      return (
                        <button
                          key={city.name}
                          onClick={() => setSelectedCoords({ lat: city.lat, lng: city.lng })}
                          className={`px-3 py-2 rounded-lg text-xs font-bold transition-all text-left flex items-center justify-between ${
                            isSelected 
                              ? 'bg-[#FFC107] text-black shadow-md shadow-[#FFC107]/10' 
                              : 'bg-white/5 hover:bg-white/10 text-white/90 border border-white/5'
                          }`}
                        >
                          <span>{city.name}</span>
                          <span className="text-[9px] opacity-60 font-mono">
                            {city.lat.toFixed(1)}°
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom manual adjustment inputs */}
                  <div className="bg-white/5 border border-white/5 rounded-xl p-3 mt-2 text-left">
                    <span className="text-[10px] text-white/40 font-bold block mb-2">精準微調座標</span>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="text-[9px] text-white/40 block mb-0.5">緯度 (Latitude)</label>
                        <input 
                          type="number"
                          step="0.0001"
                          min="21.5"
                          max="26.0"
                          value={selectedCoords.lat}
                          onChange={(e) => setSelectedCoords(prev => ({ ...prev, lat: parseFloat(e.target.value) || prev.lat }))}
                          className="w-full bg-black border border-white/10 rounded px-2 py-1 text-xs text-white font-mono focus:border-[#FFC107] outline-none animate-none"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-[9px] text-white/40 block mb-0.5">經度 (Longitude)</label>
                        <input 
                          type="number"
                          step="0.0001"
                          min="119.5"
                          max="122.5"
                          value={selectedCoords.lng}
                          onChange={(e) => setSelectedCoords(prev => ({ ...prev, lng: parseFloat(e.target.value) || prev.lng }))}
                          className="w-full bg-black border border-white/10 rounded px-2 py-1 text-xs text-white font-mono focus:border-[#FFC107] outline-none animate-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Strict Notice required by user prompt */}
              <div className="bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl p-3 text-left flex items-start gap-2">
                <span className="text-base leading-none mt-0.5 shrink-0">⚠️</span>
                <p className="text-[10px] leading-relaxed">
                  <strong>防作弊與透明化政策：</strong> 使用小飛俠功能時，系統會向附近的人及好友提示您使用的是「小飛俠虛擬定位」而非真實地理位置，以維護社群的信任與公正性。
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 mt-2 border-t border-white/10 pt-4">
                <button 
                  onClick={() => setIsMapModalOpen(false)}
                  className="flex-1 bg-white/5 hover:bg-white/10 text-white py-3 rounded-xl font-bold text-xs transition-colors border border-white/5"
                >
                  取消
                </button>
                <button 
                  onClick={confirmVirtualFlight}
                  className="flex-1 bg-[#FFC107] hover:bg-[#ffa000] text-black py-3 rounded-xl font-extrabold text-xs transition-colors shadow-lg shadow-[#FFC107]/10 flex items-center justify-center gap-1.5"
                >
                  <Globe size={14} className="animate-pulse" />
                  確定飛越此位置
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
