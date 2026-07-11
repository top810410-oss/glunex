import React, { useState, useEffect } from "react";
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'motion/react';
import { User, Lock, Mail, Phone, ShieldCheck, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

export default function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  
  // Verification states
  const [emailCode, setEmailCode] = useState('');
  const [phoneCode, setPhoneCode] = useState('');
  const [sentEmailCode, setSentEmailCode] = useState<string | null>(null);
  const [sentPhoneCode, setSentPhoneCode] = useState<string | null>(null);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  
  // Countdowns
  const [emailCountdown, setEmailCountdown] = useState(0);
  const [phoneCountdown, setPhoneCountdown] = useState(0);
  
  // Notification Toast for simulated SMS/Email
  const [toast, setToast] = useState<{ message: string; type: 'sms' | 'email' } | null>(null);

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  const register = useStore(state => state.register);
  const navigate = useNavigate();

  // Email Countdown Timer
  useEffect(() => {
    if (emailCountdown > 0) {
      const timer = setTimeout(() => setEmailCountdown(emailCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [emailCountdown]);

  // Phone Countdown Timer
  useEffect(() => {
    if (phoneCountdown > 0) {
      const timer = setTimeout(() => setPhoneCountdown(phoneCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [phoneCountdown]);

  const handleSendEmailCode = () => {
    if (!email || !email.includes('@')) {
      setError('請輸入正確的電子郵件格式');
      return;
    }
    setError('');
    
    // Generate 6-digit random code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setSentEmailCode(code);
    setEmailCountdown(60);
    
    // Show Simulated Notification
    setToast({
      message: `【G-GRINDR】您的電子郵件驗證碼為：${code} (有效時間為 5 分鐘)`,
      type: 'email'
    });
  };

  const handleSendPhoneCode = () => {
    if (!phone || phone.length < 9) {
      setError('請輸入正確的手機號碼格式');
      return;
    }
    setError('');

    // Generate 6-digit random code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setSentPhoneCode(code);
    setPhoneCountdown(60);

    // Show Simulated Notification
    setToast({
      message: `【G-GRINDR】您的簡訊驗證碼為：${code} (請於本頁輸入驗證)`,
      type: 'sms'
    });
  };

  const handleVerifyEmail = () => {
    if (emailCode === sentEmailCode && sentEmailCode !== null) {
      setIsEmailVerified(true);
      setError('');
      setSuccessMsg('電子郵件驗證成功！');
      setTimeout(() => setSuccessMsg(''), 3000);
    } else {
      setError('電子郵件驗證碼錯誤');
    }
  };

  const handleVerifyPhone = () => {
    if (phoneCode === sentPhoneCode && sentPhoneCode !== null) {
      setIsPhoneVerified(true);
      setError('');
      setSuccessMsg('手機簡訊驗證成功！');
      setTimeout(() => setSuccessMsg(''), 3000);
    } else {
      setError('手機驗證碼錯誤');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password || !confirmPassword || !email || !phone) {
      setError('請填寫所有欄位');
      return;
    }
    if (password !== confirmPassword) {
      setError('密碼不一致');
      return;
    }
    if (!isEmailVerified) {
      setError('請先完成電子郵件驗證');
      return;
    }
    if (!isPhoneVerified) {
      setError('請先完成手機號碼驗證');
      return;
    }
    
    const success = register(username, password);
    if (success) {
      navigate('/');
    } else {
      setError('註冊失敗，請重試');
    }
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-4 bg-[radial-gradient(circle_at_top_right,#1a1500_0%,#050505_100%)] overflow-y-auto">
      
      {/* Toast Notifications */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-20 left-4 right-4 z-[100] bg-[#121212]/95 border-2 border-[#FFC107] text-white p-4 rounded-2xl shadow-[0_8px_32px_rgba(255,193,7,0.3)] backdrop-blur-md max-w-sm mx-auto"
          >
            <div className="flex items-start gap-3">
              <div className="bg-[#FFC107]/20 p-2 rounded-xl text-[#FFC107] shrink-0">
                {toast.type === 'email' ? <Mail size={18} /> : <Phone size={18} />}
              </div>
              <div className="flex-1">
                <div className="font-bold text-xs text-[#FFC107] mb-0.5">
                  {toast.type === 'email' ? '📬 系統發送：模擬電子郵件' : '💬 系統發送：模擬手機簡訊'}
                </div>
                <p className="text-sm font-mono tracking-wide selection:bg-[#FFC107]/30 select-all">{toast.message}</p>
                <div className="text-[10px] text-white/50 mt-1">（提示：測試中可直接點選或拖曳複製此代碼）</div>
              </div>
              <button 
                onClick={() => setToast(null)} 
                className="text-white/40 hover:text-white text-xs font-bold bg-white/5 px-2 py-1 rounded"
              >
                關閉
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-sm backdrop-blur-xl bg-black/40 p-6 rounded-3xl border border-white/5 shadow-[0_0_40px_rgba(255,193,7,0.1)] my-6"
      >
        <div className="text-center mb-6">
          <h1 className="text-3xl font-black text-[#FFC107] tracking-tighter mb-1 drop-shadow-[0_0_15px_rgba(255,193,7,0.5)]">G-GRINDR</h1>
          <p className="text-[#888888] text-xs font-medium tracking-widest">建立您的專屬帳號</p>
        </div>
        
        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          
          {/* Username */}
          <div className="relative group">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-[#FFC107] transition-colors">
              <User size={18} />
            </span>
            <input 
              type="text"
              placeholder="設定帳號"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pl-12 text-white text-sm focus:outline-none focus:border-[#FFC107] transition-all focus:bg-white/10"
              required
            />
          </div>

          {/* Email and Code Verification */}
          <div className="flex flex-col gap-2 bg-white/[0.02] p-3 rounded-2xl border border-white/5">
            <div className="relative group">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
                <Mail size={16} />
              </span>
              <input 
                type="email"
                placeholder="電子郵件 (Email)"
                value={email}
                disabled={isEmailVerified}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 pl-10 text-white text-xs focus:outline-none focus:border-[#FFC107] disabled:opacity-50"
                required
              />
              {!isEmailVerified && (
                <button
                  type="button"
                  onClick={handleSendEmailCode}
                  disabled={emailCountdown > 0}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#FFC107] hover:bg-[#ffa000] text-black text-[10px] font-bold px-3 py-1.5 rounded-lg disabled:bg-white/10 disabled:text-white/40 transition-colors"
                >
                  {emailCountdown > 0 ? `${emailCountdown}s` : '發送碼'}
                </button>
              )}
              {isEmailVerified && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4CAF50] text-xs flex items-center gap-1 font-bold">
                  <CheckCircle2 size={14} /> 已驗證
                </span>
              )}
            </div>

            {sentEmailCode && !isEmailVerified && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }}
                className="flex flex-col gap-1.5 w-full mt-1"
              >
                <div className="flex gap-2">
                  <input 
                    type="text"
                    placeholder="輸入信箱驗證碼"
                    value={emailCode}
                    onChange={(e) => setEmailCode(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl p-2.5 text-center text-white text-xs font-mono tracking-widest focus:outline-none focus:border-[#FFC107]"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyEmail}
                    className="bg-[#4CAF50] hover:bg-[#43a047] text-white text-xs font-bold px-4 rounded-xl transition-colors shrink-0"
                  >
                    認證
                  </button>
                </div>
                <div className="flex items-center justify-between px-1 text-[10px] text-[#FFC107]">
                  <span>信箱驗證碼已發送</span>
                  <button
                    type="button"
                    onClick={() => setEmailCode(sentEmailCode || '')}
                    className="underline hover:text-white font-mono"
                  >
                    [ 自動填入：{sentEmailCode} ]
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Phone and Code Verification */}
          <div className="flex flex-col gap-2 bg-white/[0.02] p-3 rounded-2xl border border-white/5">
            <div className="relative group">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
                <Phone size={16} />
              </span>
              <input 
                type="tel"
                placeholder="手機號碼 (Mobile Phone)"
                value={phone}
                disabled={isPhoneVerified}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 pl-10 text-white text-xs focus:outline-none focus:border-[#FFC107] disabled:opacity-50"
                required
              />
              {!isPhoneVerified && (
                <button
                  type="button"
                  onClick={handleSendPhoneCode}
                  disabled={phoneCountdown > 0}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#FFC107] hover:bg-[#ffa000] text-black text-[10px] font-bold px-3 py-1.5 rounded-lg disabled:bg-white/10 disabled:text-white/40 transition-colors"
                >
                  {phoneCountdown > 0 ? `${phoneCountdown}s` : '發送碼'}
                </button>
              )}
              {isPhoneVerified && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4CAF50] text-xs flex items-center gap-1 font-bold">
                  <CheckCircle2 size={14} /> 已驗證
                </span>
              )}
            </div>

            {sentPhoneCode && !isPhoneVerified && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }}
                className="flex flex-col gap-1.5 w-full mt-1"
              >
                <div className="flex gap-2">
                  <input 
                    type="text"
                    placeholder="輸入簡訊驗證碼"
                    value={phoneCode}
                    onChange={(e) => setPhoneCode(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl p-2.5 text-center text-white text-xs font-mono tracking-widest focus:outline-none focus:border-[#FFC107]"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyPhone}
                    className="bg-[#4CAF50] hover:bg-[#43a047] text-white text-xs font-bold px-4 rounded-xl transition-colors shrink-0"
                  >
                    認證
                  </button>
                </div>
                <div className="flex items-center justify-between px-1 text-[10px] text-[#FFC107]">
                  <span>簡訊驗證碼已發送</span>
                  <button
                    type="button"
                    onClick={() => setPhoneCode(sentPhoneCode || '')}
                    className="underline hover:text-white font-mono"
                  >
                    [ 自動填入：{sentPhoneCode} ]
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Password */}
          <div className="relative group">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-[#FFC107] transition-colors">
              <Lock size={18} />
            </span>
            <input 
              type="password"
              placeholder="設定密碼"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pl-12 text-white text-sm focus:outline-none focus:border-[#FFC107] transition-all focus:bg-white/10"
              required
            />
          </div>

          {/* Confirm Password */}
          <div className="relative group">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-[#FFC107] transition-colors">
              <Lock size={18} />
            </span>
            <input 
              type="password"
              placeholder="確認密碼"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pl-12 text-white text-sm focus:outline-none focus:border-[#FFC107] transition-all focus:bg-white/10"
              required
            />
          </div>
          
          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-[#FF4444] text-xs text-center font-bold flex items-center gap-1 justify-center bg-red-500/10 p-2.5 rounded-xl border border-red-500/20"
            >
              <AlertCircle size={14} />
              {error}
            </motion.div>
          )}

          {successMsg && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-[#4CAF50] text-xs text-center font-bold flex items-center gap-1 justify-center bg-[#4CAF50]/10 p-2.5 rounded-xl border border-[#4CAF50]/20"
            >
              <CheckCircle2 size={14} />
              {successMsg}
            </motion.div>
          )}
          
          <motion.button 
            whileHover={{ scale: (isEmailVerified && isPhoneVerified) ? 1.02 : 1 }}
            whileTap={{ scale: (isEmailVerified && isPhoneVerified) ? 0.98 : 1 }}
            type="submit"
            disabled={!isEmailVerified || !isPhoneVerified}
            className="w-full bg-gradient-to-r from-[#FFD54F] to-[#FFC107] text-black font-extrabold text-base rounded-2xl p-4 mt-2 shadow-[0_4px_20px_rgba(255,193,7,0.3)] transition-all disabled:from-white/10 disabled:to-white/10 disabled:text-white/40 disabled:cursor-not-allowed disabled:shadow-none"
          >
            {(!isEmailVerified || !isPhoneVerified) ? '請先完成信箱與手機認證' : '註冊帳號'}
          </motion.button>
        </form>

        <div className="mt-6 flex flex-col gap-4">
          <div className="h-px bg-white/10 w-full rounded-full"></div>
          <Link to="/login" className="block text-center text-xs text-[#888888] hover:text-white transition-colors font-medium">
            已經有帳號？ <span className="text-[#FFC107] font-bold">前往登入</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
