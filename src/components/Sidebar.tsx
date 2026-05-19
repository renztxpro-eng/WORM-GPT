import React from 'react';
import { useAppStore } from '../store';
import { cn } from '../lib/utils';
import { MessageSquare, RefreshCw, Layers, DollarSign, Settings, Navigation, Info, LogOut, CheckSquare } from 'lucide-react';
import { useChatStore } from '../chatStore';
import { api } from '../services/api';
import { toast } from 'sonner';

export default function Sidebar({ close, setAuthModal, setProfileModal, setSubscriptionModal, setHistoryModal, setModelModal, setAboutModal }: any) {
  const store = useAppStore();
  const chatStore = useChatStore();

  const handleSync = async () => {
    if (!store.user || store.user.id.startsWith('offline_')) return;
    toast.info("Syncing...");
    try {
      const resp = await api.saveSessions(Number(store.user.id), store.user.token, chatStore.sessions);
      if(resp.success) toast.success("Synced successfully");
    } catch(e) {}
    close();
  };

  const handleLogout = () => {
    store.logout();
    chatStore.clearAllSessions();
    close();
    setAuthModal('login');
  };

  return (
    <div className="flex flex-col h-full bg-[#11151c] text-[#e6edf3]">
      <div className="flex flex-col items-center py-6 pb-4 border-b border-[#30363d] cursor-pointer" onClick={() => { close(); setProfileModal(true); }}>
        <img 
          src={store.user?.avatarUrl || "https://my-angge.x10.mx/uploads/blue.jpg"} 
          alt="Profile" 
          className="w-20 h-20 rounded-full border-2 border-[#30363d] object-cover p-1 mb-3" 
        />
        <h3 className="font-bold text-lg">{store.user?.username || 'Guest'}</h3>
        <p className="text-xs text-[#8b949e]">{store.user?.email || 'Not signed in'}</p>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        <MenuItem icon={<MessageSquare size={18} />} title="New Chat" onClick={() => {
          chatStore.addSession({
            title: `New Chat ${chatStore.sessions.length + 1}`,
            messages: [{
              role: 'assistant',
              text: "**[WormGPT] System Online**\n\nAsk me *anything*. I deliver the **raw truth**.",
              time: Date.now(),
              model: store.settings.selectedModel,
              uniqueId: Math.random().toString()
            }],
            createdAt: Date.now(),
            lastUpdated: Date.now(),
            isPinned: false,
            model: store.settings.selectedModel
          });
          close();
        }} />
        <MenuItem icon={<Layers size={18} />} title="Chat History" onClick={() => { setHistoryModal(true); close(); }} />
        <MenuItem icon={<RefreshCw size={18} />} title="Sync Now" onClick={handleSync} />
        
        <div className="my-2 border-t border-[#30363d]" />
        
        {/* Model Chooser embedded or Modal? Android uses Dialog, let's just make a simple modal or sub-menu */}
        <MenuItem icon={<CheckSquare size={18} />} title="Change Model" onClick={() => {
           setModelModal(true);
           close();
        }} />

        <MenuItem icon={<DollarSign size={18} />} title="Price List" onClick={() => { setSubscriptionModal(true); close(); }} />
        
        <div className="my-2 border-t border-[#30363d]" />
        
        <MenuItem icon={<Settings size={18} />} title="Profile Settings" onClick={() => { setProfileModal(true); close(); }} />
        <MenuItem icon={<Navigation size={18} />} title="Telegram Channel" onClick={() => { window.open('https://t.me/WashiWashi123'); close(); }} />
        <MenuItem icon={<Info size={18} />} title="About" onClick={() => { setAboutModal(true); close(); }} />
      </div>

      <div className="p-4 border-t border-[#30363d]">
        <button 
          onClick={handleLogout}
          className="w-full py-3 bg-[#21262d] border border-[#30363d] rounded-lg text-[#388bfd] font-bold text-sm flex justify-center items-center gap-2"
        >
          {store.user && !store.user.id.startsWith('offline_') ? "SIGN OUT" : "SIGN IN"}
        </button>
      </div>
    </div>
  );
}

function MenuItem({ icon, title, onClick }: any) {
  return (
    <button onClick={onClick} className="w-full flex items-center px-6 py-3.5 hover:bg-[#21262d] transition-colors text-left">
      <span className="text-[#8b949e] mr-4">{icon}</span>
      <span className="text-sm">{title}</span>
    </button>
  );
}
