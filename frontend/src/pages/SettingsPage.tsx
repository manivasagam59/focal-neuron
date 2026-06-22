import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotebookContext } from '../context/NotebookContext';
import { motion } from 'framer-motion';
import { 
  User as UserIcon, 
  Mail, 
  Lock, 
  Check, 
  AlertCircle, 
  ArrowLeft,
  ShieldCheck,
  UploadCloud,
  Loader2
} from 'lucide-react';
import { getFullUrl } from '../service/apiInstance';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateProfile, uploadAvatar } = useNotebookContext();

  const [username, setUsername] = useState(user?.username ?? '');
  const [email, setEmail] = useState(user?.email ?? '');

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status indicators
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setUsername(user.username);
      setEmail(user.email ?? '');
    }
  }, [user]);

  if (!user) return null;

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase();
    const allowedExtensions = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'jfif'];
    const isImage = file.type.startsWith('image/') || (extension && allowedExtensions.includes(extension));

    if (!isImage) {
      setError('Please select a valid image file (PNG, JPG, GIF, WEBP).');
      e.target.value = '';
      return;
    }

    setUploadingAvatar(true);
    setSuccess(null);
    setError(null);

    try {
      await uploadAvatar(file);
      setSuccess('Avatar uploaded successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err?.message || 'Failed to upload avatar.');
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(null);
    setError(null);

    // Basic password checks if they are attempting to change it
    if (newPassword || confirmPassword) {
      if (!currentPassword) {
        setError('Current password is required to change password.');
        setLoading(false);
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('New passwords do not match.');
        setLoading(false);
        return;
      }
      if (newPassword.length < 6) {
        setError('New password must be at least 6 characters.');
        setLoading(false);
        return;
      }
    }

    try {
      await updateProfile({
        username: username !== user.username ? username : undefined,
        email: email !== user.email ? email : undefined,
        current_password: newPassword ? currentPassword : undefined,
        new_password: newPassword ? newPassword : undefined,
      });

      // Clear password fields
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(null), 4000);
    } catch (err: any) {
      setError(err?.message || 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0e0e11] custom-scrollbar">
      <div className="max-w-2xl mx-auto px-4 py-10">
        
        {/* Header Navigation */}
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-[#1e1f20] rounded-xl text-gray-400 hover:text-white transition-colors cursor-pointer shrink-0 border border-[#2b2c2f]"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-xl font-extrabold text-white leading-tight">Account Settings</h1>
            <p className="text-xs text-gray-500 mt-0.5">Customize your personal profile, upload avatar, and credentials</p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="bg-[#131318] border border-[#2b2c2f] rounded-3xl p-6 md:p-8 space-y-8"
        >
          {/* Centered Avatar Profile Section */}
          <div className="flex flex-col items-center justify-center text-center space-y-4 pb-6 border-b border-[#1e1f20]">
            <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
              {/* Profile Image View */}
              {user.avatar && (user.avatar.startsWith('/') || user.avatar.startsWith('http')) ? (
                <div className="w-20 h-20 rounded-3xl overflow-hidden border border-white/10 shadow-xl relative transition-all duration-300 group-hover:scale-105">
                  <img 
                    src={getFullUrl(user.avatar)} 
                    alt="User Avatar" 
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-emerald-600 to-cyan-500 flex items-center justify-center font-semibold text-white text-4xl shadow-xl border border-white/10 transition-all duration-300 group-hover:scale-105">
                  {username ? username[0].toUpperCase() : 'U'}
                </div>
              )}

              {/* Uploading Overlay */}
              {uploadingAvatar && (
                <div className="absolute inset-0 bg-[#0e0e11]/80 rounded-3xl flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
                </div>
              )}

            </div>

            {/* Hidden Input file selection */}
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleAvatarChange} 
            />


            {/* Upload details instructions */}
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={handleAvatarClick}
                disabled={uploadingAvatar}
                className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-5 py-2.5 rounded-xl hover:bg-emerald-500/25 transition-all cursor-pointer"
              >
                <UploadCloud size={14} />
                {uploadingAvatar ? 'Uploading...' : 'Upload Image'}
              </button>
              <p className="text-[10px] text-gray-500">
                PNG, JPG or GIF. Max 5MB.
              </p>
            </div>
          </div>

          {/* Edit form vertical layout */}
          <form onSubmit={handleProfileSubmit} className="space-y-6">
            
            {/* Profile info section */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 border-b border-[#1e1f20] pb-2">
                Profile Details
              </h3>

              {/* Username Input */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Username
                </label>
                <div className="relative flex items-center bg-[#0e0e11] border border-[#2b2c2f] focus-within:border-emerald-500 rounded-2xl px-4 py-3 transition-all">
                  <UserIcon size={14} className="text-gray-500 shrink-0 mr-3" />
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value.replace(/\s/g, ''))}
                    className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none"
                    required
                  />
                </div>
              </div>

              {/* Email Input */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Email Address
                </label>
                <div className="relative flex items-center bg-[#0e0e11] border border-[#2b2c2f] focus-within:border-emerald-500 rounded-2xl px-4 py-3 transition-all">
                  <Mail size={14} className="text-gray-500 shrink-0 mr-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Password updating section */}
            <div className="space-y-4 pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 border-b border-[#1e1f20] pb-2 flex items-center gap-1.5">
                <ShieldCheck size={14} /> Security Credentials
              </h3>
              <p className="text-[10px] text-gray-500">Leave password fields blank if you do not wish to modify them</p>

              {/* Current password */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Current Password
                </label>
                <div className="relative flex items-center bg-[#0e0e11] border border-[#2b2c2f] focus-within:border-emerald-500 rounded-2xl px-4 py-3 transition-all">
                  <Lock size={14} className="text-gray-500 shrink-0 mr-3" />
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="flex-1 bg-transparent text-sm text-white placeholder-gray-700 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* New password */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    New Password
                  </label>
                  <div className="relative flex items-center bg-[#0e0e11] border border-[#2b2c2f] focus-within:border-emerald-500 rounded-2xl px-4 py-3 transition-all">
                    <Lock size={14} className="text-gray-500 shrink-0 mr-3" />
                    <input
                      type="password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="flex-1 bg-transparent text-sm text-white placeholder-gray-700 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Confirm password */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative flex items-center bg-[#0e0e11] border border-[#2b2c2f] focus-within:border-emerald-500 rounded-2xl px-4 py-3 transition-all">
                    <Lock size={14} className="text-gray-500 shrink-0 mr-3" />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="flex-1 bg-transparent text-sm text-white placeholder-gray-700 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Success / Error notification */}
            {success && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#0e1f18] border border-emerald-500/30 text-emerald-400 text-xs font-semibold px-4 py-3 rounded-2xl flex items-center gap-2"
              >
                <Check size={14} /> {success}
              </motion.div>
            )}

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#1f0e0e] border border-red-500/30 text-red-400 text-xs font-semibold px-4 py-3 rounded-2xl flex items-center gap-2"
              >
                <AlertCircle size={14} /> {error}
              </motion.div>
            )}

            {/* Submit Buttons */}
            <div className="flex items-center justify-end gap-3 pt-6 border-t border-[#1e1f20]">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-5 py-3 text-xs font-bold text-gray-400 hover:text-white transition-colors cursor-pointer hover:bg-[#1c1d22] rounded-2xl"
              >
                Discard
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-2xl transition-all cursor-pointer shadow-lg shadow-emerald-950/20"
              >
                {loading ? 'Saving Changes...' : 'Save Settings'}
              </button>
            </div>

          </form>
        </motion.div>

      </div>
    </div>
  );
};
