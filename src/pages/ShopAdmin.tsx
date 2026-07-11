import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Package, DollarSign, TrendingUp, Edit, Trash2, CheckCircle2 } from 'lucide-react';

const MOCK_PRODUCTS = [
  { id: 'p-1', name: '頂級費洛蒙香水', price: 1280, stock: 45, sales: 120 },
  { id: 'p-2', name: 'G-Store 聯名內褲', price: 580, stock: 12, sales: 340 },
];

const MOCK_ORDERS = [
  { id: 'ORD-001', user: 'Leo', total: 1280, status: 'pending' },
  { id: 'ORD-002', user: 'Jason', total: 580, status: 'completed' },
];

export default function ShopAdmin() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-full bg-[#050505] overflow-y-auto text-white">
      <div className="p-4 bg-gradient-to-r from-[#6200ea] to-[#d500f9] sticky top-0 z-10 flex items-center shrink-0 shadow-[0_4px_20px_rgba(130,0,255,0.4)]">
        <button onClick={() => navigate(-1)} className="mr-4 text-white hover:text-[#FFC107]">
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
          <Package />
          商城管理後台
        </h2>
      </div>

      <div className="p-4 flex flex-col gap-6 pb-[100px]">
        <div className="bg-gradient-to-br from-[#1a1a1a] to-[#222] p-6 rounded-2xl border border-[#6200ea]/30 relative overflow-hidden">
          <div className="absolute right-0 top-0 text-[#6200ea]/10 -translate-y-1/4 translate-x-1/4"><DollarSign size={150} /></div>
          <div className="text-white/50 text-sm mb-2 font-medium relative z-10">今日總營收</div>
          <div className="text-4xl font-black text-white relative z-10">$ 45,280</div>
          <div className="text-[#4CAF50] text-xs font-bold mt-2 flex items-center gap-1 relative z-10">
            <TrendingUp size={12} /> +12.5% 較昨日
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[#1a1a1a] p-4 rounded-xl border border-white/5">
            <div className="text-white/50 text-xs mb-1">待處理訂單</div>
            <div className="text-2xl font-black text-white">{MOCK_ORDERS.filter(o => o.status === 'pending').length}</div>
          </div>
          <div className="bg-[#1a1a1a] p-4 rounded-xl border border-white/5">
            <div className="text-white/50 text-xs mb-1">已售出商品</div>
            <div className="text-2xl font-black text-white">86</div>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-white text-lg">商品管理</h3>
            <button className="bg-[#6200ea] text-white px-3 py-1 rounded text-xs font-bold hover:bg-[#7c4dff] transition-colors">
              + 新增商品
            </button>
          </div>
          <div className="bg-[#121212] rounded-2xl overflow-hidden border border-white/5">
            <div className="p-3 bg-white/5 text-xs text-white/50 grid grid-cols-4 font-medium">
              <div className="col-span-2">商品名稱</div>
              <div className="text-center">庫存</div>
              <div className="text-right">操作</div>
            </div>
            {MOCK_PRODUCTS.map(product => (
              <div key={product.id} className="p-3 border-t border-white/5 grid grid-cols-4 items-center text-sm hover:bg-white/5 transition-colors">
                <div className="col-span-2 font-medium truncate pr-2">
                  <div>{product.name}</div>
                  <div className="text-[#FFC107] text-[10px]">${product.price}</div>
                </div>
                <div className="text-center font-mono">
                  {product.stock}
                </div>
                <div className="text-right flex justify-end gap-2">
                  <button className="text-white/50 hover:text-white"><Edit size={16}/></button>
                  <button className="text-white/50 hover:text-red-500"><Trash2 size={16}/></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-bold text-white mb-4 text-lg">最新訂單</h3>
          <div className="bg-[#121212] rounded-2xl overflow-hidden border border-white/5">
            {MOCK_ORDERS.map(order => (
              <div key={order.id} className="p-3 border-b border-white/5 last:border-b-0 flex justify-between items-center">
                <div>
                  <div className="font-bold text-sm">{order.id}</div>
                  <div className="text-xs text-white/50">買家: {order.user} • ${order.total}</div>
                </div>
                <div>
                  {order.status === 'pending' ? (
                    <button className="bg-[#FFC107]/20 text-[#FFC107] px-3 py-1 rounded font-bold text-xs">出貨</button>
                  ) : (
                    <div className="flex items-center gap-1 text-[#4CAF50] text-xs font-bold"><CheckCircle2 size={14}/> 已出貨</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
