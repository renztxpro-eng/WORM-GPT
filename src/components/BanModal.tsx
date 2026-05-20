import React from 'react';
import { Lock } from 'lucide-react';

export default function BanModal({ ban, close }: { ban: { reason: string, until: string }, close: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#0d1117] border border-[#30363d] rounded-2xl w-full max-w-sm flex flex-col items-center shadow-2xl relative overflow-hidden p-8">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#f85149] via-[#8957e5] to-[#f85149]" />
        
         <div className="w-20 h-20 bg-[#f85149]/10 rounded-full flex items-center justify-center mb-6 border border-[#f85149]/20">
            <Lock className="w-10 h-10 text-[#f85149]" />
         </div>

         <h2 className="text-2xl font-bold text-[#f85149] mb-6 tracking-tight text-center">ACCOUNT BANNED</h2>
         
         <div className="w-full h-px bg-[#30363d]/50 mb-6" />

         <div className="w-full space-y-5">
            <div className="bg-[#161b22] p-4 rounded-xl border border-[#30363d]">
               <span className="text-[10px] text-[#8b949e] font-bold block mb-1 uppercase tracking-wider">Reason for Ban</span>
               <span className="text-sm text-[#e6edf3] leading-relaxed">{ban.reason}</span>
            </div>
            <div className="bg-[#161b22] p-4 rounded-xl border border-[#30363d]">
               <span className="text-[10px] text-[#8b949e] font-bold block mb-1 uppercase tracking-wider">Banned Until</span>
               <span className="text-sm font-bold text-[#d29922]">{ban.until}</span>
            </div>
         </div>

         <p className="text-xs text-[#8b949e] text-center mt-8 mb-6 leading-relaxed px-4">
            You cannot send messages or access chat features until the ban is lifted.
         </p>

         <button 
            onClick={close}
            className="bg-[#f85149] text-white rounded-xl w-full py-4 font-bold text-sm hover:bg-[#f85149]/90 transition-all shadow-lg shadow-[#f85149]/20"
         >
            I UNDERSTAND
         </button>
      </div>
    </div>
  );
}
