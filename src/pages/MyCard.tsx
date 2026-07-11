import { useState } from 'react';
import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, CreditCard } from 'lucide-react';
import { motion } from 'motion/react';

export default function MyCard() {
  const addBalance = useStore(state => state.addBalance);
  const navigate = useNavigate();
  const [amount, setAmount] = useState(1000);
  const [cardNo, setCardNo] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const amounts = [150, 300, 500, 1000, 3000, 5000];

  const handleTopUp = () => {
    if (!cardNo || !password) {
      alert('請輸入卡號與密碼');
      return;
    }
    
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      addBalance(amount);
      alert(`成功儲值 $${amount}！`);
      navigate('/wallet');
    }, 1500);
  };

  return (
    <div className="flex flex-col h-full bg-white text-black overflow-y-auto">
      <div className="p-4 bg-[#f5f5f5] sticky top-0 z-10 border-b border-gray-200 flex items-center">
        <button onClick={() => navigate(-1)} className="mr-4 text-black">
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
          <CreditCard className="text-[#FF9800]" />
          MyCard 儲值中心
        </h2>
      </div>

      <div className="p-6 pb-[100px] flex flex-col gap-6">
        <div>
          <h3 className="font-bold mb-3">選擇儲值面額 (TWD)</h3>
          <div className="grid grid-cols-3 gap-3">
            {amounts.map(amt => (
              <div 
                key={amt}
                onClick={() => setAmount(amt)}
                className={`p-3 rounded-lg border-2 text-center font-bold cursor-pointer transition-colors ${amount === amt ? 'border-[#FF9800] bg-[#FF9800]/10 text-[#FF9800]' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
              >
                ${amt}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#f9f9f9] p-5 rounded-xl border border-gray-200">
          <h3 className="font-bold mb-4">輸入點數卡資訊</h3>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">MyCard 卡號 (16碼)</label>
            <input 
              type="text" 
              value={cardNo}
              onChange={e => setCardNo(e.target.value)}
              placeholder="請輸入16碼英數字"
              className="w-full bg-white p-3 rounded-lg border border-gray-300 focus:border-[#FF9800] focus:ring-1 focus:ring-[#FF9800] outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">MyCard 密碼 (16碼)</label>
            <input 
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="請輸入16碼英數字"
              className="w-full bg-white p-3 rounded-lg border border-gray-300 focus:border-[#FF9800] focus:ring-1 focus:ring-[#FF9800] outline-none transition-all"
            />
          </div>
        </div>

        <button 
          onClick={handleTopUp}
          disabled={loading}
          className="w-full bg-[#FF9800] text-white font-bold py-4 rounded-xl shadow-lg hover:bg-[#F57C00] transition-colors flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {loading ? '處理中...' : '確認儲值'}
        </button>

        <div className="text-xs text-gray-500 text-center leading-relaxed">
          點擊確認儲值即表示您同意 MyCard 服務條款與隱私權政策。<br/>
          儲值後金額無法退款，請確認面額是否正確。
        </div>
      </div>
    </div>
  );
}
