import React from 'react';
import { Lock } from 'lucide-react';

export default function BanModal({ ban, close }: { ban: { reason: string, until: string }, close: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
      <div className="bg-[#161b22] border border-[#30363d] rounded-2xl w-full max-w-sm p-8 flex flex-col items-center shadow-2xl">
         <Lock className="w-16 h-16 text-[#f85149] mb-4" />
         <h2 className="text-xl font-bold text-[#f85149] mb-6 tracking-wide">ACCOUNT BANNED</h2>
         
         <div className="w-full h-px bg-[#30363d] mb-6" />

         <div className="w-full space-y-4 text-center">
            <div>
               <span className="text-[12px] text-[#8b949e] font-bold block mb-1">■ REASON</span>
               <span className="text-sm text-[#e6edf3]">{ban.reason}</span>
            </div>
            <div>
               <span className="text-[12px] text-[#8b949e] font-bold block mb-1">BANNED UNTIL</span>
               <span className="text-sm font-bold text-[#d29922]">{ban.until}</span>
            </div>
         </div>

         <p className="text-xs text-[#8b949e] text-center mt-8 mb-6 leading-relaxed">
            You cannot send messages or access chat features until the ban is lifted.
         </p>

         <button 
            onClick={close}
            className="bg-[#f85149] text-white rounded-xl w-full py-4 font-bold text-sm hover:opacity-90 transition-opacity"
         >
            I UNDERSTAND
         </button>
      </div>
    </div>
  );
}
