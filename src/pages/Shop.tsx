import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Gift, ShoppingCart, Star, X, Plus, Minus, Trash2, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState } from 'react';
import { VipAvatar, VIP_BORDERS } from '../components/VipAvatar';

const MOCK_PRODUCTS = [
  { id: 'vip-1', name: 'VIP PRO 會員 (30天)', price: 990, desc: '解鎖無限制瀏覽、閱後即焚、隱藏時間', type: 'vip', img: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=400&q=80' },
  { id: 'p-1', name: '頂級費洛蒙香水', price: 1280, desc: '增添致命吸引力，持久留香', type: 'product', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80' },
  { id: 'p-2', name: 'G-Store 聯名內褲', price: 580, desc: '舒適透氣，展現完美曲線', type: 'product', img: 'https://images.unsplash.com/photo-1582142407894-ec85a1260a46?w=400&q=80' },
];

export default function Shop() {
  const currentUser = useStore(state => state.currentUser);
  const addBalance = useStore(state => state.addBalance);
  const buyVip = useStore(state => state.buyVip);
  const cart = useStore(state => state.cart);
  const addToCart = useStore(state => state.addToCart);
  const removeFromCart = useStore(state => state.removeFromCart);
  const checkoutCart = useStore(state => state.checkoutCart);
  const navigate = useNavigate();

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isBorderModalOpen, setIsBorderModalOpen] = useState(false);
  const [selectedBorderId, setSelectedBorderId] = useState('neon');

  const activeProfile = currentUser.profiles.find(p => p.id === currentUser.activeProfileId) || currentUser.profiles[0];

  const handlePurchaseVip = () => {
    const product = MOCK_PRODUCTS[0];
    if (currentUser.walletBalance < product.price) {
      if (window.confirm(`餘額不足（目前：$${currentUser.walletBalance}），是否前往儲值？`)) {
        navigate('/wallet');
      }
      return;
    }
    // Open the gorgeous border selector modal
    setSelectedBorderId('neon');
    setIsBorderModalOpen(true);
  };

  const handleConfirmVipPurchase = () => {
    const product = MOCK_PRODUCTS[0];
    if (currentUser.walletBalance < product.price) {
      alert('餘額不足，請先儲值！');
      return;
    }
    addBalance(-product.price);
    buyVip(selectedBorderId);
    setIsBorderModalOpen(false);
    alert(`恭喜升級 VIP PRO！\n已為您套用「${VIP_BORDERS.find(b => b.id === selectedBorderId)?.name}」絢麗動畫邊框！`);
  };

  const handleAddToCart = (product: any, e: any) => {
    e.stopPropagation();
    addToCart(product);
    alert('已加入購物車');
  };

  const handleCheckout = () => {
    const total = cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0);
    if (currentUser.walletBalance < total) {
      if (window.confirm(`餘額不足（目前：$${currentUser.walletBalance}，需要：$${total}），是否前往儲值？`)) {
        navigate('/wallet');
      }
      return;
    }
    if (window.confirm(`確定要花費 $${total} 結帳嗎？`)) {
      if (checkoutCart()) {
        alert('購買成功！我們將盡快為您出貨。');
        setIsCartOpen(false);
      }
    }
  };

  const cartTotal = cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0);

  return (
    <div className="flex flex-col h-full bg-[#050505] overflow-y-auto text-white relative">
      <div className="p-4 bg-gradient-to-r from-[#6200ea] to-[#d500f9] sticky top-0 z-10 flex items-center justify-between shadow-[0_4px_20px_rgba(130,0,255,0.4)]">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="text-white hover:text-[#FFC107] transition-colors">
            <ChevronLeft size={24} />
          </button>
          <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
            <Gift /> G-Store 精品店
          </h2>
        </div>
        <div className="flex gap-3 items-center">
          <div className="bg-black/30 px-3 py-1 rounded-full text-sm font-bold flex items-center gap-2 cursor-pointer" onClick={() => navigate('/wallet')}>
            <span>餘額:</span>
            <span className="text-[#FFC107]">${currentUser.walletBalance}</span>
          </div>
          <button onClick={() => setIsCartOpen(true)} className="relative text-white hover:text-[#FFC107] transition-colors">
            <ShoppingCart size={24} />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full">{cart.reduce((a, b) => a + b.quantity, 0)}</span>
            )}
          </button>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-4 pb-[100px]">
        {/* VIP Already Activated Banner */}
        {currentUser.isVip && (
          <div className="bg-gradient-to-r from-neutral-900 to-[#121212] border border-[#FFC107]/30 rounded-2xl p-5 relative overflow-hidden shadow-[0_8px_30px_rgba(255,193,7,0.05)]">
            <div className="flex items-center gap-4 relative z-10">
              <VipAvatar 
                avatar={activeProfile.avatar} 
                isVip={true} 
                vipBorder={currentUser.vipBorder} 
                sizeClass="w-16 h-16" 
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black bg-[#FFC107] text-black px-2 py-0.5 rounded">VIP PRO 尊榮會員</span>
                </div>
                <h3 className="text-base font-black text-white mt-1">您已啟用尊榮特權</h3>
                <p className="text-[#888888] text-xs mt-0.5">
                  目前套用邊框：
                  <span className="text-[#FFC107] font-extrabold ml-1">
                    {VIP_BORDERS.find(b => b.id === currentUser.vipBorder)?.name || '經典尊榮'}
                  </span>
                  <span className="text-white/40 ml-1 text-[10px]">(已鎖定，無法變更)</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* VIP Banner for Non-Vips */}
        {!currentUser.isVip && (
          <div className="bg-gradient-to-r from-[#FFC107] to-[#FF9800] rounded-2xl p-6 relative overflow-hidden shadow-[0_8px_20px_rgba(255,193,7,0.3)]">
            <div className="absolute -right-4 -top-4 text-black/10">
              <Star size={100} />
            </div>
            <div className="relative z-10">
              <div className="inline-block bg-black text-[#FFC107] px-2 py-0.5 rounded text-[10px] font-bold mb-2">HOT</div>
              <h3 className="text-2xl font-black text-black mb-1">VIP PRO 方案</h3>
              <p className="text-black/80 text-sm mb-4 max-w-[80%]">解鎖已讀顯示、閱後即焚、無限制瀏覽、自訂檔案與<b>專屬絢麗動畫邊框</b>！</p>
              <button 
                onClick={handlePurchaseVip}
                className="bg-black text-[#FFC107] px-6 py-2 rounded-full font-bold shadow-lg hover:scale-105 transition-transform"
              >
                立即升級 $990
              </button>
            </div>
          </div>
        )}

        {/* Product Grid */}
        <div className="grid grid-cols-2 gap-4 mt-2">
          {MOCK_PRODUCTS.filter(p => p.type === 'product').map(product => (
            <motion.div 
              key={product.id}
              whileTap={{ scale: 0.95 }}
              className="bg-[#121212] rounded-xl overflow-hidden border border-white/10 flex flex-col group cursor-pointer"
            >
              <div className="aspect-square relative overflow-hidden">
                <img src={product.img} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500" />
                <div className="absolute top-2 right-2 bg-black/60 backdrop-blur text-[#FFC107] text-xs font-bold px-2 py-1 rounded">
                  ${product.price}
                </div>
              </div>
              <div className="p-3 flex flex-col flex-1">
                <h4 className="font-bold text-sm mb-1 line-clamp-1">{product.name}</h4>
                <p className="text-[#888888] text-[10px] mb-3 line-clamp-2 flex-1">{product.desc}</p>
                <button 
                  onClick={(e) => handleAddToCart(product, e)}
                  className="w-full bg-white/10 hover:bg-[#6200ea] text-white py-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1 mt-auto"
                >
                  <ShoppingCart size={14} /> 加入購物車
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {/* Shopping Cart Drawer */}
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              className="absolute bottom-0 left-0 w-full bg-[#1e1e1e] rounded-t-2xl z-50 p-5 flex flex-col max-h-[80%]"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg flex items-center gap-2"><ShoppingCart /> 購物車</h3>
                <button onClick={() => setIsCartOpen(false)} className="p-1 rounded-full bg-white/10 hover:bg-white/20"><X size={20} /></button>
              </div>

              <div className="flex-1 overflow-y-auto pr-2 mb-4">
                {cart.length === 0 ? (
                  <div className="text-center text-white/50 py-10">購物車是空的</div>
                ) : (
                  cart.map(c => (
                    <div key={c.item.id} className="flex gap-4 mb-4 bg-black/30 p-3 rounded-lg border border-white/5">
                      <img src={c.item.img} className="w-16 h-16 rounded object-cover" />
                      <div className="flex-1 flex flex-col justify-between">
                        <div className="flex justify-between">
                          <div className="font-bold text-sm">{c.item.name}</div>
                          <button onClick={() => removeFromCart(c.item.id)} className="text-white/40 hover:text-red-500"><Trash2 size={16} /></button>
                        </div>
                        <div className="flex justify-between items-center mt-2">
                          <div className="text-[#FFC107] font-bold">${c.item.price}</div>
                          <div className="text-sm">x {c.quantity}</div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="border-t border-white/10 pt-4 shrink-0">
                  <div className="flex justify-between mb-4 font-bold">
                    <span>總計</span>
                    <span className="text-[#FFC107]">${cartTotal}</span>
                  </div>
                  <button onClick={handleCheckout} className="w-full bg-gradient-to-r from-[#6200ea] to-[#d500f9] py-3 rounded-xl font-bold shadow-lg">
                    立即結帳
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}

        {/* VIP Animated Border Selection Modal */}
        {isBorderModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsBorderModalOpen(false)}
              className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex flex-col justify-center items-center p-4 overflow-y-auto"
            >
              <motion.div 
                initial={{ y: 50, scale: 0.95 }} animate={{ y: 0, scale: 1 }} exit={{ y: 50, scale: 0.95 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-[#121212] border border-[#FFC107]/40 rounded-3xl p-6 w-full max-w-md shadow-[0_0_60px_rgba(255,193,7,0.2)] flex flex-col gap-5 text-center my-8"
              >
                {/* Header */}
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <div className="text-left">
                    <h3 className="text-white font-black text-xl flex items-center gap-2">
                      <span className="text-[#FFC107]">✨</span> VIP 尊榮動畫邊框
                    </h3>
                    <p className="text-white/50 text-[11px] mt-0.5">請選定一款專屬邊框（開通後永久無法更改）</p>
                  </div>
                  <button 
                    onClick={() => setIsBorderModalOpen(false)}
                    className="p-1 text-white/50 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Live Preview Container */}
                <div className="bg-black/40 border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center gap-3">
                  <span className="text-[10px] text-white/40 font-bold uppercase tracking-wider">地圖 & 附近名冊即時預覽</span>
                  
                  <div className="relative flex items-center justify-center">
                    <VipAvatar 
                      avatar={activeProfile.avatar} 
                      isVip={true} 
                      vipBorder={selectedBorderId} 
                      sizeClass="w-24 h-24" 
                    />
                  </div>

                  <div className="mt-1">
                    <h4 className="text-[#FFC107] font-black text-base">
                      {VIP_BORDERS.find(b => b.id === selectedBorderId)?.name}
                    </h4>
                    <p className="text-white/60 text-xs mt-0.5 px-4">
                      {VIP_BORDERS.find(b => b.id === selectedBorderId)?.desc}
                    </p>
                  </div>
                </div>

                {/* Border Options Grid */}
                <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
                  {VIP_BORDERS.map((border) => {
                    const isSelected = selectedBorderId === border.id;
                    return (
                      <button
                        key={border.id}
                        onClick={() => setSelectedBorderId(border.id)}
                        className={`p-3 rounded-2xl text-left flex items-center justify-between border transition-all ${
                          isSelected 
                            ? 'bg-gradient-to-r from-white/10 to-white/5 border-[#FFC107] shadow-md shadow-[#FFC107]/10' 
                            : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          {/* Mini render of the border */}
                          <div className="w-11 h-11 flex items-center justify-center">
                            <VipAvatar 
                              avatar={activeProfile.avatar} 
                              isVip={true} 
                              vipBorder={border.id} 
                              sizeClass="w-10 h-10" 
                            />
                          </div>
                          <div>
                            <span className={`font-extrabold text-sm block ${isSelected ? 'text-[#FFC107]' : 'text-white'}`}>
                              {border.name}
                            </span>
                            <span className="text-white/50 text-[10px] mt-0.5 block line-clamp-1">
                              {border.desc}
                            </span>
                          </div>
                        </div>
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-[#FFC107] bg-[#FFC107]' : 'border-white/20'
                        }`}>
                          {isSelected && <div className="w-1.5 h-1.5 bg-black rounded-full" />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Warning Statement */}
                <div className="bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-2xl p-3 text-left flex items-start gap-2">
                  <ShieldAlert size={18} className="shrink-0 mt-0.5" />
                  <p className="text-[10px] leading-relaxed">
                    <strong>綁定切結政策：</strong> 依社群尊榮規範，動畫邊框一經開通選定<b>永久無法變更或更換</b>。其他用戶將可在地圖定位、附近名冊與聊天室中即時觀賞此絢麗邊框，彰顯尊爵不凡！
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-3 border-t border-white/10 pt-4 mt-1">
                  <button 
                    onClick={() => setIsBorderModalOpen(false)}
                    className="flex-1 bg-white/5 hover:bg-white/10 text-white py-3.5 rounded-xl font-bold text-xs transition-all border border-white/5"
                  >
                    再想想
                  </button>
                  <button 
                    onClick={handleConfirmVipPurchase}
                    className="flex-1 bg-[#FFC107] hover:bg-[#ffa000] text-black py-3.5 rounded-xl font-black text-xs transition-all shadow-lg shadow-[#FFC107]/20"
                  >
                    確認選擇並開通 VIP ($990)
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
