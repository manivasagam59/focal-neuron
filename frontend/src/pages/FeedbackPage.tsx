import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare, Bug, Send, Sparkles, AlertTriangle,
  HelpCircle, ChevronLeft, ShieldCheck, Upload, Trash2,
  FileText, Check, Paperclip, Terminal, Lightbulb
} from 'lucide-react';
import { useNotebookContext } from '../context/NotebookContext';

interface FeedbackLog {
  id: string;
  type: 'bug' | 'feature' | 'feedback';
  subject: string;
  severity: 'low' | 'medium' | 'high';
  description: string;
  date: string;
  ticketId: string;
  attachmentsCount: number;
}

export const FeedbackPage: React.FC = () => {
  const { setPageTitle } = useNotebookContext();
  const navigate = useNavigate();

  // Set page title
  useEffect(() => {
    setPageTitle("Feedback & System Diagnostics");
  }, [setPageTitle]);

  // Form states
  const [type, setType] = useState<'bug' | 'feature' | 'feedback'>('bug');
  const [subject, setSubject] = useState('');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high'>('medium');
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<{ name: string; size: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [generatedTicketId, setGeneratedTicketId] = useState('');

  // Logs of previous submissions
  const [feedbackLogs, setFeedbackLogs] = useState<FeedbackLog[]>(() => {
    const saved = localStorage.getItem('fn_feedback_logs');
    return saved ? JSON.parse(saved) : [
      { id: 'fb_1', type: 'feature', subject: 'Integrate Indian Slab Tax in Wealth dashboard', severity: 'low', description: 'Requesting a quick Indian CGST/SGST estimator slab directly inside reports dashboard.', date: '2026-05-28', ticketId: 'FN-TKT-9204', attachmentsCount: 0 },
      { id: 'fb_2', type: 'bug', subject: 'Vite TS Fast-Refresh compilation error on Account import', severity: 'high', description: 'Pure TS imports without type specifier cause compiler failures in Dev. Need to convert to type imports.', date: '2026-05-29', ticketId: 'FN-TKT-3184', attachmentsCount: 1 }
    ];
  });

  useEffect(() => {
    localStorage.setItem('fn_feedback_logs', JSON.stringify(feedbackLogs));
  }, [feedbackLogs]);

  // File uploading mock handler
  const handleFileUploadMock = () => {
    const mockFiles = [
      { name: 'console_diagnostics_trace.log', size: '24 KB' },
      { name: 'dashboard_error_snapshot.png', size: '890 KB' },
      { name: 'layout_misalignment_viewport.jpg', size: '1.2 MB' }
    ];
    // pick one random mock file
    const randomFile = mockFiles[Math.floor(Math.random() * mockFiles.length)];

    if (attachments.some(a => a.name === randomFile.name)) return;
    setAttachments(prev => [...prev, randomFile]);
  };

  const handleRemoveAttachment = (idx: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== idx));
  };

  // Submit handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !description) return;

    setIsSubmitting(true);

    // Simulate high density server validation delay
    setTimeout(() => {
      const ticketId = 'FN-TKT-' + Math.floor(1000 + Math.random() * 9000);
      setGeneratedTicketId(ticketId);

      const newLog: FeedbackLog = {
        id: 'fb_' + Date.now(),
        type,
        subject,
        severity,
        description,
        date: new Date().toISOString().slice(0, 10),
        ticketId,
        attachmentsCount: attachments.length
      };

      setFeedbackLogs(prev => [newLog, ...prev]);
      setIsSubmitting(false);
      setShowSuccess(true);

      // Clear form
      setSubject('');
      setDescription('');
      setAttachments([]);
    }, 1500);
  };

  return (
    <div className="w-full h-full bg-[#0e0e11] text-[#e3e3e3] relative overflow-y-auto select-none py-8 px-4 md:px-10 flex flex-col items-center custom-scrollbar">

      {/* ── Breathtaking Glassmorphic Background Gradients ── */}
      <div className="absolute top-[-10%] left-[-20%] w-[60vw] h-[60vw] bg-purple-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[30%] right-[10%] w-[40vw] h-[40vw] bg-blue-600/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-2xl w-full space-y-8 relative z-10">



        {/* ──── Form Section: Glassmorphic Container ──── */}
        <div className="bg-[#121318]/70 backdrop-blur-xl border border-white/[0.06] rounded-3xl p-6 md:p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] space-y-6 relative overflow-hidden group">


          <div className='flex gap-3 items-center'>
            <button
              onClick={() => navigate(-1)}
              className="p-2.5 bg-[#131314]/60 backdrop-blur border border-[#2b2c2f] hover:border-emerald-500 rounded-xl text-gray-400 hover:text-white transition-all cursor-pointer shadow-lg active:scale-95 shrink-0"
            >
              <ChevronLeft size={16} />
            </button>
            <div className='grow'>
              <h2 className="text-base font-normal text-white tracking-wide">Establish Telemetry Ticket</h2>
              <p className="text-[9px] text-gray-500 mt-0.5">Tickets are routed to system administrators instantly</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 text-xs font-semibold">

            {/* Type Selectors */}
            <div className="space-y-2">
              <span className="block text-[9px] font-normal text-gray-500 uppercase tracking-widest leading-none">Ticket Category</span>
              <div className="grid grid-cols-3 bg-[#0d0e11] p-1 border border-[#222225] rounded-xl gap-1">

                {/* Bug */}
                <button
                  type="button"
                  onClick={() => { setType('bug'); setSeverity('high'); }}
                  className={`py-2 px-3 rounded-lg font-normal text-[10px] uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${type === 'bug'
                      ? 'bg-rose-500/10 border border-rose-500/30 text-rose-400 shadow-sm'
                      : 'text-gray-500 hover:text-gray-300 hover:bg-[#18191c]/40 border border-transparent'
                    }`}
                >
                  <Bug size={12} />
                  <span>Bug Report</span>
                </button>

                {/* Feature */}
                <button
                  type="button"
                  onClick={() => { setType('feature'); setSeverity('low'); }}
                  className={`py-2 px-3 rounded-lg font-normal text-[10px] uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${type === 'feature'
                      ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shadow-sm'
                      : 'text-gray-500 hover:text-gray-300 hover:bg-[#18191c]/40 border border-transparent'
                    }`}
                >
                  <Lightbulb size={12} />
                  <span>Feature Req</span>
                </button>

                {/* Feedback */}
                <button
                  type="button"
                  onClick={() => { setType('feedback'); setSeverity('medium'); }}
                  className={`py-2 px-3 rounded-lg font-normal text-[10px] uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${type === 'feedback'
                      ? 'bg-blue-500/10 border border-blue-500/30 text-blue-400 shadow-sm'
                      : 'text-gray-500 hover:text-gray-300 hover:bg-[#18191c]/40 border border-transparent'
                    }`}
                >
                  <MessageSquare size={11} />
                  <span>General</span>
                </button>

              </div>
            </div>

            {/* Subject */}
            <div className="space-y-1.5">
              <span className="block text-[9px] font-normal text-gray-500 uppercase tracking-widest leading-none">Ticket Title / Subject</span>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="e.g., Virtual Account transaction fails to update dynamically"
                className="w-full bg-[#0d0e11] border border-[#222225] focus:border-emerald-500 rounded-xl px-4.5 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all font-medium"
                required
              />
            </div>

            {/* Severity Selector */}
            <div className="space-y-2">
              <span className="block text-[9px] font-normal text-gray-500 uppercase tracking-widest leading-none">System Impact / Severity</span>
              <div className="grid grid-cols-3 gap-3">
                {(['low', 'medium', 'high'] as const).map(s => {
                  const isSel = severity === s;
                  const colors = {
                    low: 'border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/5 hover:border-emerald-500/40 bg-emerald-500/[0.01]',
                    medium: 'border-amber-500/20 text-amber-400 hover:bg-amber-500/5 hover:border-amber-500/40 bg-amber-500/[0.01]',
                    high: 'border-rose-500/20 text-rose-400 hover:bg-rose-500/5 hover:border-rose-500/40 bg-rose-500/[0.01]'
                  };
                  const activeColors = {
                    low: 'bg-emerald-600/10 border-emerald-500 text-emerald-400 ring-1 ring-emerald-500/30',
                    medium: 'bg-amber-600/10 border-amber-500 text-amber-400 ring-1 ring-amber-500/30',
                    high: 'bg-rose-600/10 border-rose-500 text-rose-400 ring-1 ring-rose-500/30'
                  };
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSeverity(s)}
                      className={`py-2 px-3 border rounded-xl font-normal uppercase tracking-wider text-[9px] transition-all cursor-pointer flex items-center justify-center gap-1 ${isSel ? activeColors[s] : colors[s]
                        }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${s === 'low' ? 'bg-emerald-400' : s === 'medium' ? 'bg-amber-400' : 'bg-rose-400'
                        }`} />
                      <span>{s} Impact</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <span className="block text-[9px] font-normal text-gray-500 uppercase tracking-widest leading-none">Diagnostic Details / Logs</span>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={5}
                placeholder="Provide steps to reproduce the issue, console error traces, or feature requirements..."
                className="w-full bg-[#0d0e11] border border-[#222225] focus:border-emerald-500 rounded-2xl px-4.5 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all font-normal leading-relaxed"
                required
              />
            </div>

            {/* File Upload mock module */}
            <div className="space-y-2">
              <span className="block text-[9px] font-normal text-gray-500 uppercase tracking-widest leading-none">Console Log & Image Attachments</span>

              <div
                onClick={handleFileUploadMock}
                className="border border-dashed border-[#222225] hover:border-emerald-500/50 bg-[#0d0e11]/40 rounded-2xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:bg-emerald-500/[0.01]"
              >
                <Upload size={18} className="text-gray-500 mb-1.5 shrink-0 group-hover:text-emerald-400 transition-colors" />
                <span className="text-[10px] font-normal text-white">Attach System diagnostics</span>
                <span className="text-[8px] text-gray-500 font-normal uppercase mt-1">Click to mock-upload console traces or images</span>
              </div>

              {attachments.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {attachments.map((file, index) => (
                    <div key={index} className="flex justify-between items-center p-2.5 bg-[#0d0e11] rounded-xl border border-[#222225] text-[10px] font-bold">
                      <div className="flex items-center gap-2 min-w-0">
                        <Paperclip size={11} className="text-emerald-400 shrink-0" />
                        <span className="text-white truncate">{file.name}</span>
                        <span className="text-gray-500 shrink-0">({file.size})</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveAttachment(index)}
                        className="p-1 hover:bg-[#18191c] rounded-lg text-gray-500 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-normal text-xs rounded-2xl transition-all cursor-pointer shadow-lg active:scale-95 text-center shrink-0 flex items-center justify-center gap-2 ${isSubmitting ? 'brightness-90 cursor-wait' : ''
                }`}
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white shrink-0" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Parsing System Logs...</span>
                </>
              ) : (
                <>
                  <Send size={13} />
                  <span>Submit Telemetry Ticket</span>
                </>
              )}
            </button>

          </form>
        </div>

      </div>

      {/* ── Success Overlay Modal ── */}
      <AnimatePresence>
        {showSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Glass Backdrop */}
            <div
              className="fixed inset-0 bg-[#060608]/90 backdrop-blur-sm cursor-pointer"
              onClick={() => setShowSuccess(false)}
            />

            {/* Glowing success sheet container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="w-full max-w-md bg-[#121318]/95 backdrop-blur-2xl border border-emerald-500/20 rounded-3xl shadow-2xl flex flex-col p-6 space-y-5 relative z-10 text-center items-center"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 animate-bounce">
                <ShieldCheck size={24} />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base font-normal text-white">Telemetry Ticket Registered!</h3>
                <p className="text-xs text-emerald-400 font-normal">{generatedTicketId}</p>
                <p className="text-xs text-gray-500 leading-relaxed font-normal px-4 pt-1">
                  Thank you! Your bug diagnostics and telemetry reports have been compiled and sent to FocalNeuron developers. We will audit the issue shortly.
                </p>
              </div>

           

              <button
                onClick={() => setShowSuccess(false)}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-normal text-xs rounded-xl cursor-pointer transition-all active:scale-95 shadow-md flex items-center justify-center gap-1"
              >
                <Check size={14} className="stroke-[3]" />
                <span>Dismiss Log</span>
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
