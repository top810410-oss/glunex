import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, CreditCard, Gift, History, Crown, Star, Check, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';

export default function WalletPage() {
  const currentUser = useStore(state => state.currentUser);
  const purchaseVip = useStore(state => state.purchaseVip);
  const navigate = useNavigate();
  const [showVipModal, setShowVipModal] = useState(false);
  const [purchaseStatus, setPurchaseStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const vipPackages = [
    { id: '1month', name: '1個月 VIP', price: 299, days: 30, originalPrice: 399 },
    { id: '3months', name: '3個月 VIP', price: 799, days: 90, originalPrice: 1197, isBestValue: true },
    { id: '1year', name: '1年 VIP', price: 2490, days: 365, originalPrice: 4788 },
  ];

  const handlePurchaseVip = (pkg: typeof vipPackages[0]) => {
    if (currentUser.walletBalance < pkg.price) {
      setPurchaseStatus('error');
      setTimeout(() => setPurchaseStatus('idle'), 3000);
      return;
    }

    purchaseVip(pkg.price, pkg.days);
    setPurchaseStatus('success');
    setTimeout(() => {
      setPurchaseStatus('idle');
      setShowVipModal(false);
    }, 2000);
  };

  // Combine and sort histories
  const allHistory = [
    ...(currentUser.rechargeHistory || []),
    ...(currentUser.consumptionHistory || [])
  ].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="flex flex-col h-full bg-[#050505] overflow-y-auto">
      <div className="p-4 bg-[#121212]/80 backdrop-blur-md sticky top-0 z-10 border-b border-white/10 flex items-center shrink-0">
        <button onClick={() => navigate(-1)} className="mr-4 text-white hover:text-[#FFC107]">
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-xl font-bold text-white tracking-wide">我的錢包</h2>
      </div>

      <div className="p-4 flex flex-col gap-6 pb-[100px]">
        {/* Balance Card */}
        <div className="bg-gradient-to-br from-[#FFC107] to-[#FF9800] p-6 rounded-2xl shadow-[0_8px_30px_rgba(255,193,7,0.3)] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="text-black/80 font-bold mb-1 relative z-10">當前餘額 (TWD)</div>
          <div className="text-5xl font-black text-black relative z-10">${currentUser.walletBalance.toLocaleString()}</div>
          {currentUser.isVip && (
            <div className="mt-4 inline-flex items-center gap-1.5 bg-black/10 px-3 py-1 rounded-full text-black font-black text-[10px] uppercase tracking-wider">
              <Crown size={12} className="fill-black" /> VIP PRO 會員
            </div>
          )}
        </div>

        {/* VIP Subscription Section */}
        <div className="bg-[#121212] border border-[#FFC107]/20 rounded-2xl p-5 relative overflow-hidden group">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#FFC107]/5 rounded-full blur-3xl group-hover:bg-[#FFC107]/10 transition-all" />
          
          <div className="flex items-center justify-between mb-4 relative z-10">
            <div>
              <h3 className="text-[#FFC107] font-black text-lg flex items-center gap-2">
                <Crown size={20} className="fill-[#FFC107]" /> 升級 VIP 會員
              </h3>
              <p className="text-white/40 text-[11px] mt-1 font-medium">解鎖更多特權與功能</p>
            </div>
            <button 
              onClick={() => setShowVipModal(true)}
              className="bg-[#FFC107] text-black text-xs font-black px-4 py-2 rounded-xl hover:scale-105 transition-transform shadow-lg shadow-[#FFC107]/20"
            >
              即刻升級
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 relative z-10">
            <div className="bg-white/5 p-2 rounded-xl border border-white/5 flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#FFC107]/20 flex items-center justify-center">
                <Check size={12} className="text-[#FFC107]" />
              </div>
              <span className="text-[10px] text-white/70 font-medium">查看隱藏用戶</span>
            </div>
            <div className="bg-white/5 p-2 rounded-xl border border-white/5 flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#FFC107]/20 flex items-center justify-center">
                <Check size={12} className="text-[#FFC107]" />
              </div>
              <span className="text-[10px] text-white/70 font-medium">專屬黃金邊框</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-4">
          <div 
            onClick={() => navigate('/mycard')}
            className="bg-[#1a1a1a] p-4 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-[#222] transition-colors border border-white/5"
          >
            <div className="w-12 h-12 bg-[#FFC107]/20 rounded-full flex items-center justify-center text-[#FFC107]">
              <CreditCard size={24} />
            </div>
            <span className="text-white font-bold text-sm">儲值 (MyCard)</span>
          </div>
          <div 
            onClick={() => navigate('/shop')}
            className="bg-[#1a1a1a] p-4 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-[#222] transition-colors border border-white/5"
          >
            <div className="w-12 h-12 bg-[#6200ea]/20 rounded-full flex items-center justify-center text-[#d500f9]">
              <Gift size={24} />
            </div>
            <span className="text-white font-bold text-sm">前往商城</span>
          </div>
        </div>

        {/* History */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-white text-lg">近期紀錄</h3>
            <div className="text-[#888888] text-xs flex items-center gap-1 cursor-pointer hover:text-white">
              <History size={14} /> 查看全部
            </div>
          </div>

          <div className="bg-[#121212] rounded-2xl p-4 flex flex-col gap-4 border border-white/5">
            {allHistory.length === 0 ? (
              <div className="text-center text-[#888888] py-8 text-sm italic">
                目前沒有交易紀錄
              </div>
            ) : (
              allHistory.map(record => (
                <div key={record.id} className="flex items-center justify-between border-b border-white/5 pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      record.type === 'recharge' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                    }`}>
                      {record.type === 'recharge' ? <CreditCard size={18} /> : <Gift size={18} />}
                    </div>
                    <div>
                      <div className="text-white font-bold text-sm">{record.description}</div>
                      <div className="text-[10px] text-[#888888] mt-0.5">
                        {new Date(record.timestamp).toLocaleString('zh-TW', {
                          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}
                      </div>
                    </div>
                  </div>
                  <div className={`font-black text-sm ${
                    record.type === 'recharge' ? 'text-emerald-400' : 'text-red-400'
                  }`}>
                    {record.type === 'recharge' ? '+' : '-'}${record.amount.toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* VIP Packages Modal */}
      <AnimatePresence>
        {showVipModal && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-[#121212] border border-[#FFC107]/30 w-full max-w-md rounded-[32px] p-6 shadow-2xl relative overflow-hidden"
            >
              <button 
                onClick={() => {
                  setShowVipModal(false);
                  setPurchaseStatus('idle');
                }}
                className="absolute right-6 top-6 text-white/40 hover:text-white transition-colors"
              >
                <ChevronLeft size={24} className="rotate-90" />
              </button>

              <div className="text-center mb-8 pt-4">
                <div className="inline-block p-3 bg-[#FFC107]/10 rounded-3xl mb-4">
                  <Crown size={40} className="text-[#FFC107] fill-[#FFC107]" />
                </div>
                <h3 className="text-2xl font-black text-white">升級 VIP</h3>
                <p className="text-white/40 text-sm mt-1">選擇最適合您的方案</p>
              </div>

              <div className="flex flex-col gap-4 mb-8">
                {vipPackages.map(pkg => (
                  <div 
                    key={pkg.id}
                    onClick={() => handlePurchaseVip(pkg)}
                    className={`relative p-4 rounded-2xl border cursor-pointer transition-all ${
                      pkg.isBestValue 
                        ? 'bg-[#FFC107]/5 border-[#FFC107] scale-105' 
                        : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.05] hover:border-white/20'
                    }`}
                  >
                    {pkg.isBestValue && (
                      <div className="absolute -top-3 right-4 bg-[#FFC107] text-black text-[10px] font-black px-2 py-1 rounded-full shadow-lg">
                        最佳推薦
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-white font-black text-lg">{pkg.name}</div>
                        <div className="flex items-center gap-2">
                          <span className="text-white/30 text-xs line-through">${pkg.originalPrice}</span>
                          <span className="text-[#FFC107] text-xs font-bold">現省 ${pkg.originalPrice - pkg.price}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-black text-white">${pkg.price}</div>
                        <div className="text-[10px] text-white/40 font-medium">一次性支付</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Status Message */}
              <AnimatePresence>
                {purchaseStatus !== 'idle' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl mb-4 ${
                      purchaseStatus === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {purchaseStatus === 'success' ? (
                      <>
                        <Check size={16} />
                        <span className="text-sm font-bold">購買成功！VIP 已啟動</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle size={16} />
                        <span className="text-sm font-bold">餘額不足，請先儲值</span>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="bg-white/5 p-4 rounded-2xl mb-2">
                <div className="flex items-center gap-2 text-white/60 text-[10px] mb-2 font-bold uppercase tracking-wider">
                  <Star size={10} className="text-[#FFC107]" /> 會員特權
                </div>
                <ul className="grid grid-cols-2 gap-y-2 gap-x-4">
                  {['查看隱藏用戶', '專屬黃金邊框', '無限訊息傳送', '虛擬定位功能', '優先排序顯示', '去廣告體驗'].map(feature => (
                    <li key={feature} className="flex items-center gap-2 text-xs text-white/40 font-medium">
                      <div className="w-1 h-1 rounded-full bg-[#FFC107]" /> {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

