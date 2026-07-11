import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { User, ProfileData } from '../types';
import { 
  ChevronLeft, Users, ShieldAlert, Activity, EyeOff, Eye, Search, 
  DollarSign, Award, Ban, Trash2, Edit2, Plus, Check, Coins, 
  TrendingUp, Wallet, ShieldCheck, ShieldAlert as AlertIcon, RefreshCw, X,
  History, Navigation, ShoppingBag, CreditCard, MapPin as MapPinIcon, Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Admin() {
  const navigate = useNavigate();
  const users = useStore(state => state.users);
  const currentUser = useStore(state => state.currentUser);
  const showMockUsers = useStore(state => state.showMockUsers);
  
  // Store Admin states & actions
  const isAdmin = useStore(state => state.isAdmin);
  const loginAdmin = useStore(state => state.loginAdmin);
  const logoutAdmin = useStore(state => state.logout);

  // Admin login credentials state
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  
  // Store actions
  const toggleMockUsers = useStore(state => state.toggleMockUsers);
  const adminUpdateUser = useStore(state => state.adminUpdateUser);
  const adminAddUser = useStore(state => state.adminAddUser);
  const adminDeleteUser = useStore(state => state.adminDeleteUser);
  const adminUpdateCurrentUserBalance = useStore(state => state.adminUpdateCurrentUserBalance);

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'real' | 'mock' | 'vip' | 'blocked'>('all');
  
  // Modals / Editors states
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [fundingUser, setFundingUser] = useState<User | null>(null);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [fundAmount, setFundAmount] = useState<string>('');
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  // Create user form states
  const [newUsername, setNewUsername] = useState('');
  const [newProfileName, setNewProfileName] = useState('');
  const [newBio, setNewBio] = useState('');
  const [newHeight, setNewHeight] = useState('175');
  const [newWeight, setNewWeight] = useState('65');
  const [newWalletBalance, setNewWalletBalance] = useState('1000');
  const [newIsVip, setNewIsVip] = useState(false);

  // Edit user profile states
  const [editProfileName, setEditProfileName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editHeight, setEditHeight] = useState('');
  const [editWeight, setEditWeight] = useState('');

  // Quick message feedback
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const triggerFeedback = (message: string, type: 'success' | 'error' = 'success') => {
    setFeedback({ message, type });
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUsername || !adminPassword) {
      setAdminError('請輸入管理員帳號及密碼');
      return;
    }
    const success = loginAdmin(adminUsername, adminPassword);
    if (success) {
      setAdminError('');
      triggerFeedback('管理員身分認證成功！', 'success');
    } else {
      setAdminError('管理員帳號或密碼錯誤');
    }
  };

  // Helper filters
  const realUsers = users.filter(u => !u.id.startsWith('user_') && u.id !== 'me');
  const mockUsers = users.filter(u => u.id.startsWith('user_'));
  
  const getFilteredUsers = () => {
    let list = [...users];
    
    // Include current user in the management list as well so admin can manage their own test account!
    if (!list.some(u => u.id === currentUser.id)) {
      list = [currentUser, ...list];
    }

    if (activeTab === 'real') {
      list = list.filter(u => !u.id.startsWith('user_'));
    } else if (activeTab === 'mock') {
      list = list.filter(u => u.id.startsWith('user_'));
    } else if (activeTab === 'vip') {
      list = list.filter(u => u.isVip);
    } else if (activeTab === 'blocked') {
      list = list.filter(u => u.isBlocked);
    }

    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      list = list.filter(u => {
        const usernameMatch = u.username?.toLowerCase().includes(term);
        const nameMatch = u.profiles?.[0]?.name?.toLowerCase().includes(term);
        const idMatch = u.id?.toLowerCase().includes(term);
        return usernameMatch || nameMatch || idMatch;
      });
    }

    return list;
  };

  const filteredUsers = getFilteredUsers();

  // Handle funding / recharging balance
  const handleSaveFunds = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fundingUser) return;
    const amount = parseFloat(fundAmount);
    if (isNaN(amount)) {
      triggerFeedback('請輸入有效的數字金額', 'error');
      return;
    }

    // Update user balance
    adminUpdateUser(fundingUser.id, { walletBalance: amount });
    triggerFeedback(`成功更新用戶 ${fundingUser.username} 的錢包餘額為 $${amount}`);
    setFundingUser(null);
    setFundAmount('');
  };

  // Quick add current user balance helper
  const handleQuickAddCurrentUser = (amount: number) => {
    adminUpdateCurrentUserBalance(currentUser.walletBalance + amount);
    triggerFeedback(`已為您的測試帳號加值 $${amount}，目前餘額：$${currentUser.walletBalance + amount}`);
  };

  // Handle User creation
  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername || !newProfileName) {
      triggerFeedback('帳號與暱稱為必填欄位', 'error');
      return;
    }

    const usernameExists = users.some(u => u.username.toLowerCase() === newUsername.toLowerCase());
    if (usernameExists) {
      triggerFeedback('該帳號已存在', 'error');
      return;
    }

    const newUserId = 'real_' + Date.now();
    const createdUser: User = {
      id: newUserId,
      username: newUsername,
      isVip: newIsVip,
      walletBalance: parseFloat(newWalletBalance) || 0,
      activeProfileId: 'profile_' + newUserId,
      profiles: [{
        id: 'profile_' + newUserId,
        name: newProfileName,
        bio: newBio || '後台創建用戶',
        height: parseInt(newHeight) || 175,
        weight: parseInt(newWeight) || 65,
        avatar: `https://i.pravatar.cc/150?u=${newUsername}`,
        photos: [],
        isMain: true
      }],
      location: { lat: 25.0330 + (Math.random() - 0.5) * 0.05, lng: 121.5654 + (Math.random() - 0.5) * 0.05 },
      friends: [],
      blocks: [],
      favorites: [],
      viewedUserIds: []
    };

    adminAddUser(createdUser);
    triggerFeedback(`已成功建立用戶：${newUsername}`);
    setIsCreatingUser(false);
    
    // Reset inputs
    setNewUsername('');
    setNewProfileName('');
    setNewBio('');
    setNewHeight('175');
    setNewWeight('65');
    setNewWalletBalance('1000');
    setNewIsVip(false);
  };

  // Handle Edit profile save
  const handleSaveProfileEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    const mainProfile = editingUser.profiles[0];
    if (!mainProfile) return;

    const updatedProfile: ProfileData = {
      ...mainProfile,
      name: editProfileName || mainProfile.name,
      bio: editBio,
      height: parseInt(editHeight) || mainProfile.height,
      weight: parseInt(editWeight) || mainProfile.weight,
    };

    adminUpdateUser(editingUser.id, {
      profiles: [updatedProfile, ...editingUser.profiles.slice(1)]
    });

    triggerFeedback(`已更新 ${editingUser.username} 的基本資料`);
    setEditingUser(null);
  };

  const startEditUser = (user: User) => {
    setEditingUser(user);
    const mainProfile = user.profiles[0] || { name: '', bio: '', height: 175, weight: 65 };
    setEditProfileName(mainProfile.name);
    setEditBio(mainProfile.bio || '');
    setEditHeight(String(mainProfile.height));
    setEditWeight(String(mainProfile.weight));
  };

  const handleToggleVip = (user: User) => {
    const nextVip = !user.isVip;
    adminUpdateUser(user.id, { isVip: nextVip });
    triggerFeedback(`已將 ${user.username} 變更為 [${nextVip ? 'VIP尊榮會員' : '普通會員'}]`);
  };

  const handleToggleBlock = (user: User) => {
    const nextBlocked = !user.isBlocked;
    adminUpdateUser(user.id, { isBlocked: nextBlocked });
    triggerFeedback(`已將 ${user.username} 設為 [${nextBlocked ? '停權封鎖' : '正常啟用'}]`);
  };

  const handleDeleteUser = (user: User) => {
    if (user.id === currentUser.id) {
      triggerFeedback('無法刪除目前登入的帳號！', 'error');
      return;
    }
    if (window.confirm(`確定要徹底刪除用戶 ${user.username} 嗎？此操作無法恢復。`)) {
      adminDeleteUser(user.id);
      triggerFeedback(`已刪除用戶 ${user.username}`);
    }
  };

  // Statistics calculation
  const totalBalance = users.reduce((sum, u) => sum + (u.walletBalance || 0), 0) + currentUser.walletBalance;
  const vipCount = users.filter(u => u.isVip).length + (currentUser.isVip ? 1 : 0);
  const blockedCount = users.filter(u => u.isBlocked).length;

  if (!isAdmin) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,#1a1300_0%,#050505_100%)] text-white">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm backdrop-blur-xl bg-black/50 p-8 rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(255,193,7,0.15)]"
        >
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-[#FFC107]/10 rounded-2xl flex items-center justify-center border border-[#FFC107]/20 mb-4 shadow-[0_0_20px_rgba(255,193,7,0.2)]">
              <ShieldAlert className="w-8 h-8 text-[#FFC107]" />
            </div>
            <h1 className="text-2xl font-black text-[#FFC107] tracking-tight">管理員安全性驗證</h1>
            <p className="text-[#888888] text-xs mt-1.5 font-medium tracking-wide">請輸入超級管理員帳密以存取後台控制台</p>
          </div>

          <form onSubmit={handleAdminLogin} className="flex flex-col gap-4">
            <div>
              <label className="block text-[10px] text-white/40 font-black uppercase mb-1.5 tracking-wider">管理員帳號 (Admin Username)</label>
              <input 
                type="text"
                placeholder="請輸入帳號"
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value.trim())}
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-xs text-white focus:outline-none focus:border-[#FFC107] transition-all focus:bg-white/10"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] text-white/40 font-black uppercase mb-1.5 tracking-wider">安全密碼 (Security Password)</label>
              <input 
                type="password"
                placeholder="請輸入密碼"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-xs text-white focus:outline-none focus:border-[#FFC107] transition-all focus:bg-white/10"
                required
              />
            </div>

            {adminError && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-red-500 text-xs text-center font-bold bg-red-500/10 py-2.5 rounded-xl border border-red-500/20"
              >
                {adminError}
              </motion.div>
            )}

            <button 
              type="submit"
              className="w-full bg-gradient-to-r from-[#FFD54F] to-[#FFC107] text-black font-extrabold text-xs rounded-2xl p-4 mt-2 shadow-[0_4px_20px_rgba(255,193,7,0.3)] hover:brightness-110 active:scale-95 transition-all"
            >
              確認登入
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/5 text-center">
            <button 
              onClick={() => navigate('/')} 
              className="text-[#888888] hover:text-white transition-colors text-xs font-bold flex items-center justify-center gap-1.5 mx-auto"
            >
              <ChevronLeft size={16} /> 返回一般用戶區
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#050505] overflow-y-auto text-white">
      {/* Header */}
      <div className="p-4 bg-[#121212]/80 backdrop-blur-md sticky top-0 z-30 border-b border-white/10 flex items-center justify-between shrink-0">
        <div className="flex items-center">
          <button onClick={() => navigate(-1)} className="mr-4 text-white hover:text-[#FFC107] transition-colors">
            <ChevronLeft size={24} />
          </button>
          <h2 className="text-xl font-black text-white tracking-wide flex items-center gap-2">
            <ShieldAlert className="text-[#FFC107]" />
            超級管理主控台
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex text-xs text-[#FFC107] font-bold bg-[#FFC107]/10 px-3 py-1.5 rounded-full border border-[#FFC107]/20 items-center gap-1.5 animate-pulse">
            <Activity size={12} /> Live 後台
          </div>
          <button 
            onClick={() => {
              logoutAdmin();
              triggerFeedback('已登出管理員身分', 'success');
            }} 
            className="text-xs font-extrabold bg-red-500/10 hover:bg-red-500 hover:text-white border border-red-500/30 text-red-400 px-3 py-1.5 rounded-xl transition-all"
          >
            登出
          </button>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-6 pb-[120px] max-w-lg mx-auto w-full">
        
        {/* Toast Feedbacks */}
        <AnimatePresence>
          {feedback && (
            <motion.div 
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className={`fixed top-16 left-4 right-4 z-50 p-4 rounded-xl shadow-xl text-xs font-bold text-center ${
                feedback.type === 'error' 
                  ? 'bg-red-600 text-white border border-red-500' 
                  : 'bg-[#FFC107] text-black border border-amber-400'
              }`}
            >
              {feedback.message}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dashboard Cards Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#121212] p-4 rounded-2xl border border-white/5 flex flex-col justify-between">
            <div>
              <div className="text-white/40 text-[10px] uppercase font-bold tracking-widest flex items-center gap-1 mb-1">
                <Users size={12} className="text-[#FFC107]" /> 平台總用戶
              </div>
              <div className="text-2xl font-black text-white tracking-tight">{users.length + 1}</div>
            </div>
            <div className="text-[10px] text-white/40 mt-2 border-t border-white/5 pt-1.5 flex justify-between">
              <span>真實: {realUsers.length + 1}</span>
              <span>模擬: {mockUsers.length}</span>
            </div>
          </div>

          <div className="bg-[#121212] p-4 rounded-2xl border border-white/5 flex flex-col justify-between">
            <div>
              <div className="text-white/40 text-[10px] uppercase font-bold tracking-widest flex items-center gap-1 mb-1">
                <Wallet size={12} className="text-emerald-400" /> 錢包儲值總額
              </div>
              <div className="text-2xl font-black text-emerald-400 tracking-tight">${totalBalance.toLocaleString()}</div>
            </div>
            <div className="text-[10px] text-white/40 mt-2 border-t border-white/5 pt-1.5 flex justify-between">
              <span>VIP會員: {vipCount} 人</span>
              <span>停權: {blockedCount} 人</span>
            </div>
          </div>
        </div>

        {/* Quick Deposit for Current User (Testing feature) */}
        <div className="bg-[#161616] p-4 rounded-2xl border border-yellow-500/10">
          <div className="flex items-center gap-2 mb-2">
            <Coins className="text-[#FFC107]" size={18} />
            <h3 className="font-bold text-sm text-white">
              您的帳號餘額管理 <span className="text-xs text-[#FFC107]">({currentUser.username})</span>
            </h3>
          </div>
          <p className="text-xs text-white/50 mb-3">
            目前測試錢包餘額：<span className="text-emerald-400 font-bold">${currentUser.walletBalance}</span> 
            {currentUser.isVip ? <span className="ml-2 text-xs bg-[#FFC107]/20 text-[#FFC107] px-1.5 py-0.5 rounded font-bold">VIP PRO</span> : ''}
          </p>
          <div className="grid grid-cols-4 gap-2">
            {[100, 500, 1000, 5000].map(amt => (
              <button
                key={amt}
                onClick={() => handleQuickAddCurrentUser(amt)}
                className="bg-white/5 hover:bg-[#FFC107] hover:text-black text-xs font-bold py-2 rounded-xl transition-all border border-white/5"
              >
                +${amt}
              </button>
            ))}
          </div>
        </div>

        {/* Developer Mock Switch */}
        <div className="bg-[#121212] p-4 rounded-2xl border border-white/5 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-white mb-0.5 flex items-center gap-1.5">
              模擬鄰近測試數據 
              {showMockUsers ? (
                <span className="bg-emerald-500/10 text-emerald-500 text-[9px] px-1.5 py-0.5 rounded font-bold">已啟用</span>
              ) : (
                <span className="bg-red-500/10 text-red-500 text-[9px] px-1.5 py-0.5 rounded font-bold">已停用</span>
              )}
            </h3>
            <p className="text-xs text-white/50">控制是否生成 50 名虛擬附近用戶</p>
          </div>
          <button 
            onClick={toggleMockUsers}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold text-xs transition-colors ${
              showMockUsers 
                ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20' 
                : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20'
            }`}
          >
            {showMockUsers ? <EyeOff size={14} /> : <Eye size={14} />}
            {showMockUsers ? '隱藏虛擬' : '顯示虛擬'}
          </button>
        </div>

        {/* User Search & Filters */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-white">用戶名冊與權限管理</h3>
            <button
              onClick={() => setIsCreatingUser(true)}
              className="bg-[#FFC107] hover:bg-[#ffa000] text-black text-xs font-extrabold px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-lg shadow-[#FFC107]/10"
            >
              <Plus size={14} /> 新增用戶
            </button>
          </div>

          {/* Search bar */}
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="搜尋 帳號 / 暱稱 / 用戶ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#121212] border border-white/5 rounded-2xl p-3 pl-10 text-xs text-white focus:outline-none focus:border-[#FFC107] focus:bg-[#161616] transition-all"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Tab Filters */}
          <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide text-xs">
            {[
              { id: 'all', label: '全部' },
              { id: 'real', label: '真實' },
              { id: 'mock', label: '模擬' },
              { id: 'vip', label: 'VIP尊榮' },
              { id: 'blocked', label: '停權名單' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-full font-bold whitespace-nowrap border transition-all ${
                  activeTab === tab.id 
                    ? 'bg-[#FFC107] text-black border-[#FFC107]' 
                    : 'bg-white/5 text-white/60 border-white/5 hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* User List Panel */}
          <div className="bg-[#121212] rounded-2xl border border-white/5 overflow-hidden">
            <div className="p-3 bg-white/5 text-[10px] text-white/40 font-bold uppercase tracking-wider grid grid-cols-12 gap-1 items-center">
              <div className="col-span-5">用戶 / 帳號</div>
              <div className="col-span-3 text-center">錢包餘額</div>
              <div className="col-span-4 text-right">管理操作</div>
            </div>

            {filteredUsers.length === 0 ? (
              <div className="p-8 text-center text-white/30 text-xs">找不到符合條件的用戶</div>
            ) : (
              filteredUsers.map(user => {
                const mainProfile = user.profiles?.[0] || { name: '匿名用戶', avatar: '' };
                const isCurrentUser = user.id === currentUser.id;
                
                return (
                  <div 
                    key={user.id} 
                    className={`p-3 border-t border-white/5 grid grid-cols-12 gap-1 items-center hover:bg-white/[0.02] transition-colors ${
                      user.isBlocked ? 'bg-red-950/10 border-l-2 border-l-red-500' : ''
                    }`}
                  >
                    {/* User profile info */}
                    <div className="col-span-5 flex items-center gap-2 min-w-0">
                      <img 
                        src={mainProfile.avatar || 'https://i.pravatar.cc/150'} 
                        alt="" 
                        className="w-8 h-8 rounded-full border border-white/10 shrink-0 object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="font-bold text-xs text-white truncate max-w-[80px]">
                            {mainProfile.name}
                          </span>
                          {isCurrentUser && (
                            <span className="bg-blue-500/20 text-blue-400 text-[8px] px-1 rounded">您</span>
                          )}
                          {user.isVip && (
                            <span className="bg-[#FFC107]/20 text-[#FFC107] text-[8px] px-1 rounded font-bold">VIP</span>
                          )}
                        </div>
                        <div className="text-[10px] text-white/40 truncate font-mono">@{user.username}</div>
                      </div>
                    </div>

                    {/* Balance */}
                    <div className="col-span-3 text-center">
                      <button 
                        onClick={() => {
                          setFundingUser(user);
                          setFundAmount(String(user.walletBalance));
                        }}
                        className="text-xs font-mono font-bold text-emerald-400 hover:bg-emerald-500/10 px-2 py-1 rounded-xl border border-emerald-500/10 flex items-center justify-center gap-0.5 mx-auto transition-colors"
                        title="點擊修改餘額"
                      >
                        ${user.walletBalance || 0}
                      </button>
                    </div>

                    {/* Actions */}
                    <div className="col-span-4 flex items-center justify-end gap-1">
                      {/* View Details */}
                      <button
                        onClick={() => setViewingUser(user)}
                        className="p-1.5 rounded-lg bg-white/5 text-white/60 hover:bg-white/10 hover:text-white transition-colors"
                        title="查看詳細資訊"
                      >
                        <Info size={14} />
                      </button>

                      {/* VIP toggler */}
                      <button
                        onClick={() => handleToggleVip(user)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          user.isVip 
                            ? 'bg-[#FFC107]/20 text-[#FFC107] hover:bg-[#FFC107]/30' 
                            : 'bg-white/5 text-white/30 hover:bg-white/10'
                        }`}
                        title={user.isVip ? "取消 VIP 身份" : "升級為 VIP"}
                      >
                        <Award size={14} className={user.isVip ? "fill-[#FFC107]" : ""} />
                      </button>

                      {/* Edit Profile */}
                      <button
                        onClick={() => startEditUser(user)}
                        className="p-1.5 rounded-lg bg-white/5 text-white/60 hover:bg-white/10 hover:text-white transition-colors"
                        title="編輯基本資料"
                      >
                        <Edit2 size={14} />
                      </button>

                      {/* Block/Unblock */}
                      <button
                        onClick={() => handleToggleBlock(user)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          user.isBlocked 
                            ? 'bg-red-500 text-white hover:bg-red-600' 
                            : 'bg-white/5 text-white/30 hover:bg-red-500/20 hover:text-red-400'
                        }`}
                        title={user.isBlocked ? "解鎖帳號" : "停權封鎖此用戶"}
                      >
                        <Ban size={14} />
                      </button>

                      {/* Delete */}
                      {!isCurrentUser && (
                        <button
                          onClick={() => handleDeleteUser(user)}
                          className="p-1.5 rounded-lg bg-white/5 text-white/30 hover:bg-red-500/20 hover:text-red-500 transition-colors"
                          title="徹底刪除此用戶"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* MODAL 1: ADD / CREATE USER */}
      <AnimatePresence>
        {isCreatingUser && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#121212] border border-white/10 w-full max-w-sm rounded-3xl p-6 text-white shadow-2xl relative"
            >
              <button 
                onClick={() => setIsCreatingUser(false)}
                className="absolute right-4 top-4 text-white/50 hover:text-white"
              >
                <X size={20} />
              </button>

              <h3 className="text-lg font-black text-[#FFC107] mb-4 flex items-center gap-1.5">
                <Plus size={20} /> 建立新用戶帳號
              </h3>

              <form onSubmit={handleCreateUser} className="flex flex-col gap-3.5">
                <div>
                  <label className="block text-[10px] text-white/40 font-bold uppercase mb-1">使用者帳號 (Username) *</label>
                  <input
                    type="text"
                    required
                    placeholder="例如: jerry123"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value.trim())}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs focus:outline-none focus:border-[#FFC107]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-white/40 font-bold uppercase mb-1">個人資料顯示暱稱 *</label>
                  <input
                    type="text"
                    required
                    placeholder="例如: 小傑"
                    value={newProfileName}
                    onChange={(e) => setNewProfileName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs focus:outline-none focus:border-[#FFC107]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-white/40 font-bold uppercase mb-1">身高 (cm)</label>
                    <input
                      type="number"
                      placeholder="175"
                      value={newHeight}
                      onChange={(e) => setNewHeight(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-center focus:outline-none focus:border-[#FFC107]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-white/40 font-bold uppercase mb-1">體重 (kg)</label>
                    <input
                      type="number"
                      placeholder="65"
                      value={newWeight}
                      onChange={(e) => setNewWeight(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-center focus:outline-none focus:border-[#FFC107]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-white/40 font-bold uppercase mb-1">初始錢包餘額 ($)</label>
                  <input
                    type="number"
                    placeholder="1000"
                    value={newWalletBalance}
                    onChange={(e) => setNewWalletBalance(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs focus:outline-none focus:border-[#FFC107]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-white/40 font-bold uppercase mb-1">自我介紹</label>
                  <textarea
                    placeholder="介紹一下此帳號..."
                    value={newBio}
                    onChange={(e) => setNewBio(e.target.value)}
                    rows={2}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs focus:outline-none focus:border-[#FFC107] resize-none"
                  />
                </div>

                <div className="flex items-center justify-between bg-white/[0.02] p-3 rounded-xl border border-white/5">
                  <span className="text-xs font-bold">直接啟用 VIP 尊榮特權</span>
                  <input
                    type="checkbox"
                    checked={newIsVip}
                    onChange={(e) => setNewIsVip(e.target.checked)}
                    className="w-4 h-4 accent-[#FFC107]"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-[#FFC107] hover:bg-[#ffa000] text-black w-full py-3 rounded-xl font-extrabold text-xs transition-colors mt-2"
                >
                  確認建立用戶
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: EDIT USER WALLET BALANCE (REFUND) */}
      <AnimatePresence>
        {fundingUser && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#121212] border border-white/10 w-full max-w-xs rounded-2xl p-5 text-white shadow-2xl relative"
            >
              <button 
                onClick={() => setFundingUser(null)}
                className="absolute right-4 top-4 text-white/50 hover:text-white"
              >
                <X size={18} />
              </button>

              <h3 className="text-sm font-extrabold text-[#FFC107] mb-3 flex items-center gap-1.5">
                <Coins size={16} /> 修改用戶錢包餘額
              </h3>
              <p className="text-xs text-white/50 mb-4 leading-relaxed">
                正在為真實/模擬用戶 <span className="text-white font-bold">@{fundingUser.username}</span> 調整或退款錢包餘額。
              </p>

              <form onSubmit={handleSaveFunds} className="flex flex-col gap-3">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-xs font-bold">$</span>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="請輸入餘額數字"
                    value={fundAmount}
                    onChange={(e) => setFundAmount(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 pl-7 text-sm font-bold font-mono focus:outline-none focus:border-[#FFC107]"
                    required
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const cur = parseFloat(fundAmount) || 0;
                      setFundAmount(String(cur + 500));
                    }}
                    className="flex-1 bg-white/5 hover:bg-white/10 py-1.5 rounded text-[10px] font-bold"
                  >
                    +$500
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const cur = parseFloat(fundAmount) || 0;
                      setFundAmount(String(cur + 1000));
                    }}
                    className="flex-1 bg-white/5 hover:bg-white/10 py-1.5 rounded text-[10px] font-bold"
                  >
                    +$1000
                  </button>
                  <button
                    type="button"
                    onClick={() => setFundAmount('0')}
                    className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-1.5 rounded text-[10px] font-bold"
                  >
                    歸零
                  </button>
                </div>

                <button
                  type="submit"
                  className="bg-[#FFC107] hover:bg-[#ffa000] text-black w-full py-2.5 rounded-xl font-extrabold text-xs mt-2 transition-colors"
                >
                  確認修改餘額
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 3: EDIT USER PROFILE */}
      <AnimatePresence>
        {editingUser && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#121212] border border-white/10 w-full max-w-sm rounded-2xl p-5 text-white shadow-2xl relative"
            >
              <button 
                onClick={() => setEditingUser(null)}
                className="absolute right-4 top-4 text-white/50 hover:text-white"
              >
                <X size={18} />
              </button>

              <h3 className="text-sm font-extrabold text-[#FFC107] mb-3 flex items-center gap-1.5">
                <Edit2 size={16} /> 編輯基本資料
              </h3>
              <p className="text-xs text-white/50 mb-4 leading-relaxed">
                編輯用戶 <span className="text-white font-bold">@{editingUser.username}</span> 的公開顯示資料。
              </p>

              <form onSubmit={handleSaveProfileEdit} className="flex flex-col gap-3.5">
                <div>
                  <label className="block text-[10px] text-white/40 font-bold uppercase mb-1">暱稱</label>
                  <input
                    type="text"
                    value={editProfileName}
                    onChange={(e) => setEditProfileName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs focus:outline-none focus:border-[#FFC107]"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-white/40 font-bold uppercase mb-1">身高 (cm)</label>
                    <input
                      type="number"
                      value={editHeight}
                      onChange={(e) => setEditHeight(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-center focus:outline-none focus:border-[#FFC107]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-white/40 font-bold uppercase mb-1">體重 (kg)</label>
                    <input
                      type="number"
                      value={editWeight}
                      onChange={(e) => setEditWeight(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-center focus:outline-none focus:border-[#FFC107]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-white/40 font-bold uppercase mb-1">自我介紹</label>
                  <textarea
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    rows={3}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs focus:outline-none focus:border-[#FFC107] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-[#FFC107] hover:bg-[#ffa000] text-black w-full py-2.5 rounded-xl font-extrabold text-xs transition-colors mt-2"
                >
                  儲存修改
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* MODAL 4: USER DETAILS (Histories & Coordinates) */}
      <AnimatePresence>
        {viewingUser && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#121212] border border-white/10 w-full max-w-md max-h-[85vh] rounded-3xl p-6 text-white shadow-2xl relative flex flex-col"
            >
              <button 
                onClick={() => setViewingUser(null)}
                className="absolute right-4 top-4 text-white/50 hover:text-white z-10"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-4 mb-6">
                <img 
                  src={viewingUser.profiles?.[0]?.avatar || 'https://i.pravatar.cc/150'} 
                  alt="" 
                  className="w-16 h-16 rounded-2xl border-2 border-white/10 object-cover"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    {viewingUser.profiles?.[0]?.name}
                    {viewingUser.isVip && <Award size={18} className="text-[#FFC107] fill-[#FFC107]" />}
                  </h3>
                  <p className="text-sm text-white/40 font-mono">@{viewingUser.username}</p>
                </div>
              </div>

              <div className="flex flex-col gap-6 overflow-y-auto pr-2 scrollbar-hide">
                {/* Real Coordinates Section */}
                <section>
                  <h4 className="text-[10px] text-white/40 font-black uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Navigation size={12} className="text-blue-400" /> 最後真實座標位置
                  </h4>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-mono text-white/80">緯度: {viewingUser.realLocation?.lat.toFixed(6) || viewingUser.location.lat.toFixed(6)}</div>
                      <div className="text-xs font-mono text-white/80">經度: {viewingUser.realLocation?.lng.toFixed(6) || viewingUser.location.lng.toFixed(6)}</div>
                    </div>
                    <a 
                      href={`https://www.google.com/maps?q=${viewingUser.realLocation?.lat || viewingUser.location.lat},${viewingUser.realLocation?.lng || viewingUser.location.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-blue-500/20 text-blue-400 p-2.5 rounded-xl hover:bg-blue-500 hover:text-white transition-all border border-blue-500/20"
                    >
                      <MapPinIcon size={16} />
                    </a>
                  </div>
                </section>

                {/* Recharge History */}
                <section>
                  <h4 className="text-[10px] text-white/40 font-black uppercase tracking-widest mb-3 flex items-center gap-2">
                    <CreditCard size={12} className="text-emerald-400" /> 儲值歷史紀錄
                  </h4>
                  <div className="flex flex-col gap-2">
                    {!viewingUser.rechargeHistory || viewingUser.rechargeHistory.length === 0 ? (
                      <div className="text-[10px] text-white/20 italic p-4 bg-white/[0.02] rounded-2xl border border-dashed border-white/10 text-center">
                        暫無儲值紀錄
                      </div>
                    ) : (
                      viewingUser.rechargeHistory.map(record => (
                        <div key={record.id} className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center justify-between">
                          <div>
                            <div className="text-xs font-bold text-white">{record.description}</div>
                            <div className="text-[10px] text-white/30 font-medium">
                              {new Date(record.timestamp).toLocaleString('zh-TW')}
                            </div>
                          </div>
                          <div className="text-xs font-black text-emerald-400">+${record.amount}</div>
                        </div>
                      ))
                    )}
                  </div>
                </section>

                {/* Consumption History */}
                <section>
                  <h4 className="text-[10px] text-white/40 font-black uppercase tracking-widest mb-3 flex items-center gap-2">
                    <ShoppingBag size={12} className="text-red-400" /> 消費歷史紀錄
                  </h4>
                  <div className="flex flex-col gap-2">
                    {!viewingUser.consumptionHistory || viewingUser.consumptionHistory.length === 0 ? (
                      <div className="text-[10px] text-white/20 italic p-4 bg-white/[0.02] rounded-2xl border border-dashed border-white/10 text-center">
                        暫無消費紀錄
                      </div>
                    ) : (
                      viewingUser.consumptionHistory.map(record => (
                        <div key={record.id} className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center justify-between">
                          <div>
                            <div className="text-xs font-bold text-white">{record.description}</div>
                            <div className="text-[10px] text-white/30 font-medium">
                              {new Date(record.timestamp).toLocaleString('zh-TW')}
                            </div>
                          </div>
                          <div className="text-xs font-black text-red-400">-${record.amount}</div>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex gap-3">
                <button
                  onClick={() => {
                    setViewingUser(null);
                    setFundingUser(viewingUser);
                    setFundAmount(String(viewingUser.walletBalance));
                  }}
                  className="flex-1 bg-emerald-500/10 text-emerald-400 py-3 rounded-2xl text-xs font-black hover:bg-emerald-500 hover:text-white transition-all border border-emerald-500/20"
                >
                  去加值餘額
                </button>
                <button
                  onClick={() => setViewingUser(null)}
                  className="flex-1 bg-white/5 text-white/60 py-3 rounded-2xl text-xs font-black hover:bg-white/10 transition-all"
                >
                  關閉詳情
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
