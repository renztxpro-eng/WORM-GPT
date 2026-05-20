import React from 'react';
import { useAppStore } from '../store';
import { Lock, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={close}>
      <div 
        className="bg-[#0d1117] border border-[#30363d] rounded-2xl w-full max-w-sm flex flex-col relative max-h-[90vh] overflow-hidden shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
         <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#388bfd] via-[#8957e5] to-[#388bfd]" />
         
         <div className="p-4 border-b border-[#30363d] flex justify-between items-center pt-6 px-6">
            <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#e6edf3] to-[#8b949e]">Select AI Intelligence</h2>
            <button onClick={close} className="text-[#8b949e] hover:text-white transition-colors">✕</button>
         </div>

         <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#161b22]/30">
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
                 className={cn(
                   "flex justify-between items-center p-4 rounded-xl border transition-all duration-200",
                   isSelected 
                    ? "bg-[#388bfd]/5 border-[#388bfd] ring-1 ring-[#388bfd]/30" 
                    : "bg-[#0d1117] border-[#30363d] hover:border-[#388bfd]/40 hover:bg-[#161b22]",
                   locked ? "opacity-50 grayscale cursor-not-allowed" : "cursor-pointer"
                 )}
               >
                 <div className="flex flex-col gap-0.5">
                   <div className="flex items-center space-x-2">
                     <span className={cn("text-sm font-semibold tracking-tight", isSelected ? "text-[#388bfd]" : "text-[#e6edf3]")}>
                        {m.name}
                     </span>
                     {m.premium && (
                       <div className="flex items-center bg-[#ca8a04]/10 border border-[#ca8a04]/20 px-1.5 py-0.5 rounded text-[9px] text-[#ca8a04] font-bold uppercase tracking-wider">
                         <Sparkles className="w-2.5 h-2.5 mr-1" />
                         Premium
                       </div>
                     )}
                   </div>
                   <span className="text-[10px] text-[#8b949e] font-mono opacity-60">ID: {m.id.split('/')[1]}</span>
                 </div>
                 
                 <div className="flex items-center justify-center w-6 h-6">
                   {locked ? (
                     <Lock className="w-3.5 h-3.5 text-[#8b949e]" />
                   ) : isSelected ? (
                     <div className="w-2 h-2 rounded-full bg-[#388bfd] shadow-[0_0_10px_rgba(56,139,253,0.8)]" />
                   ) : (
                     <div className="w-2 h-2 rounded-full bg-[#30363d]" />
                   )}
                 </div>
               </div>
             )
           })}
         </div>

         <div className="p-4 bg-[#161b22]/50 border-t border-[#30363d] flex justify-center">
            <p className="text-[10px] text-[#8b949e] italic text-center leading-tight">
               Switch models to change conversation style and knowledge base.
            </p>
         </div>
      </div>
    </div>
  );
}
