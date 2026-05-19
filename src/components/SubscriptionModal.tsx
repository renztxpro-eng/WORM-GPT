import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store';
import { toast } from 'sonner';
import { customPhpApi } from '../services/api';
import { ArrowLeft } from 'lucide-react';

export default function SubscriptionModal({ close }: any) {
  const store = useAppStore();
  const [plans, setPlans] = useState<any[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<'plans' | 'methods' | 'pay'>('plans');
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [selectedMethod, setSelectedMethod] = useState<any>(null);
  const [reference, setReference] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    customPhpApi('/api/get_price_list.php', null, 'GET').then((res: any) => {
      setPlans(res.plans || []);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, []);

  const loadPaymentMethods = (plan: any) => {
    setLoading(true);
    setSelectedPlan(plan);
    customPhpApi('/api/get_payment_methods.php', null, 'GET').then((res: any) => {
      setPaymentMethods(res.methods || []);
      setStep('methods');
      setLoading(false);
    }).catch(() => {
      setLoading(false);
      toast.error('Failed to load payment methods');
    });
  };

  const handlePay = () => {
    if (!reference) return toast.error('Please enter reference number');
    
    setSubmitting(true);
    customPhpApi('/api/submit_payment_request.php', {
      user_id: Number(store.user?.id),
      plan_id: selectedPlan.id,
      amount: selectedPlan.price,
      payment_method_id: selectedMethod.id,
      reference_number: reference,
      proof_image: ''
    }).then((res: any) => {
      setSubmitting(false);
      if (res.success) {
        toast.success('Payment request submitted! Admin will verify.');
        close();
      } else {
        toast.error(res.message || 'Failed to submit request');
      }
    }).catch(() => {
      setSubmitting(false);
      toast.error('Connection failed');
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-[#161b22] border border-[#30363d] rounded-2xl w-full max-w-sm p-6 flex flex-col relative max-h-[90vh] overflow-hidden pt-10">
         <button onClick={close} className="absolute top-4 right-4 text-[#8b949e]">✕</button>
         
         <div className="flex-1 overflow-y-auto w-full flex flex-col">
           {step === 'plans' && (
             <>
               <h2 className="text-xl font-bold mb-4 text-center shrink-0">Subscription Plans</h2>
               {loading && <div className="text-center py-10 text-[#8b949e] shrink-0">Loading plans...</div>}
               <div className="space-y-4">
                 {plans.map(p => (
                   <div key={p.id} className="bg-[#21262d] border border-[#30363d] rounded-xl p-4 flex flex-col items-center">
                      <h3 className="text-[#388bfd] font-bold text-lg mb-1">{p.name}</h3>
                      <div className="text-[#d29922] font-bold text-xl mb-2">₱{Number(p.price).toFixed(2)}</div>
                      <div className="text-xs text-[#8b949e] mb-1">📨 {p.daily_message_limit === 0 ? 'Unlimited messages/day' : `${p.daily_message_limit} messages/day`}</div>
                      <div className="text-xs text-[#8b949e] mb-4">⏰ {p.duration_days === 0 ? 'Lifetime access' : `${p.duration_days} days`}</div>
                      <button 
                        onClick={() => loadPaymentMethods(p)}
                        className="w-full bg-[#388bfd] text-white py-2.5 rounded-lg text-sm font-bold"
                      >
                        Subscribe Now
                      </button>
                   </div>
                 ))}
               </div>
             </>
           )}

           {step === 'methods' && (
             <>
               <div className="flex items-center mb-4 text-[#388bfd] font-bold shrink-0">
                 <button onClick={() => setStep('plans')} className="p-2"><ArrowLeft size={16} /></button>
                 <span className="flex-1 text-center pr-8">Payment Method</span>
               </div>
               
               <div className="text-center mb-4 shrink-0">
                 <div className="font-bold text-[#e6edf3]">{selectedPlan.name}</div>
                 <div className="text-[#d29922] font-bold">₱{Number(selectedPlan.price).toFixed(2)}</div>
               </div>

               {loading && <div className="text-center py-10 text-[#8b949e] shrink-0">Loading methods...</div>}
               <div className="space-y-4">
                 {paymentMethods.map(m => (
                   <div key={m.id} className="bg-[#21262d] border border-[#30363d] rounded-xl p-4 flex flex-col">
                      <h3 className="text-[#388bfd] font-bold text-[15px] mb-1">
                        {m.method_type === 'qr' ? '📱 ' : '🔗 '} {m.title}
                      </h3>
                      {m.description && <p className="text-xs text-[#8b949e] mt-1">{m.description}</p>}
                      {m.account_details && <p className="text-xs text-[#8b949e] mt-2">Account: {m.account_details}</p>}
                      <button 
                        onClick={() => { setSelectedMethod(m); setStep('pay'); }}
                        className="w-full bg-[#3fb950] text-white py-2 rounded-lg text-sm font-bold mt-3"
                      >
                        Pay with {m.title}
                      </button>
                   </div>
                 ))}
               </div>
             </>
           )}

           {step === 'pay' && (
             <>
               <div className="flex items-center mb-4 text-[#388bfd] font-bold shrink-0">
                 <button onClick={() => setStep('methods')} className="p-2"><ArrowLeft size={16} /></button>
                 <span className="flex-1 text-center pr-8">Pay with {selectedMethod.title}</span>
               </div>
               
               <div className="text-center mb-4 shrink-0 text-sm">
                 Amount: <span className="text-[#d29922] font-bold">₱{Number(selectedPlan.price).toFixed(2)}</span>
               </div>

               <div className="flex-1 p-2 bg-[#0d1117] rounded-xl border border-[#30363d] mb-4 flex flex-col items-center">
                 {selectedMethod.method_type === 'qr' && selectedMethod.qr_code_url ? (
                   <>
                     <div className="bg-white p-2 rounded-lg mb-2 inline-block">
                       <img src={selectedMethod.qr_code_url} alt="QR Code" className="w-48 h-48 object-contain" />
                     </div>
                     <p className="text-xs text-[#8b949e] text-center px-4">
                       1. Scan QR code <br/>
                       2. Send payment <br/>
                       3. Enter reference number below
                     </p>
                   </>
                 ) : (
                   <div className="flex flex-col items-center justify-center p-4 h-full text-center">
                     <p className="text-xs text-[#8b949e] mb-4">
                       You will be redirected to complete your payment. After payment, enter your reference number.
                     </p>
                     {selectedMethod.payment_link && (
                       <button onClick={() => window.open(selectedMethod.payment_link, '_blank')} className="px-4 py-2 bg-[#388bfd] rounded text-white text-xs">
                         Open Payment Link
                       </button>
                     )}
                   </div>
                 )}
               </div>

               <div className="shrink-0 space-y-3">
                 <input 
                   placeholder="Reference Number" 
                   value={reference} onChange={e => setReference(e.target.value)}
                   className="w-full bg-[#21262d] border border-[#30363d] rounded-lg p-3 text-sm focus:outline-none"
                 />
                 <button 
                   onClick={handlePay}
                   disabled={submitting}
                   className="w-full bg-[#388bfd] text-white py-3 rounded-lg text-sm font-bold disabled:opacity-50"
                 >
                   {submitting ? 'Submitting...' : 'Submit Payment Request'}
                 </button>
               </div>
             </>
           )}
         </div>
      </div>
    </div>
  );
}
