export interface ProfileData {
  id: string;
  name: string;
  bio: string;
  height: number;
  weight: number;
  age?: number;
  role?: string;
  avatar: string;
  photos: string[]; // First 5 are public
  isMain: boolean;
  horoscope?: string;          // 星座
  relationshipStatus?: string; // 感情狀態
  lookingFor?: string;         // 尋找對象
  occupation?: string;         // 職業
  education?: string;          // 學歷
  locationCity?: string;       // 居住地
  interests?: string[];        // 興趣愛好
  mbti?: string;               // MBTI 人格
  hometown?: string;           // 家鄉
  smoking?: string;            // 抽菸習慣
  drinking?: string;           // 喝酒習慣
}

export interface User {
  id: string;
  username: string;
  isVip: boolean;
  walletBalance: number;
  profiles: ProfileData[]; // Up to 3 for VIP
  activeProfileId: string; // Profile shown to generic nearby users
  location: { lat: number; lng: number; isPeterPan?: boolean };
  realLocation?: { lat: number; lng: number };
  friends: {
    userId: string;
    status: 'pending' | 'accepted';
    assignedProfileId: string; // Which profile this friend sees
  }[];
  blocks: string[]; // Blocked user IDs
  favorites: string[]; // Favorite user IDs
  viewedUserIds: string[]; // Track which profiles a user has viewed
  isBlocked?: boolean; // Admin block status
  vipBorder?: string; // Selected gorgeous animated border ID ('neon', 'fire', 'cosmic', 'rainbow', 'aurora')
  rechargeHistory?: TransactionRecord[]; // 儲值歷史
  consumptionHistory?: TransactionRecord[]; // 消費歷史
}

export interface TransactionRecord {
  id: string;
  amount: number;
  type: 'recharge' | 'consumption';
  description: string;
  timestamp: number;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  isRead: boolean;
  isRecalled: boolean;
  isBurned: boolean;
  burnStartTime?: number; // When the recipient opened it
}

export interface ChatSession {
  id: string;
  participants: string[];
  messages: Message[];
  settings: {
    isBurnAfterReading: boolean;
    hideTimestamp: boolean;
    readReceipts: boolean;
  };
}

export interface ViewRecord {
  id: string;
  viewerId: string;
  timestamp: number;
  isRead: boolean;
}

export interface ShopItem {
  id: string;
  name: string;
  price: number;
  image: string;
  description: string;
}
