import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { Eye, ChevronRight } from 'lucide-react';

export default function Messages() {
  const chats = useStore(state => state.chats);
  const users = useStore(state => state.users);
  const views = useStore(state => state.views);
  const navigate = useNavigate();

  const unreadViews = views.filter(v => !v.isRead).length;

  return (
    <div className="flex flex-col h-full bg-[#050505] overflow-hidden">
      <div className="p-4 bg-[#121212]/80 backdrop-blur-md sticky top-0 z-10 border-b border-white/10 shrink-0">
        <h2 className="text-xl font-bold text-white tracking-wide">收件匣</h2>
      </div>

      <div className="flex-1 overflow-y-auto pb-[80px]">
        {/* Who viewed me banner */}
        <div 
          onClick={() => navigate('/views')}
          className="mx-4 my-4 bg-white/5 p-4 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-white/10 transition-colors"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#FFC107]/20 flex items-center justify-center relative">
              <Eye className="text-[#FFC107]" size={24} />
              {unreadViews > 0 && (
                <div className="absolute -top-1 -right-1 bg-[#FF4444] text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">
                  {unreadViews}
                </div>
              )}
            </div>
            <div>
              <div className="font-bold text-white">誰看過我</div>
              <div className="text-xs text-[#888888]">{unreadViews > 0 ? `有 ${unreadViews} 位新訪客` : '查看你的訪客紀錄'}</div>
            </div>
          </div>
          <ChevronRight className="text-white/40" />
        </div>

        <div className="h-px w-full bg-white/5 my-2"></div>

        {/* Chat List */}
        {chats.map(chat => {
          const otherUserId = chat.participants.find(p => p !== 'me')!;
          const otherUser = users.find(u => u.id === otherUserId);
          if (!otherUser) return null;

          const lastMsg = chat.messages[chat.messages.length - 1];
          const unreadCount = chat.messages.filter(m => !m.isRead && m.senderId !== 'me').length;
          const profile = otherUser.profiles.find(p => p.id === otherUser.activeProfileId) || otherUser.profiles[0];

          return (
            <div 
              key={chat.id}
              onClick={() => navigate(`/chat/${chat.id}`)}
              className="flex items-center gap-4 p-4 hover:bg-white/5 cursor-pointer transition-colors border-b border-white/5"
            >
              <div className="relative">
                <img src={profile.avatar} className="w-14 h-14 rounded-full object-cover bg-[#222]" />
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#4CAF50] border-2 border-black rounded-full"></div>
              </div>
              <div className="flex-1 overflow-hidden">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-white">{profile.name}</span>
                  {lastMsg && (
                    <span className="text-[10px] text-[#888888]">
                      {new Date(lastMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
                <div className="text-sm text-[#888888] truncate pr-4">
                  {lastMsg ? (lastMsg.isBurned ? '🔥 訊息已銷毀' : lastMsg.isRecalled ? '已收回訊息' : lastMsg.text) : '開始聊天吧！'}
                </div>
              </div>
              {unreadCount > 0 && (
                <div className="bg-[#00A3FF] text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">
                  {unreadCount}
                </div>
              )}
            </div>
          );
        })}
        {chats.length === 0 && (
          <div className="text-center text-[#888888] mt-20 text-sm">
            目前沒有對話
          </div>
        )}
      </div>
    </div>
  );
}
