import React, { useState, useRef } from 'react';
import { useAppStore } from '../store';
import { api } from '../services/api';
import { toast } from 'sonner';
import { Eye, EyeOff, Image as ImageIcon } from 'lucide-react';

function PasswordInput({ value, onChange, placeholder, className }: any) {
  const [show, setShow] = useState(false);
  return (
    <div className={`relative ${className || ''}`}>
      <input 
        className="w-full bg-[#21262d] border border-[#30363d] rounded-lg p-3 text-sm focus:outline-none pr-10" 
        placeholder={placeholder} 
        type={show ? "text" : "password"}
        value={value} 
        onChange={onChange}
      />
      <button 
        type="button" 
        onClick={() => setShow(!show)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8b949e] hover:text-[#e6edf3]"
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

export default function AuthModal({ mode, setMode, close }: any) {
  const store = useAppStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loginForm, setLoginForm] = useState({ login: '', password: '' });
  const [regForm, setRegForm] = useState({ fullname: '', username: '', email: '', password: '', confirm: '' });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>('');
  
  const [forgotForm, setForgotForm] = useState({ email: '' });
  const [resetForm, setResetForm] = useState({ code: '', newPassword: '', confirm: '' });

  const handleLogin = async () => {
    try {
      const res = await api.login(loginForm.login, loginForm.password);
      if (res.success) {
        store.login({
          id: String(res.user_id),
          token: res.token,
          username: res.username,
          email: res.email,
          fullname: res.fullname || '',
          avatarUrl: res.avatar_url || ''
        });
        toast.success(`Welcome back, ${res.username}!`);
        close();
      } else {
        toast.error(res.message || "Login failed");
      }
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setAvatarPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleRegister = async () => {
    if (regForm.username.trim() === '' || regForm.email.trim() === '' || regForm.password.trim() === '') {
      return toast.error("Username, Email, and Password are required");
    }
    if (regForm.password !== regForm.confirm) return toast.error("Passwords don't match");
    
    try {
      const res = await api.register(regForm.fullname, regForm.username, regForm.email, regForm.password);
      console.log('Register response:', res);
      
      if (res.success) {
        let finalAvatarUrl = '';
        
        if (avatarFile) {
          try {
            const formData = new FormData();
            formData.append('user_id', String(res.user_id));
            formData.append('token', res.token);
            formData.append('avatar', avatarFile, 'avatar.jpg');
            
            const uploadRes = await fetch('/api/proxy/php/upload_avatar.php', {
              method: 'POST',
              body: formData,
            });
            const uploadResult = await uploadRes.json();
            if (uploadResult.success) {
              finalAvatarUrl = uploadResult.avatar_url;
            }
          } catch (e) {
            console.error('Avatar upload failed', e);
          }
        }
        
        store.login({
          id: String(res.user_id),
          token: res.token,
          username: res.username || regForm.username,
          email: res.email || regForm.email,
          fullname: res.fullname || regForm.fullname || '',
          avatarUrl: finalAvatarUrl
        });
        toast.success(`Welcome, ${res.username || regForm.username}!`);
        close();
      } else {
        toast.error(res.message || "Registration failed");
      }
    } catch (e: any) {
      console.error('Register error:', e);
      toast.error(e.message || "Connection failed");
    }
  };

  const handleForgot = async () => {
    if (!forgotForm.email) return toast.error("Please enter your email");
    try {
       const res = await api.requestPasswordReset(forgotForm.email);
       if (res.success) {
         setResetForm(prev => ({ ...prev, code: res.reset_token || '' }));
         
         toast(
           <div className="flex flex-col gap-2">
             <div className="font-bold">Reset Code Generated</div>
             <div className="text-sm">Your reset code is:</div>
             <div className="bg-black/50 p-2 rounded text-center font-mono font-bold tracking-widest">{res.reset_token}</div>
             <div className="text-xs text-[#8b949e]">Use this code to reset your password.</div>
           </div>,
           { duration: 10000 }
         );
         
         setMode('reset');
       } else {
         toast.error(res.message || "Email not found");
       }
    } catch (e: any) {
       toast.error("Connection failed");
    }
  };

  const handleReset = async () => {
    if (!resetForm.code || !resetForm.newPassword || !resetForm.confirm) {
      return toast.error("All fields required");
    }
    if (resetForm.newPassword.length < 4) {
      return toast.error("Password must be at least 4 characters");
    }
    if (resetForm.newPassword !== resetForm.confirm) {
      return toast.error("Passwords don't match");
    }
    try {
      const res = await api.confirmPasswordReset(forgotForm.email, resetForm.code, resetForm.newPassword);
      if (res.success) {
        toast.success("Password reset! Please login.");
        setMode('login');
      } else {
        toast.error(res.message || "Reset failed");
      }
    } catch (e: any) {
      toast.error("Connection failed");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div 
        className="bg-[#0d1117] border border-[#30363d] rounded-2xl w-full max-w-sm flex flex-col relative max-h-[90vh] overflow-hidden shadow-2xl"
      >
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#388bfd] via-[#8957e5] to-[#388bfd]" />
        
        <div className="overflow-y-auto p-6 flex flex-col pt-8">
          {mode === 'login' && (
            <>
              <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#e6edf3] to-[#8b949e] mb-6 text-center">Sign In</h2>
              <input 
                className="bg-[#161b22] border border-[#30363d] rounded-lg p-3 text-sm mb-3 focus:outline-none focus:border-[#388bfd]/50 transition-colors" 
                placeholder="Username or Email" 
                value={loginForm.login} onChange={e => setLoginForm({...loginForm, login: e.target.value})}
              />
              <PasswordInput 
                placeholder="Password"
                value={loginForm.password} 
                onChange={(e: any) => setLoginForm({...loginForm, password: e.target.value})}
                className="mb-2"
              />
              <div className="flex justify-end mb-6">
                 <button className="text-xs text-[#388bfd] hover:underline" onClick={() => setMode('forgot')}>Forgot Password?</button>
              </div>
              <button onClick={handleLogin} className="bg-[#388bfd] text-white rounded-lg py-3 font-bold text-sm mb-3 hover:bg-[#388bfd]/90 transition shadow-lg shadow-[#388bfd]/20">Sign In</button>
              <button onClick={() => setMode('register')} className="bg-transparent border border-[#8957E5]/50 text-[#8b949e] hover:text-[#e6edf3] hover:border-[#8957E5] rounded-lg py-3 font-bold text-sm mb-3 transition">Create Account</button>
            </>
          )}

          {mode === 'register' && (
            <>
              <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#e6edf3] to-[#8b949e] mb-6 text-center">Create Account</h2>
              
              <div className="flex flex-col items-center mb-6">
                <div 
                  className="relative group cursor-pointer w-20 h-20 rounded-full border-2 border-[#30363d] overflow-hidden bg-[#161b22] flex items-center justify-center p-0.5"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center bg-[#0d1117]">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Avatar Preview" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-[#8b949e]" />
                    )}
                  </div>
                  <div className="absolute inset-0 bg-black/50 rounded-full items-center justify-center hidden group-hover:flex">
                    <span className="text-[10px] text-white text-center font-medium">Upload<br/>Photo</span>
                  </div>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleAvatarChange}
                />
              </div>

              <input className="w-full bg-[#161b22] border border-[#30363d] rounded-lg p-3 text-sm mb-3 focus:outline-none focus:border-[#388bfd]/50 transition-colors" placeholder="Full Name (optional)" value={regForm.fullname} onChange={e => setRegForm({...regForm, fullname: e.target.value})} />
              <input className="w-full bg-[#161b22] border border-[#30363d] rounded-lg p-3 text-sm mb-3 focus:outline-none focus:border-[#388bfd]/50 transition-colors" placeholder="Username *" value={regForm.username} onChange={e => setRegForm({...regForm, username: e.target.value})} />
              <input className="w-full bg-[#161b22] border border-[#30363d] rounded-lg p-3 text-sm mb-3 focus:outline-none focus:border-[#388bfd]/50 transition-colors" placeholder="Email *" value={regForm.email} onChange={e => setRegForm({...regForm, email: e.target.value})} type="email" />
              <PasswordInput 
                placeholder="Password *"
                value={regForm.password}
                onChange={(e: any) => setRegForm({...regForm, password: e.target.value})}
                className="mb-3"
              />
              <PasswordInput 
                placeholder="Confirm Password *"
                value={regForm.confirm}
                onChange={(e: any) => setRegForm({...regForm, confirm: e.target.value})}
                className="mb-6"
              />
              <button onClick={handleRegister} className="bg-[#8957E5] text-white rounded-lg py-3 font-bold text-sm mb-3 hover:bg-[#8957E5]/90 transition shadow-lg shadow-[#8957e5]/20">Create Account</button>
              <button onClick={() => setMode('login')} className="text-[#8b949e] text-xs hover:text-white transition">Back to Login</button>
            </>
          )}

          {mode === 'forgot' && (
            <>
              <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#e6edf3] to-[#8b949e] mb-4 text-center">Reset</h2>
              <p className="text-xs text-[#8b949e] mb-6 text-center leading-relaxed">
                Enter your email address. A reset code will be generated.
              </p>
              <input 
                className="bg-[#161b22] border border-[#30363d] rounded-lg p-3 text-sm mb-6 focus:outline-none focus:border-[#388bfd]/50 transition-colors" 
                placeholder="Email Address" type="email"
                value={forgotForm.email} onChange={e => setForgotForm({...forgotForm, email: e.target.value})}
              />
              <button onClick={handleForgot} className="bg-[#388bfd] text-white rounded-lg py-3 font-bold text-sm mb-3 shadow-lg shadow-[#388bfd]/20 transition active:scale-95">Generate Reset Code</button>
              <button onClick={() => setMode('login')} className="text-[#8b949e] text-xs hover:text-white">Back to Login</button>
            </>
          )}

          {mode === 'reset' && (
            <>
              <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#e6edf3] to-[#8b949e] mb-4 text-center">New Password</h2>
              <p className="text-xs text-[#8b949e] mb-6 text-center leading-relaxed font-mono">
                CODE: {resetForm.code}
              </p>
              <input 
                className="bg-[#161b22] border border-[#30363d] rounded-lg p-3 text-sm mb-3 focus:outline-none font-mono focus:border-[#388bfd]/50" 
                placeholder="Reset Code" 
                value={resetForm.code} onChange={e => setResetForm({...resetForm, code: e.target.value})}
              />
              <PasswordInput 
                placeholder="New Password"
                value={resetForm.newPassword}
                onChange={(e: any) => setResetForm({...resetForm, newPassword: e.target.value})}
                className="mb-3"
              />
              <PasswordInput 
                placeholder="Confirm Password"
                value={resetForm.confirm}
                onChange={(e: any) => setResetForm({...resetForm, confirm: e.target.value})}
                className="mb-6"
              />
              <button onClick={handleReset} className="bg-[#388bfd] text-white rounded-lg py-3 font-bold text-sm mb-3 hover:bg-[#388bfd]/90 transition shadow-lg shadow-[#388bfd]/20">Reset Password</button>
              <button onClick={() => setMode('forgot')} className="text-[#8b949e] text-xs hover:text-white transition">Back</button>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
