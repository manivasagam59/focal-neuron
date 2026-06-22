import React, { useState, useEffect, useRef } from 'react';
import { Trash2, AlertTriangle, X, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  requireCode?: boolean; // If true, requires typing a random 4-digit code to delete
  danger?: boolean;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Delete',
  cancelText = 'Cancel',
  requireCode = false,
  danger = true
}) => {
  const [randomCode, setRandomCode] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [codeError, setCodeError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Generate code when modal opens
  useEffect(() => {
    if (isOpen) {
      setEnteredCode('');
      setCodeError(false);
      if (requireCode) {
        const code = Math.floor(1000 + Math.random() * 9000).toString();
        setRandomCode(code);
      }
    }
  }, [isOpen, requireCode]);

  // Autofocus input when code is required and modal is active
  useEffect(() => {
    if (isOpen && requireCode) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen, requireCode]);

  const handleConfirmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (requireCode) {
      if (enteredCode !== randomCode) {
        setCodeError(true);
        return;
      }
    }
    onConfirm();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-[#060608]/80 backdrop-blur-sm cursor-pointer"
            onClick={onClose}
          />

          {/* Modal Card */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.35, bounce: 0.15 }}
            className="w-full max-w-md bg-[#0e0e11] border border-[#2b2c2f] rounded-3xl shadow-2xl overflow-hidden z-10 relative"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#1e1f20]">
              <div className="flex items-center gap-2.5 text-red-400">
                {requireCode ? <ShieldAlert size={20} /> : <AlertTriangle size={20} />}
                <h3 className="text-sm font-bold text-white">{title}</h3>
              </div>
              <button 
                type="button"
                onClick={onClose}
                className="p-1 hover:bg-[#1e1f20] rounded-lg text-gray-500 hover:text-white transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Content Form */}
            <form onSubmit={handleConfirmSubmit} className="p-6 space-y-4">
              <p className="text-xs text-gray-400 leading-relaxed">{message}</p>

              {requireCode && (
                <div className="bg-[#121318] border border-[#2b2c2f] p-4 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                      Confirmation Code
                    </span>
                    <span className="text-sm font-semibold tracking-widest text-emerald-400 select-none bg-[#0e1f18] px-3 py-1 rounded-lg border border-emerald-500/20 font-mono">
                      {randomCode}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    To delete this item, please type the 4-digit code shown above.
                  </p>
                  <div>
                    <input
                      ref={inputRef}
                      type="text"
                      maxLength={4}
                      value={enteredCode}
                      onChange={e => {
                        setEnteredCode(e.target.value.replace(/\D/g, ''));
                        setCodeError(false);
                      }}
                      placeholder="Enter 4-digit code"
                      className={`w-full bg-[#1e1f20] border text-center font-bold tracking-widest text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none transition-all font-mono ${
                        codeError
                          ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-900/30'
                          : 'border-[#3c4043] focus:border-emerald-500'
                      }`}
                      required
                    />
                    {codeError && (
                      <p className="text-[10px] text-red-400 font-semibold mt-1.5 text-center">
                        The code you entered does not match. Please try again.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white hover:bg-[#1c1d22] rounded-xl transition-colors cursor-pointer"
                >
                  {cancelText}
                </button>
                <button
                  type="submit"
                  className={`flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white rounded-xl transition-all cursor-pointer shadow-lg ${
                    danger 
                      ? 'bg-red-600 hover:bg-red-500 shadow-red-950/20' 
                      : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-950/20'
                  }`}
                >
                  <Trash2 size={13} />
                  {confirmText}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
