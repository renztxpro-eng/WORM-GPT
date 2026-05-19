import React from 'react';
import { useAppStore } from '../store';
import { Lock, Sparkles } from 'lucide-react';

const models = [
  { id: 'deepseek/deepseek-chat', name: 'CODING HACKING', premium: false },
  { id: 'deepseek/deepseek-v3.2', name: 'CODING FAST', premium: true },
  { id: 'openai/gpt-5.4-mini', name: 'MINIMAL', premium: false },
  { id: 'google/gemini-2.0-flash', name: 'GEMINI FLASH', premium: false },
  { id: 'meta-llama/llama-4', name: 'LLAMA 4', premium: true },
  { id: 'mistralai/mistral-large', name: 'MISTRAL LARGE', premium: true }
];

export default function ModelModal({ close, userStatus, openSubscription }: any) {
  const store = useAppStore();
  const isVip = userStatus?.vip_status && userStatus.vip_status.toLowerCase() !== 'free' && userStatus.vip_status.toLowerCase() !== 'guest';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={close}>
      <div 
        className="bg-[#161b22] border border-[#30363d] rounded-2xl w-full max-w-sm flex flex-col relative max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
         <div className="p-4 border-b border-[#30363d] flex justify-center items-center">
            <h2 className="text-lg font-bold">Select AI Model</h2>
         </div>

         <div className="flex-1 overflow-y-auto p-4 space-y-2">
           {models.map(m => {
             const isSelected = store.settings.selectedModel === m.id;
             const locked = m.premium && !isVip;

             return (
               <div 
                 key={m.id} 
                 onClick={() => {
                   if (locked) {
                     if (openSubscription) openSubscription();
                     return;
                   }
                   store.setSettings({ selectedModel: m.id });
                   close();
                 }}
                 className={`flex justify-between items-center p-4 rounded-lg border cursor-pointer ${
                   isSelected ? 'bg-[#388bfd]/10 border-[#388bfd]' : 'bg-[#21262d] border-[#30363d] hover:border-[#8b949e]'
                 } ${locked ? 'opacity-60 grayscale' : ''}`}
               >
                 <div className="flex items-center space-x-2">
                   <span className={isSelected ? 'text-[#388bfd] font-medium' : 'text-[#e6edf3]'}>{m.name}</span>
                   {m.premium && (
                     <div className="flex items-center bg-[#ca8a04]/20 border border-[#ca8a04]/30 px-1.5 py-0.5 rounded text-[10px] text-[#ca8a04]">
                       <Sparkles className="w-3 h-3 mr-1" />
                       Pro
                     </div>
                   )}
                 </div>
                 {locked ? (
                   <Lock className="w-4 h-4 text-[#8b949e]" />
                 ) : isSelected ? (
                   <span className="text-[#388bfd] font-bold">✓</span>
                 ) : null}
               </div>
             )
           })}
         </div>
      </div>
    </div>
  );
}
