import React, { useState } from 'react';
import { X, Lock, User, Mail, Sparkles, Check } from 'lucide-react';
import { useNotebookContext } from '../context/NotebookContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { login, register } = useNotebookContext();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      if (tab === 'login') {
        await login(username, password);
      } else {
        await register(username, password, email || undefined);
      }
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
        // Clear state
        setUsername('');
        setPassword('');
        setEmail('');
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-[#070709]/75 backdrop-blur-md fade-anim"
        onClick={onClose}
      />
      
      {/* Modal Card */}
      <div className="w-full max-w-md bg-[#121318]/95 border border-[#2b2c2f] rounded-3xl shadow-2xl overflow-hidden z-10 modal-anim relative">
        {/* Decorative background glow */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-gray-500 hover:text-white rounded-xl hover:bg-[#1e1f20] transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        {success ? (
          <div className="p-8 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Check size={32} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Success!</h2>
              <p className="text-xs text-gray-400 mt-1">
                {tab === 'login' ? 'Successfully logged in.' : 'Account registered successfully.'}
              </p>
            </div>
            <p className="text-[10px] text-emerald-500 animate-pulse font-medium">Syncing study station data…</p>
          </div>
        ) : (
          <div className="p-8">
            {/* Header */}
            <div className="flex items-center gap-2 mb-6">
              <div className="p-1.5 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                <Sparkles size={18} className="text-emerald-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Study Station Sync</h2>
                <p className="text-xs text-gray-400">Save notes to the cloud database</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-2 bg-[#1c1d22] border border-[#2b2c2f] rounded-2xl p-1 gap-1 mb-6">
              <button
                type="button"
                onClick={() => { setTab('login'); setError(''); }}
                className={`py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  tab === 'login' ? 'bg-[#28292a] text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setTab('register'); setError(''); }}
                className={`py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  tab === 'register' ? 'bg-[#28292a] text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl font-medium">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Username */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Username</label>
                <div className="relative flex items-center">
                  <User size={14} className="absolute left-4 text-gray-500" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="Enter username"
                    className="w-full bg-[#1e1f20] border border-[#3c4043] focus:border-emerald-500 rounded-2xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none placeholder-gray-600 transition-all"
                  />
                </div>
              </div>

              {/* Email (Register only) */}
              {tab === 'register' && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Email (Optional)</label>
                  <div className="relative flex items-center">
                    <Mail size={14} className="absolute left-4 text-gray-500" />
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="Enter email address"
                      className="w-full bg-[#1e1f20] border border-[#3c4043] focus:border-emerald-500 rounded-2xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none placeholder-gray-600 transition-all"
                    />
                  </div>
                </div>
              )}

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Password</label>
                <div className="relative flex items-center">
                  <Lock size={14} className="absolute left-4 text-gray-500" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#1e1f20] border border-[#3c4043] focus:border-emerald-500 rounded-2xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none placeholder-gray-600 transition-all"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs uppercase tracking-widest transition-colors cursor-pointer shadow-lg shadow-emerald-950/20 disabled:opacity-50 mt-4"
              >
                {loading ? 'Please wait…' : tab === 'login' ? 'Sign In' : 'Register & Sync'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
