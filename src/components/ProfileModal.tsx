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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-[#161b22] border border-[#30363d] rounded-2xl w-full max-w-sm p-6 flex flex-col relative max-h-[90vh] overflow-y-auto pt-10">
         <button onClick={close} className="absolute top-4 right-4 text-[#8b949e]">✕</button>
         
         {mode === 'profile' && (
           <>
             <h2 className="text-xl font-bold mb-6 text-center">Profile Settings</h2>
             
             <div className="flex flex-col items-center mb-6">
               <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                 <img 
                  src={store.user?.avatarUrl || "https://my-angge.x10.mx/uploads/blue.jpg"} 
                  alt="Profile" 
                  className="w-20 h-20 rounded-full border-2 border-[#30363d] object-cover p-1" 
                 />
                 <div className="absolute inset-0 bg-black/50 rounded-full w-20 h-20 items-center justify-center hidden group-hover:flex">
                   <span className="text-xs text-white p-2 text-center">Change Photo</span>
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

             <div className="w-full space-y-4">
                <div>
                   <label className="text-xs text-[#8b949e] px-1 block mb-1">Full Name</label>
                   <input className="w-full bg-[#21262d] border border-[#30363d] rounded-lg p-3 text-sm focus:outline-none" value={profileForm.fullname} onChange={e => setProfileForm({...profileForm, fullname: e.target.value})} />
                </div>
                <div>
                   <label className="text-xs text-[#8b949e] px-1 block mb-1">Username</label>
                   <input className="w-full bg-[#21262d] border border-[#30363d] rounded-lg p-3 text-sm focus:outline-none" value={profileForm.username} onChange={e => setProfileForm({...profileForm, username: e.target.value})} />
                </div>
                <div>
                   <label className="text-xs text-[#8b949e] px-1 block mb-1">Email</label>
                   <input className="w-full bg-[#21262d] border border-[#30363d] rounded-lg p-3 text-sm focus:outline-none" value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})} type="email" />
                </div>
             </div>

             <div className="mt-6 flex flex-col items-center space-y-4">
                 <button onClick={() => setMode('password')} className="text-sm font-medium text-[#388bfd] hover:underline">Change Password</button>
                 <button onClick={handleUpdateProfile} className="bg-[#388bfd] text-white w-full rounded-lg py-3 font-bold text-sm">Save Changes</button>
                 
                 <div className="w-full border-t border-[#30363d] pt-4 flex justify-center">
                     <button className="text-sm text-[#f85149]" onClick={() => setMode('delete')}>Delete Account</button>
                 </div>
             </div>
           </>
         )}

         {mode === 'password' && (
           <>
             <h2 className="text-xl font-bold mb-6 text-center">Change Password</h2>
             <div className="w-full space-y-4 mb-6">
                <PasswordInput placeholder="Current Password" value={passwordForm.current} onChange={(e: any) => setPasswordForm({...passwordForm, current: e.target.value})} />
                <PasswordInput placeholder="New Password" value={passwordForm.newPass} onChange={(e: any) => setPasswordForm({...passwordForm, newPass: e.target.value})} />
                <PasswordInput placeholder="Confirm New Password" value={passwordForm.confirm} onChange={(e: any) => setPasswordForm({...passwordForm, confirm: e.target.value})} />
             </div>
             
             <button onClick={handleChangePassword} className="bg-[#388bfd] text-white w-full rounded-lg py-3 font-bold text-sm mb-3">Update</button>
             <button onClick={() => setMode('profile')} className="text-[#8b949e] text-xs">Back to Profile</button>
           </>
         )}

         {mode === 'delete' && (
           <>
             <h2 className="text-xl font-bold mb-4 text-center text-[#f85149]">Delete Account</h2>
             <p className="text-sm text-[#8b949e] mb-6 text-center leading-relaxed">Are you sure you want to permanently delete your account? All your data will be removed.</p>
             <div className="w-full space-y-4 mb-6">
                <PasswordInput placeholder="Enter your password" value={deleteForm.password} onChange={(e: any) => setDeleteForm({...deleteForm, password: e.target.value})} />
             </div>
             
             <button onClick={handleDeleteAccount} className="bg-[#f85149] text-white w-full rounded-lg py-3 font-bold text-sm mb-3">Confirm Delete</button>
             <button onClick={() => setMode('profile')} className="text-[#8b949e] text-xs">Cancel</button>
           </>
         )}
      </div>
    </div>
  );
}

