import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, User, Mail, Check } from 'lucide-react';
import { useNotebookContext } from '../context/NotebookContext';
import { NeuronBackground } from '../components/NeuronBackground';

export const SignupPage: React.FC = () => {
  const { register } = useNotebookContext();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      await register(username, password, email || undefined);
      setSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try a different username.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070709] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Interactive Neural Canvas Background */}
      <NeuronBackground />

      {/* Decorative background glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none z-0" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none z-0" />

      <div className="w-full max-w-md bg-[#121318]/95 border border-[#2b2c2f] rounded-3xl shadow-2xl overflow-hidden z-10 relative">
        {success ? (
          <div className="p-8 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Check size={32} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Account Created!</h2>
              <p className="text-xs text-gray-400 mt-1">Ready to sync your notes.</p>
            </div>
            <p className="text-[10px] text-emerald-500 animate-pulse font-medium">Redirecting…</p>
          </div>
        ) : (
          <div className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#1e1f20] border border-[#2b2c2f] overflow-hidden flex items-center justify-center p-1.5 shrink-0 shadow-inner">
                <img src="/neuron.png" alt="FocalNeuron Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Create Account</h2>
                <p className="text-xs text-gray-400">Join FocalNeuron and sync everywhere</p>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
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

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs uppercase tracking-widest transition-colors cursor-pointer shadow-lg shadow-emerald-950/20 disabled:opacity-50 mt-4"
              >
                {loading ? 'Please wait…' : 'Sign Up'}
              </button>
            </form>

            <div className="mt-6 text-center text-xs text-gray-400">
              Already have an account?{' '}
              <Link to="/login" className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors">
                Sign in
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
