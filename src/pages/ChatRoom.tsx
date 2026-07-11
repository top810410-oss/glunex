import React from "react";
import { useStore } from '../store/useStore';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ShieldAlert, User as UserIcon, Camera, Send, Trash2, Copy, EyeOff, Flame } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export default function ChatRoom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const chat = useStore(state => state.chats.find(c => c.id === id));
  const currentUser = useStore(state => state.currentUser);
  const users = useStore(state => state.users);
  const sendMessage = useStore(state => state.sendMessage);
  const deleteChat = useStore(state => state.deleteChat);
  const recallMessage = useStore(state => state.recallMessage);
  const setChatSettings = useStore(state => state.updateChatSettings);
  const burnMessage = useStore(state => state.triggerBurn);
  const startBurnTimer = useStore(state => state.startBurnTimer);
  const revealBurnMessage = useStore(state => state.revealBurnMessage);
  const markChatRead = useStore(state => state.markChatRead);

  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  if (!chat) return <div className="p-10 text-center">Chat not found</div>;

  const otherUserId = chat.participants.find(p => p !== 'me')!;
  const otherUser = users.find(u => u.id === otherUserId);
  const profile = otherUser?.profiles.find(p => p.id === otherUser.activeProfileId) || otherUser?.profiles[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat.messages]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendMessage(chat.id, inputText);
    setInputText('');
  };

  const handleDeleteChat = () => {
    if (!currentUser.isVip) {
      if (window.confirm('此功能為 VIP 專屬，是否前往儲值？')) navigate('/wallet');
      return;
    }
    if (window.confirm('確定要刪除此對話嗎？')) {
      deleteChat(chat.id);
      navigate('/messages');
    }
  };

  const handleExit = () => {
    if (currentUser.isVip && chat.messages.length > 0) {
      const lastPromptTimeStr = localStorage.getItem(`chat_prompt_${chat.id}`);
      const lastPromptTime = lastPromptTimeStr ? parseInt(lastPromptTimeStr, 10) : 0;
      const now = Date.now();
      
      // Prompt if never prompted, or if it has been > 1 hour (3600000 ms)
      if (now - lastPromptTime > 3600000) {
        if (window.confirm('是否要刪除與此用戶的聊天記錄？')) {
          deleteChat(chat.id);
          navigate('/messages');
          return;
        } else {
          localStorage.setItem(`chat_prompt_${chat.id}`, now.toString());
        }
      }
    }
    navigate('/messages');
  };

  const handleRecall = (msgId: string) => {
    if (!currentUser.isVip) {
      if (window.confirm('收回訊息功能為 VIP 專屬，是否前往儲值？')) navigate('/wallet');
      return;
    }
    recallMessage(chat.id, msgId);
  };

  const toggleSetting = (setting: 'readReceipts' | 'hideTimestamp' | 'isBurnAfterReading') => {
    if (!currentUser.isVip) {
      if (window.confirm(`此功能為 VIP 專屬，是否前往儲值？`)) navigate('/wallet');
      return;
    }
    setChatSettings(chat.id, { [setting]: !chat.settings[setting] });
  };

  // Mark incoming messages as read if not in burn-after-reading mode
  useEffect(() => {
    if (!chat.settings.isBurnAfterReading) {
      markChatRead(chat.id);
    }
  }, [chat.id, chat.messages.length, chat.settings.isBurnAfterReading, markChatRead]);

  // Simulate reading logic
  useEffect(() => {
    if ((chat.settings.readReceipts || chat.settings.isBurnAfterReading) && currentUser.isVip) {
      const unreadMyMsgs = chat.messages.filter(m => m.senderId === 'me' && !m.isRead && !m.isBurned && !m.isRecalled);
      unreadMyMsgs.forEach(m => {
        setTimeout(() => {
          useStore.setState(state => ({
            chats: state.chats.map(c => 
              c.id === chat.id 
                ? { ...c, messages: c.messages.map(msg => msg.id === m.id ? { ...msg, isRead: true } : msg) } 
                : c
            )
          }));
        }, 3000);
      });
    }
  }, [chat.messages, chat.settings.readReceipts, chat.settings.isBurnAfterReading, currentUser.isVip, chat.id]);

  return (
    <div className="flex flex-col h-full bg-[#0a0a0a]">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between shrink-0 bg-[#121212]">
        <div className="flex items-center gap-4">
          <button onClick={handleExit} className="text-white hover:text-[#FFC107]">
            <ChevronLeft size={24} />
          </button>
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate(`/user/${otherUserId}`)}>
            <div className="w-10 h-10 rounded-full bg-[#333] overflow-hidden">
              <img src={profile?.avatar} className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="font-bold text-sm flex items-center gap-1 text-white">
                {profile?.name} <span className="text-[#4CAF50] text-[10px]">●</span>
              </div>
              <div className="text-[10px] text-[#888888]">距離 500m</div>
            </div>
          </div>
        </div>
        <div className="flex gap-4 text-lg cursor-pointer text-white/60">
          <Trash2 size={20} className="hover:text-red-500" onClick={handleDeleteChat} />
          <UserIcon size={20} className="hover:text-white" onClick={() => navigate(`/user/${otherUserId}`)} />
        </div>
      </div>

      {/* Settings Ribbon */}
      <div className="flex gap-2.5 p-2.5 bg-[#181818] text-[11px] shrink-0 overflow-x-auto no-scrollbar">
        <button 
          onClick={() => toggleSetting('readReceipts')}
          className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-colors flex items-center gap-1 ${chat.settings.readReceipts ? 'bg-[#00A3FF] text-white' : 'bg-[#333] text-white/70'}`}
        >
          已讀顯示 ✓✓
        </button>
        <button 
          onClick={() => toggleSetting('hideTimestamp')}
          className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-colors flex items-center gap-1 ${chat.settings.hideTimestamp ? 'bg-[#FFC107] text-black font-bold' : 'bg-[#333] text-white/70'}`}
        >
          <EyeOff size={12} /> 隱藏時間
        </button>
        <button 
          onClick={() => toggleSetting('isBurnAfterReading')}
          className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-colors flex items-center gap-1 ${chat.settings.isBurnAfterReading ? 'bg-[#ff5722] text-white font-bold' : 'bg-[#333] text-white/70'}`}
        >
          <Flame size={12} /> 閱後即焚
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 p-5 flex flex-col overflow-y-auto">
        {chat.messages.map(msg => {
          const isMe = msg.senderId === 'me';
          const hideTime = isMe && chat.settings.hideTimestamp && currentUser.isVip;

          if (msg.isBurned) {
             return (
              <div key={msg.id} className={`max-w-[80%] p-2.5 px-3 rounded-[15px] my-2 text-[13px] border border-dashed border-[#ff5722]/50 text-[#ff5722]/80 bg-[#ff5722]/10 ${isMe ? 'self-end rounded-br-sm' : 'self-start rounded-bl-sm'}`}>
                🔥 此訊息已銷毀
              </div>
             );
          }

          if (msg.isRecalled) {
            return (
              <div key={msg.id} className={`max-w-[80%] p-2.5 px-3 rounded-[15px] my-2 text-[13px] italic text-[#888888] bg-white/5 ${isMe ? 'self-end rounded-br-sm' : 'self-start rounded-bl-sm'}`}>
                已收回訊息
              </div>
             );
          }

          // Burn after read display logic
          if (chat.settings.isBurnAfterReading || msg.burnStartTime) {
            return (
              <BurnableMessage 
                key={msg.id} 
                msg={msg} 
                isMe={isMe}
                onBurn={() => burnMessage(chat.id, msg.id)} 
                startTimer={() => startBurnTimer(chat.id, msg.id)}
                revealMsg={() => revealBurnMessage(chat.id, msg.id)}
                hideTime={hideTime} 
              />
            )
          }

          return (
            <div 
              key={msg.id} 
              onDoubleClick={() => isMe ? handleRecall(msg.id) : null}
              className={`max-w-[80%] p-2.5 px-3 rounded-[15px] my-2 text-[13px] group relative ${isMe ? 'bg-[#2a2a2a] self-end rounded-br-sm text-white' : 'bg-[#FFC107] self-start rounded-bl-sm text-black font-medium'}`}
            >
              {chat.settings.isBurnAfterReading && isMe && (
                <div className="text-[#ff5722] font-bold mb-1 flex items-center gap-1 text-[11px]">🔥 閱後即焚開啟中</div>
              )}
              {msg.text}
              <div className={`mt-1 flex items-center gap-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                {!hideTime && (
                  <span className={`text-[10px] ${isMe ? 'text-[#888888]' : 'text-black/60'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
                {isMe && currentUser.isVip && chat.settings.readReceipts && msg.isRead && (
                  <span className="text-[#00A3FF] text-[10px] ml-1 font-bold">✓✓</span>
                )}
              </div>

              {isMe && (
                <div className="absolute top-1/2 -translate-y-1/2 -left-8 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer p-1 text-white/50 hover:text-white" onClick={() => handleRecall(msg.id)}>
                   <Trash2 size={14} />
                </div>
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-[#121212] flex items-center gap-2.5 shrink-0 border-t border-white/5">
        <Camera className="text-[#FFC107] cursor-pointer shrink-0" size={24} />
        <input 
          type="text"
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder="輸入訊息..."
          className="flex-1 bg-[#222] p-2.5 px-4 rounded-[20px] text-[13px] text-white outline-none border border-transparent focus:border-[#FFC107]/50"
        />
        <button 
          onClick={handleSend}
          disabled={!inputText.trim()}
          className="w-10 h-10 bg-[#FFC107] rounded-full flex items-center justify-center text-black disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <Send size={18} className="ml-1" />
        </button>
      </div>
    </div>
  );
}

const BurnableMessage: React.FC<{ 
  msg: any;
  isMe: boolean;
  onBurn: () => void;
  startTimer: () => void;
  revealMsg: () => void;
  hideTime: boolean;
}> = ({ msg, isMe, onBurn, startTimer, revealMsg, hideTime }) => {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (msg.isRead && msg.burnStartTime) {
      const interval = setInterval(() => {
        setNow(Date.now());
      }, 500);
      return () => clearInterval(interval);
    }
  }, [msg.isRead, msg.burnStartTime]);

  useEffect(() => {
    if (msg.isRead && !msg.burnStartTime && !msg.isBurned) {
      startTimer();
    }
  }, [msg.isRead, msg.burnStartTime, msg.isBurned, startTimer]);

  if (!msg.isRead) {
    if (isMe) {
      return (
        <div className="max-w-[80%] p-2.5 px-3 rounded-[15px] my-2 text-[13px] self-end rounded-br-sm bg-[#2a2a2a] text-white/90 border border-white/10 relative group">
          <div className="text-white/40 text-[10px] mb-1 flex items-center gap-1">
            <Flame size={12} className="text-[#ff5722]" /> 閱後即焚模式
          </div>
          <div>{msg.text}</div>
          <div className="mt-1.5 flex items-center gap-1.5 justify-end">
            <span className="text-[10px] text-white/40">
              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            <span className="text-white/40 text-[10px] italic flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded-full font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping" />
              等待對方讀取...
            </span>
          </div>
        </div>
      );
    } else {
      return (
        <div 
          onClick={revealMsg}
          className="max-w-[80%] p-3 rounded-[15px] my-2 text-[13px] self-start rounded-bl-sm cursor-pointer bg-gradient-to-r from-[#ff5722] to-[#ff9800] text-white flex flex-col gap-1.5 hover:scale-[1.02] transition-all shadow-[0_4px_12px_rgba(255,87,34,0.4)] animate-pulse border border-[#ff9800]/20 font-bold"
        >
          <div className="flex items-center gap-1.5 text-xs">
            <Flame size={16} className="animate-bounce" />
            <span>私密閱後即焚訊息</span>
          </div>
          <p className="text-[11px] text-white/80 font-normal">
            點擊查看內容 (雙方已讀後 3 秒開始倒數 60 秒)
          </p>
        </div>
      );
    }
  }

  const elapsedMs = msg.burnStartTime ? now - msg.burnStartTime : 0;

  if (elapsedMs < 3000) {
    const remainingBufferSecs = Math.max(1, 3 - Math.floor(elapsedMs / 1000));
    return (
      <div className={`max-w-[80%] p-2.5 px-3 rounded-[15px] my-2 text-[13px] border-2 border-[#ff5722] ${isMe ? 'bg-[#2a2a2a] text-white self-end rounded-br-sm' : 'bg-[#FFC107] text-black self-start rounded-bl-sm font-medium'}`}>
        <div className="text-[#ff5722] font-black mb-1 flex items-center justify-between text-[11px]">
          <span className="flex items-center gap-1"><Flame size={12} className="animate-bounce" /> 雙方已讀</span>
          <span className="bg-[#ff5722] text-white px-2 py-0.5 rounded-full font-black text-[9px] animate-pulse">
            {remainingBufferSecs}秒後開始倒數
          </span>
        </div>
        <div className="opacity-60">{msg.text}</div>
        <div className="mt-1.5 flex items-center gap-1 justify-end">
          <span className="text-[10px] opacity-40">
            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    );
  }

  if (elapsedMs < 63000) {
    const elapsedSecondsInCountdown = Math.floor((elapsedMs - 3000) / 1000);
    const timeLeft = Math.max(0, 60 - elapsedSecondsInCountdown);

    if (timeLeft === 0) {
      onBurn();
    }

    const progressWidth = `${(timeLeft / 60) * 100}%`;

    return (
      <div className={`max-w-[80%] p-3 rounded-[15px] my-2 text-[13px] border-2 border-[#ff5722] relative overflow-hidden flex flex-col gap-1.5 shadow-[0_4px_12px_rgba(255,87,34,0.15)] ${isMe ? 'bg-[#2a2a2a] text-white self-end rounded-br-sm' : 'bg-[#FFC107] text-black self-start rounded-bl-sm font-medium'}`}>
        <div className="absolute bottom-0 left-0 h-1 bg-[#ff5722]/30 transition-all duration-1000" style={{ width: progressWidth }} />

        <div className="text-[#ff5722] font-black flex items-center justify-between text-[11px] border-b border-white/10 pb-1">
          <span className="flex items-center gap-1 animate-pulse"><Flame size={12} /> 閱後即焚中</span>
          <span className="bg-[#ff5722] text-white px-2 py-0.5 rounded-full font-black text-[9px] shadow-sm animate-pulse">
            倒數 {timeLeft}s
          </span>
        </div>

        <div className="break-words z-10">{msg.text}</div>

        <div className="mt-1 flex items-center gap-1.5 justify-end text-[10px] opacity-50 z-10">
          <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          {isMe && <span className="text-[#00A3FF] font-bold">✓✓ 已讀</span>}
        </div>
      </div>
    );
  }

  return (
    <div className={`max-w-[80%] p-2.5 px-3 rounded-[15px] my-2 text-[13px] border border-dashed border-[#ff5722]/50 text-[#ff5722]/80 bg-[#ff5722]/10 ${isMe ? 'self-end rounded-br-sm' : 'self-start rounded-bl-sm'}`}>
      🔥 此訊息已銷毀
    </div>
  );
};
