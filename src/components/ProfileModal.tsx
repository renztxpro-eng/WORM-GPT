import React, { useState, useRef } from 'react';
import { useAppStore } from '../store';
import { toast } from 'sonner';
import { api } from '../services/api';
import { Eye, EyeOff } from 'lucide-react';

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

export default function ProfileModal({ close }: any) {
  const store = useAppStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [profileForm, setProfileForm] = useState({
    fullname: store.user?.fullname || '',
    username: store.user?.username || '',
    email: store.user?.email || ''
  });
  
  const [passwordForm, setPasswordForm] = useState({
    current: '',
    newPass: '',
    confirm: ''
  });

  const [deleteForm, setDeleteForm] = useState({ password: '' });
  
  const [mode, setMode] = useState<'profile' | 'password' | 'delete'>('profile');

  const handleUpdateProfile = async () => {
    if (!profileForm.username || !profileForm.email) {
      return toast.error("Username and Email are required");
    }
    try {
      const res = await api.updateProfile(
        Number(store.user!.id), 
        store.user!.token, 
        profileForm.fullname, 
        profileForm.username, 
        profileForm.email
      );
      if (res.success) {
        store.updateUser({ ...store.user, ...profileForm });
        toast.success("Profile updated");
      } else {
        toast.error(res.message || "Update failed");
      }
    } catch (e) {
      toast.error("Connection failed");
    }
  };

  const handleChangePassword = async () => {
    if (!passwordForm.current || !passwordForm.newPass || !passwordForm.confirm) {
      return toast.error("All fields required");
    }
    if (passwordForm.newPass.length < 4) {
      return toast.error("Password must be at least 4 characters");
    }
    if (passwordForm.newPass !== passwordForm.confirm) {
      return toast.error("Passwords don't match");
    }

    try {
      const res = await api.changePassword(
        Number(store.user!.id), 
        store.user!.token, 
        passwordForm.current, 
        passwordForm.newPass
      );
      if (res.success) {
        toast.success("Password changed!");
        setMode('profile');
        setPasswordForm({ current: '', newPass: '', confirm: '' });
      } else {
        toast.error(res.message || "Failed");
      }
    } catch (e) {
      toast.error("Connection failed");
    }
  };

  const handleDeleteAccount = async () => {
    if (!deleteForm.password) return toast.error("Enter password");
    try {
      const res = await api.deleteAccount(
        Number(store.user!.id), 
        store.user!.token, 
        deleteForm.password
      );
      if (res.success) {
        store.logout();
        toast.success("Account deleted");
        close();
      } else {
        toast.error(res.message || "Failed");
      }
    } catch (e) {
      toast.error("Connection failed");
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('user_id', store.user!.id);
    formData.append('token', store.user!.token);
    formData.append('avatar', file, 'avatar.jpg');

    try {
      const response = await fetch('/api/proxy/php/upload_avatar.php', {
        method: 'POST',
        body: formData,
      });
      const result = await response.json();
      
      if (result.success) {
        store.updateUser({ ...store.user, avatarUrl: result.avatar_url });
        toast.success("Profile picture updated!");
      } else {
        toast.error("Upload failed");
      }
    } catch (error) {
      toast.error("Upload failed");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={close}>
      <div 
        className="bg-[#0d1117] border border-[#30363d] rounded-2xl w-full max-w-sm flex flex-col relative max-h-[90vh] overflow-hidden shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
         <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#388bfd] via-[#8957e5] to-[#388bfd]" />
         
         <button onClick={close} className="absolute top-4 right-4 text-[#8b949e] hover:text-white transition-colors z-10">✕</button>
         
         <div className="overflow-y-auto p-6 flex flex-col pt-10">
           {mode === 'profile' && (
             <>
               <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#e6edf3] to-[#8b949e] mb-6 text-center">Identity Details</h2>
               
               <div className="flex flex-col items-center mb-8 relative">
                 <div className="relative group cursor-pointer p-1 rounded-full bg-gradient-to-tr from-[#388bfd] to-[#8957e5]" onClick={() => fileInputRef.current?.click()}>
                   <div className="w-20 h-20 rounded-full border-2 border-[#0d1117] overflow-hidden bg-[#161b22]">
                     <img 
                      src={store.user?.avatarUrl || "https://my-angge.x10.mx/uploads/blue.jpg"} 
                      alt="Profile" 
                      className="w-full h-full object-cover" 
                     />
                   </div>
                   <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                     <span className="text-[10px] text-white font-bold uppercase tracking-widest text-center px-1">Change<br/>Photo</span>
                   </div>
                 </div>
                 <input
                   type="file"
                   ref={fileInputRef}
                   className="hidden"
                   accept="image/*"
                   onChange={handleAvatarChange}
                 />
                 <div className="mt-2 px-2 py-0.5 rounded-full bg-[#388bfd]/10 border border-[#388bfd]/20 text-[10px] font-bold text-[#388bfd]">
                    {store.user?.username.toUpperCase()}
                 </div>
               </div>

               <div className="w-full space-y-4">
                  <div className="bg-[#161b22]/50 p-1 rounded-xl border border-[#30363d]/50">
                     <label className="text-[10px] font-bold text-[#8b949e] px-3 pt-2 block uppercase tracking-wider">Full Name</label>
                     <input className="w-full bg-transparent p-3 pt-1 text-sm focus:outline-none text-[#e6edf3]" value={profileForm.fullname} onChange={e => setProfileForm({...profileForm, fullname: e.target.value})} />
                  </div>
                  <div className="bg-[#161b22]/50 p-1 rounded-xl border border-[#30363d]/50">
                     <label className="text-[10px] font-bold text-[#8b949e] px-3 pt-2 block uppercase tracking-wider">Username</label>
                     <input className="w-full bg-transparent p-3 pt-1 text-sm focus:outline-none text-[#e6edf3]" value={profileForm.username} onChange={e => setProfileForm({...profileForm, username: e.target.value})} />
                  </div>
                  <div className="bg-[#161b22]/50 p-1 rounded-xl border border-[#30363d]/50">
                     <label className="text-[10px] font-bold text-[#8b949e] px-3 pt-2 block uppercase tracking-wider">Email Address</label>
                     <input className="w-full bg-transparent p-3 pt-1 text-sm focus:outline-none text-[#e6edf3]" value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})} type="email" />
                  </div>
               </div>

               <div className="mt-8 flex flex-col items-center space-y-4">
                   <button onClick={() => setMode('password')} className="text-xs font-bold text-[#388bfd] hover:text-[#388bfd]/80 transition-colors uppercase tracking-widest">Change Password</button>
                   <button onClick={handleUpdateProfile} className="bg-[#388bfd] text-white w-full rounded-xl py-3.5 font-bold text-sm shadow-lg shadow-[#388bfd]/20 hover:bg-[#388bfd]/90 transition-all active:scale-[0.98]">COMMIT CHANGES</button>
                   
                   <div className="w-full border-t border-[#30363d]/50 pt-4 flex justify-center">
                       <button className="text-[10px] font-bold text-[#f85149] uppercase tracking-widest hover:underline" onClick={() => setMode('delete')}>Delete Identity</button>
                   </div>
               </div>
             </>
           )}

           {mode === 'password' && (
             <>
               <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#e6edf3] to-[#8b949e] mb-6 text-center">Security Access</h2>
               <div className="w-full space-y-4 mb-8">
                  <PasswordInput placeholder="Current Secret" value={passwordForm.current} onChange={(e: any) => setPasswordForm({...passwordForm, current: e.target.value})} />
                  <PasswordInput placeholder="New Secret" value={passwordForm.newPass} onChange={(e: any) => setPasswordForm({...passwordForm, newPass: e.target.value})} />
                  <PasswordInput placeholder="Verify New Secret" value={passwordForm.confirm} onChange={(e: any) => setPasswordForm({...passwordForm, confirm: e.target.value})} />
               </div>
               
               <button onClick={handleChangePassword} className="bg-[#388bfd] text-white w-full rounded-xl py-3.5 font-bold text-sm shadow-lg shadow-[#388bfd]/20 mb-4 transition-all active:scale-[0.98]">UPDATE SECURITY</button>
               <button onClick={() => setMode('profile')} className="text-[#8b949e] text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors">Abourt & Return</button>
             </>
           )}

           {mode === 'delete' && (
             <>
               <h2 className="text-2xl font-bold text-[#f85149] mb-4 text-center tracking-tight">TERMINATE ACCOUNT</h2>
               <p className="text-sm text-[#8b949e] mb-8 text-center leading-relaxed px-2">
                  Warning: Self-destruct sequence will permanently erase all metadata associated with this identity.
               </p>
               <div className="w-full space-y-4 mb-8">
                  <PasswordInput placeholder="Confirm Identity with Password" value={deleteForm.password} onChange={(e: any) => setDeleteForm({...deleteForm, password: e.target.value})} />
               </div>
               
               <button onClick={handleDeleteAccount} className="bg-[#f85149] text-white w-full rounded-xl py-3.5 font-bold text-sm shadow-lg shadow-[#f85149]/20 mb-4 transition-all active:scale-[0.98]">CONFIRM TERMINATION</button>
               <button onClick={() => setMode('profile')} className="text-[#8b949e] text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors">Abort & Return</button>
             </>
           )}
        </div>
      </div>
    </div>
  );
}

