import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, ChatSession, ViewRecord, ShopItem, Message, ProfileData } from '../types';

// Mock initial data
const generateMockUsers = (): User[] => {
  return Array.from({ length: 50 }).map((_, i) => ({
    id: `user_${i}`,
    username: `User ${i}`,
    isVip: i % 5 === 0,
    vipBorder: i % 5 === 0 ? ['neon', 'fire', 'cosmic', 'rainbow', 'aurora'][i % 5] : undefined,
    walletBalance: 0,
    activeProfileId: `profile_main_${i}`,
    profiles: [{
      id: `profile_main_${i}`,
      name: `Guy ${i}`,
      bio: `Hello from user ${i}`,
      height: 175 + (i % 15),
      weight: 65 + (i % 20),
      avatar: `https://i.pravatar.cc/150?u=${i}`,
      photos: Array.from({length: 8}).map((_, j) => `https://picsum.photos/400/400?random=${i}_${j}`),
      isMain: true
    }],
    location: {
      lat: 25.0330 + (Math.random() - 0.5) * 0.1,
      lng: 121.5654 + (Math.random() - 0.5) * 0.1
    },
    realLocation: {
      lat: 25.0330 + (Math.random() - 0.5) * 0.1,
      lng: 121.5654 + (Math.random() - 0.5) * 0.1
    },
    friends: [],
    blocks: [],
    favorites: [], viewedUserIds: [],
    rechargeHistory: [],
    consumptionHistory: []
  }));
};

const initialCurrentUser: User = {
  id: 'me',
  username: 'MyAccount',
  isVip: false,
  walletBalance: 0,
  activeProfileId: 'my_main',
  profiles: [{
    id: 'my_main',
    name: 'Me',
    bio: 'Looking for fun',
    height: 180,
    weight: 70,
    avatar: 'https://i.pravatar.cc/150?u=me',
    photos: [],
    isMain: true
  }],
  location: { lat: 25.0330, lng: 121.5654 },
  realLocation: { lat: 25.0330, lng: 121.5654 },
  friends: [],
  blocks: [],
  favorites: [], viewedUserIds: [],
  rechargeHistory: [],
  consumptionHistory: []
};

interface AppState {
  isAuthenticated: boolean;
  currentUser: User;
  users: User[];
  chats: ChatSession[];
  views: ViewRecord[];
  shopItems: ShopItem[];
  isAdmin: boolean;
  isShopAdmin: boolean;
  showMockUsers: boolean;
  cart: { item: any, quantity: number }[];
  
  // Auth
  login: (username: string, pass: string) => boolean;
  register: (username: string, pass: string) => boolean;
  logoutApp: () => void;
  
  // Actions
  toggleMockUsers: () => void;
  addToCart: (item: any) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  checkoutCart: () => boolean;
  togglePeterPan: (isPeterPan: boolean, customCoords?: { lat: number; lng: number }) => void;

  loginAdmin: (user: string, pass: string) => boolean;
  loginShopAdmin: (user: string, pass: string) => boolean;
  logout: () => void;
  
  updateLocation: (lat: number, lng: number) => void;
  updateCurrentUser: (data: Partial<User>) => void;
  addProfile: (profile: ProfileData) => void;
  updateProfile: (profileId: string, data: Partial<ProfileData>) => void;
  
  // Wallet & VIP
  addBalance: (amount: number) => void;
  buyVip: (borderId?: string) => void;
  purchaseVip: (price: number, days: number) => void;
  
  // Social
  blockUser: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  requestFriend: (id: string) => void;
  acceptFriend: (id: string) => void;
  assignFriendProfile: (friendId: string, profileId: string) => void;
  recordProfileView: (userId: string) => boolean;
  
  // Chat
  sendMessage: (chatId: string, text: string) => void;
  markChatRead: (chatId: string) => void;
  recallMessage: (chatId: string, msgId: string) => void;
  updateChatSettings: (chatId: string, settings: Partial<ChatSession['settings']>) => void;
  deleteChat: (chatId: string) => void;
  getOrCreateChat: (otherUserId: string) => string;
  triggerBurn: (chatId: string, msgId: string) => void;
  startBurnTimer: (chatId: string, msgId: string) => void;
  revealBurnMessage: (chatId: string, msgId: string) => void;
  
  // Views
  addView: (viewerId: string) => void;
  markViewsRead: () => void;

  // Admin Actions
  adminUpdateUser: (userId: string, data: Partial<User>) => void;
  adminAddUser: (user: User) => void;
  adminDeleteUser: (userId: string) => void;
  adminUpdateCurrentUserBalance: (amount: number) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: initialCurrentUser,
      users: generateMockUsers(),
      chats: [],
      views: [
        { id: 'v1', viewerId: 'user_1', timestamp: Date.now() - 100000, isRead: false },
        { id: 'v2', viewerId: 'user_2', timestamp: Date.now() - 50000, isRead: false }
      ],
      shopItems: [
        { id: 's1', name: 'Toy A', price: 500, image: 'https://picsum.photos/200?1', description: 'Fun toy' }
      ],
      isAuthenticated: false,
      isAdmin: false,
      isShopAdmin: false,
      showMockUsers: true,
      cart: [],
      
      toggleMockUsers: () => set(state => ({ showMockUsers: !state.showMockUsers })),
      addToCart: (item) => set(state => {
        const existing = state.cart.find(c => c.item.id === item.id);
        if (existing) {
          return { cart: state.cart.map(c => c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c) };
        }
        return { cart: [...state.cart, { item, quantity: 1 }] };
      }),
      removeFromCart: (itemId) => set(state => ({
        cart: state.cart.filter(c => c.item.id !== itemId)
      })),
      clearCart: () => set({ cart: [] }),
      checkoutCart: () => {
        const state = get();
        const total = state.cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0);
        if (state.currentUser.walletBalance >= total) {
          const transaction = {
            id: 'tx_' + Date.now(),
            amount: total,
            type: 'consumption' as const,
            description: `購買商品: ${state.cart.map(c => `${c.item.name}x${c.quantity}`).join(', ')}`,
            timestamp: Date.now()
          };
          
          const updatedUser = { 
            ...state.currentUser, 
            walletBalance: state.currentUser.walletBalance - total,
            consumptionHistory: [transaction, ...(state.currentUser.consumptionHistory || [])]
          };

          set({
            currentUser: updatedUser,
            users: state.users.map(u => u.id === state.currentUser.id ? updatedUser : u),
            cart: []
          });
          return true;
        }
        return false;
      },
      togglePeterPan: (isPeterPan, customCoords) => set(state => {
        let newLocation = state.currentUser.location;
        const realLoc = state.currentUser.realLocation || { 
          lat: state.currentUser.location.lat, 
          lng: state.currentUser.location.lng 
        };

        if (isPeterPan) {
          if (customCoords) {
            newLocation = {
              lat: customCoords.lat,
              lng: customCoords.lng,
              isPeterPan: true
            };
          } else {
            const realLat = realLoc.lat;
            const realLng = realLoc.lng;

            // Random distance between 50km and 100km
            const distanceKm = 50 + Math.random() * 50; 
            const angle = Math.random() * 2 * Math.PI;

            const dx = distanceKm * Math.cos(angle); // East-West distance in km
            const dy = distanceKm * Math.sin(angle); // North-South distance in km

            const dLat = dy / 111.0;
            const dLng = dx / (111.0 * Math.cos(realLat * Math.PI / 180.0) || 111.0);

            newLocation = {
              lat: realLat + dLat,
              lng: realLng + dLng,
              isPeterPan: true
            };
          }
        } else {
          newLocation = { 
            lat: realLoc.lat, 
            lng: realLoc.lng, 
            isPeterPan: false 
          };
        }

        const updatedUser = { 
          ...state.currentUser, 
          location: newLocation,
          realLocation: realLoc 
        };

        return { 
          currentUser: updatedUser,
          users: state.users.map(u => u.id === state.currentUser.id ? updatedUser : u)
        };
      }),

      login: (u, p) => {
        if (u && p) {
          const state = get();
          const existingUser = state.users.find(usr => usr.username.toLowerCase() === u.toLowerCase());
          if (existingUser) {
            if (existingUser.isBlocked) {
              return false; // Blocked user cannot log in
            }
            set({ isAuthenticated: true, currentUser: existingUser });
            return true;
          }
          // Create new user if not found
          const newUser: User = {
            id: 'real_' + Date.now(),
            username: u,
            isVip: false,
            walletBalance: 0,
            activeProfileId: 'profile_' + u,
            profiles: [{
              id: 'profile_' + u,
              name: u,
              bio: '新註冊用戶',
              height: 175,
              weight: 65,
              avatar: 'https://i.pravatar.cc/150?u=' + u,
              photos: [],
              isMain: true
            }],
            location: { lat: 25.0330, lng: 121.5654 },
            realLocation: { lat: 25.0330, lng: 121.5654 },
            friends: [],
            blocks: [],
            favorites: [],
            viewedUserIds: [],
            rechargeHistory: [],
            consumptionHistory: []
          };
          set({ isAuthenticated: true, currentUser: newUser, users: [newUser, ...state.users] });
          return true;
        }
        return false;
      },
      register: (u, p) => {
        if (u && p) {
          const state = get();
          const existingUser = state.users.find(usr => usr.username.toLowerCase() === u.toLowerCase());
          if (existingUser) {
            return false; // Username taken
          }
          const newUser: User = {
            id: 'real_' + Date.now(),
            username: u,
            isVip: false,
            walletBalance: 0,
            activeProfileId: 'profile_' + u,
            profiles: [{
              id: 'profile_' + u,
              name: u,
              bio: '新註冊用戶',
              height: 175,
              weight: 65,
              avatar: 'https://i.pravatar.cc/150?u=' + u,
              photos: [],
              isMain: true
            }],
            location: { lat: 25.0330, lng: 121.5654 },
            realLocation: { lat: 25.0330, lng: 121.5654 },
            friends: [],
            blocks: [],
            favorites: [],
            viewedUserIds: [],
            rechargeHistory: [],
            consumptionHistory: []
          };
          set({ isAuthenticated: true, currentUser: newUser, users: [newUser, ...state.users] });
          return true;
        }
        return false;
      },
      logoutApp: () => set(state => {
        const updatedUsers = state.users.map(u => u.id === state.currentUser.id ? state.currentUser : u);
        return { 
          isAuthenticated: false,
          users: updatedUsers
        };
      }),

      loginAdmin: (u, p) => {
        if (u === 'z2426681' && p === 'z6614704') {
          set({ isAdmin: true });
          return true;
        }
        return false;
      },
      loginShopAdmin: (u, p) => {
        if (u === 'a2426681' && p === 'a6614704') {
          set({ isShopAdmin: true });
          return true;
        }
        return false;
      },
      logout: () => set({ isAdmin: false, isShopAdmin: false }),

       updateLocation: (lat, lng) => set((state) => {
        const isPeterPan = state.currentUser.location?.isPeterPan;
        const realLocation = { lat, lng };
        const updatedUser = { 
          ...state.currentUser, 
          location: isPeterPan ? state.currentUser.location : { lat, lng },
          realLocation: realLocation 
        };
        return {
          currentUser: updatedUser,
          users: state.users.map(u => u.id === state.currentUser.id ? updatedUser : u)
        };
      }),

      updateCurrentUser: (data) => set((state) => {
        const updatedUser = { ...state.currentUser, ...data };
        return {
          currentUser: updatedUser,
          users: state.users.map(u => u.id === state.currentUser.id ? updatedUser : u)
        };
      }),

      addProfile: (profile) => set((state) => {
        if (state.currentUser.profiles.length >= 3) return state;
        const updatedUser = {
          ...state.currentUser,
          profiles: [...state.currentUser.profiles, profile]
        };
        return {
          currentUser: updatedUser,
          users: state.users.map(u => u.id === state.currentUser.id ? updatedUser : u)
        };
      }),

      updateProfile: (profileId, data) => set((state) => {
        const updatedUser = {
          ...state.currentUser,
          profiles: state.currentUser.profiles.map(p => p.id === profileId ? { ...p, ...data } : p)
        };
        return {
          currentUser: updatedUser,
          users: state.users.map(u => u.id === state.currentUser.id ? updatedUser : u)
        };
      }),

      purchaseVip: (price: number, days: number) => set((state) => {
        if (state.currentUser.walletBalance < price) return state;

        const transaction = {
          id: 'vip_' + Date.now(),
          amount: price,
          type: 'consumption' as const,
          description: `購買 VIP 會員 (${days}天)`,
          timestamp: Date.now()
        };

        const updatedUser = {
          ...state.currentUser,
          walletBalance: state.currentUser.walletBalance - price,
          isVip: true,
          consumptionHistory: [transaction, ...(state.currentUser.consumptionHistory || [])]
        };

        return {
          currentUser: updatedUser,
          users: state.users.map(u => u.id === state.currentUser.id ? updatedUser : u)
        };
      }),

      addBalance: (amount) => set((state) => {
        const transaction = {
          id: 'recharge_' + Date.now(),
          amount: amount,
          type: 'recharge' as const,
          description: '用戶儲值',
          timestamp: Date.now()
        };
        const updatedUser = { 
          ...state.currentUser, 
          walletBalance: state.currentUser.walletBalance + amount,
          rechargeHistory: [transaction, ...(state.currentUser.rechargeHistory || [])]
        };
        return {
          currentUser: updatedUser,
          users: state.users.map(u => u.id === state.currentUser.id ? updatedUser : u)
        };
      }),

      buyVip: (borderId) => set((state) => {
        const updatedUser = { 
          ...state.currentUser, 
          isVip: true,
          vipBorder: borderId || state.currentUser.vipBorder
        };
        return {
          currentUser: updatedUser,
          users: state.users.map(u => u.id === state.currentUser.id ? updatedUser : u)
        };
      }),

      blockUser: (id) => {
        const state = get();
        const me = state.currentUser;
        
        // Check limits
        if (!me.isVip) {
          // In a real app, we'd check blocks created today. Here we just limit total for prototype.
          if (me.blocks.length >= 5) return false;
        }

        set((state) => {
          const newBlocks = [...state.currentUser.blocks, id];
          // Remove from favorites
          const newFavs = state.currentUser.favorites.filter(f => f !== id);
          // Delete chats
          const newChats = state.chats.filter(c => !c.participants.includes(id));
          
          return {
            currentUser: { ...state.currentUser, blocks: newBlocks, favorites: newFavs },
            chats: newChats
          };
        });
        return true;
      },

      toggleFavorite: (id) => set((state) => {
        const favs = state.currentUser.favorites;
        const isFav = favs.includes(id);
        return {
          currentUser: {
            ...state.currentUser,
            favorites: isFav ? favs.filter(f => f !== id) : [...favs, id]
          }
        };
      }),

      requestFriend: (id) => set((state) => {
        // Limit check
        if (!state.currentUser.isVip && state.currentUser.friends.length >= 5) return state;
        
        // For prototype, auto-accept immediately
        const newFriend = {
          userId: id,
          status: 'accepted' as const,
          assignedProfileId: state.currentUser.activeProfileId
        };
        return {
          currentUser: {
            ...state.currentUser,
            friends: [...state.currentUser.friends, newFriend]
          }
        };
      }),

      acceptFriend: (id) => set((state) => ({
        currentUser: {
          ...state.currentUser,
          friends: state.currentUser.friends.map(f => f.userId === id ? { ...f, status: 'accepted' } : f)
        }
      })),

      assignFriendProfile: (friendId, profileId) => set((state) => ({
        currentUser: {
          ...state.currentUser,
          friends: state.currentUser.friends.map(f => f.userId === friendId ? { ...f, assignedProfileId: profileId } : f)
        }
      })),

      recordProfileView: (userId) => {
        const state = get();
        const me = state.currentUser;
        if (me.isVip || me.viewedUserIds.includes(userId)) {
          if (!me.viewedUserIds.includes(userId)) {
            set({ currentUser: { ...me, viewedUserIds: [...me.viewedUserIds, userId] } });
          }
          return true;
        }
        if (me.viewedUserIds.length >= 30) {
          return false;
        }
        set({ currentUser: { ...me, viewedUserIds: [...me.viewedUserIds, userId] } });
        return true;
      },

      getOrCreateChat: (otherUserId) => {
        const state = get();
        let chat = state.chats.find(c => c.participants.includes('me') && c.participants.includes(otherUserId));
        if (!chat) {
          chat = {
            id: `chat_${Date.now()}`,
            participants: ['me', otherUserId],
            messages: [],
            settings: { isBurnAfterReading: false, hideTimestamp: false, readReceipts: false }
          };
          set({ chats: [...state.chats, chat] });
        }
        return chat.id;
      },

      sendMessage: (chatId, text) => set((state) => {
        const msg: Message = {
          id: `msg_${Date.now()}`,
          senderId: 'me',
          text,
          timestamp: Date.now(),
          isRead: false,
          isRecalled: false,
          isBurned: false
        };
        
        // Auto-simulate read if VIP (3 seconds logic is handled in the component via useEffect to simulate it properly, but here we just append)
        return {
          chats: state.chats.map(c => c.id === chatId ? { ...c, messages: [...c.messages, msg] } : c)
        };
      }),

      markChatRead: (chatId) => set((state) => ({
        chats: state.chats.map(c => c.id === chatId ? {
          ...c,
          messages: c.messages.map(m => m.senderId !== 'me' ? { ...m, isRead: true } : m)
        } : c)
      })),

      recallMessage: (chatId, msgId) => set((state) => ({
        chats: state.chats.map(c => c.id === chatId ? {
          ...c,
          messages: c.messages.map(m => m.id === msgId && m.senderId === 'me' ? { ...m, isRecalled: true } : m)
        } : c)
      })),

      updateChatSettings: (chatId, settings) => set((state) => ({
        chats: state.chats.map(c => c.id === chatId ? {
          ...c,
          settings: { ...c.settings, ...settings }
        } : c)
      })),

      deleteChat: (chatId) => set((state) => ({
        chats: state.chats.filter(c => c.id !== chatId)
      })),

      triggerBurn: (chatId, msgId) => set((state) => ({
        chats: state.chats.map(c => c.id === chatId ? {
          ...c,
          messages: c.messages.map(m => m.id === msgId ? { ...m, isBurned: true } : m)
        } : c)
      })),

      startBurnTimer: (chatId, msgId) => set((state) => ({
        chats: state.chats.map(c => c.id === chatId ? {
          ...c,
          messages: c.messages.map(m => m.id === msgId ? { ...m, burnStartTime: m.burnStartTime || Date.now() } : m)
        } : c)
      })),

      revealBurnMessage: (chatId, msgId) => set((state) => ({
        chats: state.chats.map(c => c.id === chatId ? {
          ...c,
          messages: c.messages.map(m => m.id === msgId ? { ...m, isRead: true, burnStartTime: m.burnStartTime || Date.now() } : m)
        } : c)
      })),
      
       addView: (viewerId) => set((state) => ({
        views: [{ id: `v_${Date.now()}`, viewerId, timestamp: Date.now(), isRead: false }, ...state.views]
      })),

      markViewsRead: () => set((state) => ({
        views: state.views.map(v => ({ ...v, isRead: true }))
      })),

      adminUpdateUser: (userId, data) => set((state) => {
        const userToUpdate = state.users.find(u => u.id === userId) || (state.currentUser.id === userId ? state.currentUser : null);
        if (!userToUpdate) return state;

        let newData = { ...data };
        
        // If balance is being updated, record as recharge or consumption in history
        if (data.walletBalance !== undefined && data.walletBalance !== userToUpdate.walletBalance) {
          const diff = data.walletBalance - userToUpdate.walletBalance;
          const transaction = {
            id: 'admin_tx_' + Date.now(),
            amount: Math.abs(diff),
            type: diff > 0 ? 'recharge' as const : 'consumption' as const,
            description: diff > 0 ? '管理員手動加值' : '管理員手動扣款',
            timestamp: Date.now()
          };
          
          if (diff > 0) {
            newData.rechargeHistory = [transaction, ...(userToUpdate.rechargeHistory || [])];
          } else {
            newData.consumptionHistory = [transaction, ...(userToUpdate.consumptionHistory || [])];
          }
        }

        const updatedUsers = state.users.map(u => u.id === userId ? { ...u, ...newData } : u);
        const isMe = state.currentUser.id === userId;
        return {
          users: updatedUsers,
          currentUser: isMe ? { ...state.currentUser, ...newData } : state.currentUser
        };
      }),

      adminAddUser: (user) => set((state) => ({
        users: [user, ...state.users]
      })),

      adminDeleteUser: (userId) => set((state) => ({
        users: state.users.filter(u => u.id !== userId)
      })),

      adminUpdateCurrentUserBalance: (amount) => set((state) => {
        const updatedUser = { ...state.currentUser, walletBalance: amount };
        return {
          currentUser: updatedUser,
          users: state.users.map(u => u.id === state.currentUser.id ? updatedUser : u)
        };
      }),
    }),
    {
      name: 'grindr-clone-storage',
      partialize: (state) => ({ 
        isAuthenticated: state.isAuthenticated,
        currentUser: state.currentUser, 
        users: state.users,
        chats: state.chats, 
        views: state.views,
        walletBalance: state.currentUser.walletBalance,
        isAdmin: state.isAdmin,
        isShopAdmin: state.isShopAdmin,
        showMockUsers: state.showMockUsers,
        cart: state.cart
      })
    }
  )
);

// Global background timer for burn-after-reading countdowns.
// This ensures that even if the user leaves the chat page, the countdown continues
// and messages are successfully burned in the background at the exact correct time.
if (typeof window !== 'undefined') {
  setInterval(() => {
    try {
      const state = useStore.getState();
      if (!state || !state.chats) return;
      
      let hasChanges = false;
      const updatedChats = state.chats.map(chat => {
        let chatChanged = false;
        if (!chat || !chat.messages) return chat;
        const updatedMessages = chat.messages.map(msg => {
          if (!msg) return msg;
          if (msg.isBurned) return msg;
          
          const isBurnMode = chat.settings?.isBurnAfterReading;
          if (isBurnMode || msg.burnStartTime) {
            // If message is read, but burnStartTime is not recorded yet, start the timer
            if (msg.isRead && !msg.burnStartTime) {
              chatChanged = true;
              hasChanges = true;
              return {
                ...msg,
                burnStartTime: Date.now()
              };
            }
            
            // If message is read and has a burnStartTime, check if 63 seconds have elapsed (3s buffer + 60s countdown)
            if (msg.isRead && msg.burnStartTime) {
              const elapsed = Date.now() - msg.burnStartTime;
              if (elapsed >= 63000) {
                chatChanged = true;
                hasChanges = true;
                return {
                  ...msg,
                  isBurned: true
                };
              }
            }
          }
          return msg;
        });
        
        if (chatChanged) {
          return {
            ...chat,
            messages: updatedMessages
          };
        }
        return chat;
      });
      
      if (hasChanges) {
        useStore.setState({ chats: updatedChats });
      }
    } catch (e) {
      console.error("Burn message background loop error:", e);
    }
  }, 1000);
}
