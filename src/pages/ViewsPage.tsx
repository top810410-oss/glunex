import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useEffect } from 'react';

export default function ViewsPage() {
  const views = useStore(state => state.views);
  const users = useStore(state => state.users);
  const markViewsRead = useStore(state => state.markViewsRead);
  const navigate = useNavigate();

  useEffect(() => {
    markViewsRead();
  }, [markViewsRead]);

  return (
    <div className="flex flex-col h-full bg-[#050505]">
      <div className="flex items-center p-4 bg-[#121212]/80 backdrop-blur-md sticky top-0 z-10 border-b border-white/10 shrink-0">
        <button onClick={() => navigate(-1)} className="mr-4 text-white hover:text-[#FFC107] transition-colors">
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-xl font-bold text-white tracking-wide">誰看過我</h2>
      </div>

      <div className="flex-1 overflow-y-auto pb-[80px] p-4 flex flex-col gap-4">
        {views.length === 0 ? (
          <div className="text-center text-[#888888] mt-20">目前還沒有人來看過你的檔案</div>
        ) : (
          views.map(view => {
            const user = users.find(u => u.id === view.viewerId);
            if (!user) return null;
            const profile = user.profiles.find(p => p.id === user.activeProfileId) || user.profiles[0];

            return (
              <div 
                key={view.id}
                onClick={() => navigate(`/user/${user.id}`)}
                className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors"
              >
                <img src={profile.avatar} className="w-16 h-16 rounded-full object-cover bg-[#222]" />
                <div className="flex-1">
                  <div className="font-bold text-white text-lg">{profile.name}</div>
                  <div className="text-xs text-[#888888] mt-1">
                    {new Date(view.timestamp).toLocaleString()}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
