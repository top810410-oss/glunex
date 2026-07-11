import React from "react";
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const login = useStore(state => state.login);
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('請輸入帳號和密碼');
      return;
    }
    const success = login(username, password);
    if (success) {
      navigate('/');
    } else {
      setError('登入失敗，請重試');
    }
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,#1a1500_0%,#050505_100%)]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-sm backdrop-blur-xl bg-black/40 p-8 rounded-3xl border border-white/5 shadow-[0_0_40px_rgba(255,193,7,0.1)]"
      >
        <motion.div 
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-center mb-10"
        >
          <h1 className="text-4xl font-black text-[#FFC107] tracking-tighter mb-2 drop-shadow-[0_0_15px_rgba(255,193,7,0.5)]">G-GRINDR</h1>
          <p className="text-[#888888] font-medium tracking-widest">歡迎回來</p>
        </motion.div>
        
        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div className="relative group">
            <input 
              type="text"
              placeholder="帳號"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:border-[#FFC107] transition-all focus:bg-white/10"
            />
          </div>
          <div className="relative group">
            <input 
              type="password"
              placeholder="密碼"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:border-[#FFC107] transition-all focus:bg-white/10"
            />
          </div>
          
          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-[#FF4444] text-sm text-center font-bold"
            >
              {error}
            </motion.div>
          )}
          
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full bg-gradient-to-r from-[#FFD54F] to-[#FFC107] text-black font-extrabold text-lg rounded-2xl p-4 mt-2 shadow-[0_4px_20px_rgba(255,193,7,0.3)] transition-all"
          >
            登入
          </motion.button>
        </form>

        <div className="mt-8 flex flex-col gap-5">
          <Link to="/register" className="text-center text-[#888888] hover:text-white transition-colors font-medium">
            還沒有帳號？ <span className="text-[#FFC107]">立即註冊</span>
          </Link>
          <div className="h-px bg-white/10 w-full rounded-full"></div>
          <Link to="/admin" className="text-center text-[#888888] hover:text-white transition-colors flex items-center justify-center gap-2 text-xs opacity-50 hover:opacity-100">
            <ShieldAlert className="w-3 h-3" /> 管理員登入
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
