import React, { useState } from 'react';
import { useChatStore } from '../chatStore';
import { cn } from '../lib/utils';
import { Search, X, MessageSquare, Pin } from 'lucide-react';
import { toast } from 'sonner';

export default function HistoryModal({ close }: any) {
  const chatStore = useChatStore();
  const [search, setSearch] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const sortedSessions = [...chatStore.sessions].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return b.lastUpdated - a.lastUpdated;
  });

  const filteredSessions = sortedSessions.filter(s => 
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.messages.some(m => m.text.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-[#161b22] border border-[#30363d] rounded-2xl w-full max-w-sm flex flex-col relative max-h-[90vh] h-[90vh]">
         <div className="p-4 border-b border-[#30363d] flex justify-between items-center">
            <h2 className="text-lg font-bold">Chat History</h2>
            <button onClick={close} className="text-[#8b949e]">✕</button>
         </div>

         <div className="px-4 py-3">
             <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#8b949e]" />
                <input 
                  value={search} onChange={e => setSearch(e.target.value)}
                  className="w-full bg-[#21262d] border border-[#30363d] rounded-full pl-10 pr-10 py-2.5 text-sm focus:outline-none"
                  placeholder="Search conversations..."
                />
                {search && <X onClick={() => setSearch('')} className="absolute right-3 top-2.5 w-4 h-4 text-[#8b949e] cursor-pointer" />}
             </div>
         </div>

         <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3">
            {filteredSessions.length === 0 ? (
               <div className="text-center py-10 text-[#8b949e] text-sm">No conversations found</div>
            ) : filteredSessions.map((s, idx) => {
               const originalIndex = chatStore.sessions.indexOf(s);
               const isActive = originalIndex === chatStore.currentSessionIndex;

               return (
                 <div key={idx} onClick={() => { if (editingIndex !== originalIndex) { chatStore.setCurrentSessionIndex(originalIndex); close(); } }} className={cn("bg-[#21262d] border rounded-xl overflow-hidden cursor-pointer", s.isPinned ? "border-[#d29922]" : "border-transparent")}>
                   <div className="p-3">
                     <div className="flex justify-between items-center mb-1 gap-2">
                        {editingIndex === originalIndex ? (
                           <input 
                             autoFocus
                             className="flex-1 bg-[#0d1117] border border-[#30363d] rounded px-2 py-1 text-sm outline-none text-[#e6edf3]"
                             value={editTitle}
                             onClick={e => e.stopPropagation()}
                             onChange={e => setEditTitle(e.target.value)}
                             onKeyDown={e => {
                                if (e.key === 'Enter') {
                                   if (editTitle.trim() && editTitle !== s.title) {
                                      chatStore.updateSession(originalIndex, {...s, title: editTitle.trim()});
                                   }
                                   setEditingIndex(null);
                                } else if (e.key === 'Escape') {
                                   setEditingIndex(null);
                                }
                             }}
                             onBlur={() => {
                                if (editTitle.trim() && editTitle !== s.title) {
                                   chatStore.updateSession(originalIndex, {...s, title: editTitle.trim()});
                                }
                                setEditingIndex(null);
                             }}
                           />
                        ) : (
                           <h4 className={cn("text-sm font-bold truncate", s.isPinned ? "text-[#d29922]" : "text-[#e6edf3]")}>
                              {s.isPinned && "● "}
                              {s.title}
                           </h4>
                        )}
                        {editingIndex !== originalIndex && isActive && <span className="text-[10px] text-[#3fb950] shrink-0">● Active</span>}
                     </div>
                     <div className="text-[11px] text-[#8b949e] mb-2">
                        {s.messages.length} messages • {new Date(s.lastUpdated).toLocaleString([], {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'})}
                     </div>
                     {s.messages.length > 0 && (
                        <p className="text-[11px] text-[#8b949e] truncate">{s.messages[0].text}</p>
                     )}
                   </div>
                   <div className="flex justify-end gap-2 px-3 pb-3">
                      <button onClick={e => {
                         e.stopPropagation();
                         chatStore.updateSession(originalIndex, {...s, isPinned: !s.isPinned});
                      }} className={cn("text-[11px]", s.isPinned ? "text-[#d29922]" : "text-[#8b949e]")}>
                        {s.isPinned ? 'Unpin' : 'Pin'}
                      </button>
                      <button onClick={e => {
                         e.stopPropagation();
                         setEditingIndex(originalIndex);
                         setEditTitle(s.title);
                      }} className="text-[11px] text-[#388bfd]">Rename</button>
                      <button onClick={e => {
                         e.stopPropagation();
                         chatStore.deleteSession(originalIndex);
                         if (chatStore.sessions.length === 0) close();
                      }} className="text-[11px] text-[#f85149]">Delete</button>
                   </div>
                 </div>
               )
            })}
         </div>

         <div className="p-4 border-t border-[#30363d] flex justify-between items-center">
            <button onClick={() => { chatStore.clearAllSessions(); close(); }} className="text-xs text-[#f85149]">Delete All</button>
            <button onClick={close} className="text-xs text-[#8b949e]">Close</button>
         </div>
      </div>
    </div>
  );
}
