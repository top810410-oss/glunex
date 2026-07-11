import React from 'react';
import { motion } from 'motion/react';

interface VipAvatarProps {
  avatar: string;
  isVip: boolean;
  vipBorder?: string;
  sizeClass?: string; // e.g. "w-14 h-14" or "w-16 h-16"
  className?: string;
}

export const VIP_BORDERS = [
  { id: 'neon', name: '霓虹科技', desc: '酷炫雙色霓虹，科技感十足', class: 'border-neon', color: '#00f0ff' },
  { id: 'fire', name: '地獄烈火', desc: '沸騰的烈焰，散發狂野魅力', class: 'border-fire', color: '#ff3c00' },
  { id: 'cosmic', name: '極光星河', desc: '神祕深邃的紫金星雲流沙', class: 'border-cosmic', color: '#bf55ec' },
  { id: 'rainbow', name: '彩虹炫光', desc: '極速流動的全光譜七彩極光', class: 'border-rainbow', color: '#ff007f' },
  { id: 'aurora', name: '皇家金河', desc: '高貴翡翠金流，璀璨北極光', class: 'border-aurora', color: '#00ff87' }
];

export const VipAvatar: React.FC<VipAvatarProps> = ({
  avatar,
  isVip,
  vipBorder,
  sizeClass = 'w-12 h-12',
  className = ''
}) => {
  const activeBorder = isVip && vipBorder ? VIP_BORDERS.find(b => b.id === vipBorder) : null;

  if (activeBorder) {
    return (
      <div className={`vip-avatar-container relative rounded-full ${sizeClass} ${activeBorder.class} ${className}`}>
        {/* Blooming Glow Effect */}
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute inset-0 rounded-full z-0 blur-md pointer-events-none"
          style={{ 
            backgroundColor: activeBorder.color,
            boxShadow: `0 0 20px ${activeBorder.color}`
          }}
        />
        
        {/* Secondary Inner Glow */}
        <motion.div
          animate={{
            scale: [1.05, 1.25, 1.05],
            opacity: [0.1, 0.3, 0.1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
          className="absolute -inset-1 rounded-full z-0 blur-xl pointer-events-none"
          style={{ 
            backgroundColor: activeBorder.color,
          }}
        />

        {/* Inner clip mask to ensure avatar inside stays perfectly circular */}
        <div className="vip-avatar-inner w-full h-full relative z-10">
          <img 
            src={avatar || 'https://i.pravatar.cc/150'} 
            alt="Avatar" 
            className="w-full h-full object-cover rounded-full"
            referrerPolicy="no-referrer"
          />
        </div>
        {/* Glowing aura badge on the bottom-right corner for VIP with selected border */}
        <span className="absolute bottom-0 right-0 z-20 bg-black border border-white/20 text-[8px] font-black scale-90 px-1 rounded-full text-[#FFC107] flex items-center justify-center shadow-md select-none">
          VIP
        </span>
      </div>
    );
  }

  // Fallback to normal avatar style
  return (
    <div className={`relative rounded-full overflow-hidden ${sizeClass} bg-neutral-900 border border-white/10 ${className}`}>
      <img 
        src={avatar || 'https://i.pravatar.cc/150'} 
        alt="Avatar" 
        className="w-full h-full object-cover rounded-full"
        referrerPolicy="no-referrer"
      />
      {isVip && (
        <span className="absolute bottom-0 right-0 z-10 bg-[#00A3FF] border border-black text-black text-[7px] font-black scale-90 px-1 rounded-full flex items-center justify-center shadow-md select-none">
          VIP
        </span>
      )}
    </div>
  );
};
