import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Star } from 'lucide-react';

export default function Favorites() {
  const users = useStore(state => state.users);
  const currentUser = useStore(state => state.currentUser);
  const navigate = useNavigate();
  const favoriteUsers = users.filter(u => currentUser.favorites.includes(u.id));

  return (
    <div className="flex flex-col h-full bg-[#050505] overflow-y-auto">
      <div className="p-4 bg-[#121212]/80 backdrop-blur-md sticky top-0 z-10 border-b border-white/10 flex items-center shrink-0">
        <button onClick={() => navigate(-1)} className="mr-4 text-white hover:text-[#FFC107]">
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-xl font-bold text-white tracking-wide flex items-center gap-2">
          <Star className="text-[#FFC107]" /> 收藏的人
        </h2>
      </div>
      <div className="flex-1 p-4 flex flex-col gap-4 pb-[100px]">
        {favoriteUsers.length === 0 ? (
          <div className="text-center text-[#888888] mt-20 text-sm">
            你還沒有收藏任何人
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-[2px]">
            {favoriteUsers.map(user => {
              const profile = user.profiles.find(p => p.id === user.activeProfileId) || user.profiles[0];
              return (
                <div 
                  key={user.id}
                  onClick={() => navigate(`/user/${user.id}`)}
                  className="aspect-square relative bg-[#222] overflow-hidden cursor-pointer group"
                >
                  <img src={profile.avatar} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute bottom-2 left-2 text-[10px] flex items-center gap-1 font-medium bg-black/60 px-1.5 py-0.5 rounded backdrop-blur-sm text-white">
                    {profile.name}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
