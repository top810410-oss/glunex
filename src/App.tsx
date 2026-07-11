import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Home, MessageCircle, User as UserIcon, Wallet, Star, ShieldAlert, Camera, Eye, Users, ShoppingCart } from 'lucide-react';
import { cn } from './lib/utils';
import { useStore } from './store/useStore';
import { motion, AnimatePresence } from 'motion/react';

// Pages
import Nearby from './pages/Nearby';
import Messages from './pages/Messages';
import ChatRoom from './pages/ChatRoom';
import Profile from './pages/Profile';
import WalletPage from './pages/Wallet';
import Shop from './pages/Shop';
import Favorites from './pages/Favorites';
import Friends from './pages/Friends';
import Admin from './pages/Admin';
import ShopAdmin from './pages/ShopAdmin';
import ViewsPage from './pages/ViewsPage';
import OtherProfile from './pages/OtherProfile';
import MyCard from './pages/MyCard';
import Login from './pages/Login';
import Register from './pages/Register';

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const views = useStore(state => state.views);
  const chats = useStore(state => state.chats);
  const isAuthenticated = useStore(state => state.isAuthenticated);
  
  if (!isAuthenticated) return null;

  const unreadViews = views.filter(v => !v.isRead).length;
  // Compute unread messages logic
  let unreadMessages = chats.reduce((acc, chat) => acc + chat.messages.filter(m => !m.isRead && m.senderId !== 'me').length, 0);
  const totalUnread = unreadMessages + unreadViews;

  if (['/chat', '/admin', '/shop-admin', '/login', '/register'].some(path => location.pathname.startsWith(path))) {
    return null;
  }

  return (
    <nav className="h-[70px] bg-[#121212] border-t border-white/10 flex justify-around items-center absolute bottom-0 w-full z-50">
      <div onClick={() => navigate('/')} className={`flex flex-col items-center gap-1 cursor-pointer ${location.pathname === '/' ? 'text-[#FFC107]' : 'text-white/60'}`}>
        <Home size={24} />
        <span className="text-[10px]">Explore</span>
      </div>
      <div onClick={() => navigate('/messages')} className={`flex flex-col items-center gap-1 cursor-pointer relative ${['/messages', '/views'].includes(location.pathname) ? 'text-[#FFC107]' : 'text-white/60'}`}>
        <MessageCircle size={24} />
        {totalUnread > 0 && <div className="absolute -top-1 -right-2 bg-[#FF4444] text-white text-[10px] px-1 rounded-full font-bold">{totalUnread}</div>}
        <span className="text-[10px]">Messages</span>
      </div>
      <div onClick={() => navigate('/friends')} className={`flex flex-col items-center gap-1 cursor-pointer relative ${location.pathname === '/friends' ? 'text-[#FFC107]' : 'text-white/60'}`}>
        <Users size={24} />
        <span className="text-[10px]">Friends</span>
      </div>
      <div onClick={() => navigate('/profile')} className={`flex flex-col items-center gap-1 cursor-pointer ${location.pathname === '/profile' ? 'text-[#FFC107]' : 'text-white/60'}`}>
        <UserIcon size={24} />
        <span className="text-[10px]">Profile</span>
      </div>
    </nav>
  );
};

const CartFAB = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const cart = useStore(state => state.cart);
  const isAuthenticated = useStore(state => state.isAuthenticated);

  if (!isAuthenticated) return null;
  if (['/chat', '/admin', '/shop-admin', '/login', '/register', '/shop'].some(path => location.pathname.startsWith(path))) {
    return null;
  }

  const totalItems = cart.reduce((sum, c) => sum + c.quantity, 0);

  return (
    <motion.div 
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: 1.05 }}
      drag="y"
      dragConstraints={{ top: -500, bottom: 50 }}
      dragElastic={0.1}
      onClick={() => navigate('/shop')}
      className="absolute left-4 bottom-[90px] w-[56px] h-[56px] rounded-full flex flex-col items-center justify-center cursor-pointer z-[100] transition-all overflow-visible group"
      style={{ touchAction: 'none' }}
    >
      {/* Outer pulsing shadow/ring with Golden Frame */}
      <div className={`absolute inset-0 rounded-full transition-all duration-300 border-2 ${
        totalItems > 0 
          ? 'bg-gradient-to-tr from-[#6200ea] to-[#d500f9] border-[#FFC107] shadow-[0_0_20px_rgba(255,193,7,0.5)] animate-pulse' 
          : 'bg-[#1a1a1a]/90 backdrop-blur-md border-[#FFC107]/40 shadow-[0_4px_12px_rgba(0,0,0,0.5)] group-hover:border-[#FFC107]'
      }`} />

      {/* Content wrapper */}
      <div className="relative z-10 flex flex-col items-center justify-center text-white">
        <ShoppingCart 
          size={22} 
          className={`transition-all duration-300 ${totalItems > 0 ? 'text-white scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]' : 'text-white/60 group-hover:text-[#FFC107]'}`} 
        />
        <span className={`text-[9px] font-black mt-0.5 tracking-tighter transition-colors duration-200 ${
          totalItems > 0 ? 'text-white' : 'text-white/40 group-hover:text-white'
        }`}>
          {totalItems > 0 ? '結帳' : 'G-Store'}
        </span>
      </div>

      {/* Floating active count badge if items exist */}
      <AnimatePresence>
        {totalItems > 0 && (
          <motion.span 
            initial={{ scale: 0, y: -5 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0 }}
            className="absolute -top-1 -right-1 bg-[#FF3B30] text-white text-[10px] font-black h-5 min-w-[20px] px-1.5 flex items-center justify-center rounded-full border-2 border-black shadow-lg z-20"
          >
            {totalItems}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const WalletFAB = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const balance = useStore(state => state.currentUser.walletBalance);
  const isAuthenticated = useStore(state => state.isAuthenticated);

  if (!isAuthenticated) return null;
  if (['/chat', '/admin', '/shop-admin', '/login', '/register', '/wallet'].some(path => location.pathname.startsWith(path))) {
    return null;
  }

  return (
    <motion.div 
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: 1.05 }}
      drag="y"
      dragConstraints={{ top: -500, bottom: 50 }}
      dragElastic={0.1}
      onClick={() => navigate('/wallet')}
      className="absolute right-4 bottom-[90px] w-[56px] h-[56px] rounded-full flex flex-col items-center justify-center cursor-pointer z-[100] text-black transition-all overflow-visible group"
      style={{ touchAction: 'none' }}
    >
      {/* Outer gradient background */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#FFC107] to-[#FF9800] rounded-full shadow-[0_0_15px_rgba(255,193,7,0.4)] border border-white/20" />
      
      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <span className="text-[9px] font-black uppercase tracking-wider text-black/60">錢包</span>
        <span className="text-[13px] font-black leading-tight text-black">${balance}</span>
      </div>
    </motion.div>
  );
};

export default function App() {
  const isAuthenticated = useStore(state => state.isAuthenticated);
  return (
    <div className="h-screen w-full bg-[radial-gradient(circle_at_top_right,#1a1500_0%,#050505_100%)] text-white overflow-hidden flex justify-center items-center">
      <div className="w-full max-w-md h-full relative shadow-2xl flex flex-col bg-black">
        <div className="flex-1 overflow-hidden relative">
          <Routes>
            <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
            <Route path="/register" element={isAuthenticated ? <Navigate to="/" /> : <Register />} />
            
            {/* Protected Routes */}
            <Route path="/" element={isAuthenticated ? <Nearby /> : <Navigate to="/login" />} />
            <Route path="/messages" element={isAuthenticated ? <Messages /> : <Navigate to="/login" />} />
            <Route path="/views" element={isAuthenticated ? <ViewsPage /> : <Navigate to="/login" />} />
            <Route path="/chat/:id" element={isAuthenticated ? <ChatRoom /> : <Navigate to="/login" />} />
            <Route path="/profile" element={isAuthenticated ? <Profile /> : <Navigate to="/login" />} />
            <Route path="/user/:id" element={isAuthenticated ? <OtherProfile /> : <Navigate to="/login" />} />
            <Route path="/wallet" element={isAuthenticated ? <WalletPage /> : <Navigate to="/login" />} />
            <Route path="/mycard" element={isAuthenticated ? <MyCard /> : <Navigate to="/login" />} />
            <Route path="/shop" element={isAuthenticated ? <Shop /> : <Navigate to="/login" />} />
            <Route path="/favorites" element={isAuthenticated ? <Favorites /> : <Navigate to="/login" />} />
            <Route path="/friends" element={isAuthenticated ? <Friends /> : <Navigate to="/login" />} />
            
            <Route path="/admin" element={<Admin />} />
            <Route path="/shop-admin" element={<ShopAdmin />} />
          </Routes>
        </div>
        <CartFAB />
        <WalletFAB />
        <BottomNav />
      </div>
    </div>
  );
}
