import React, { useState } from 'react';
import { 
  Settings, Check, Copy, QrCode, Calculator, Landmark, Sparkles,
  ToggleLeft, ToggleRight, DollarSign, Percent
} from 'lucide-react';
import type { WealthSettings } from '../../types/wealthTypes';

interface SettingsSubpageProps {
  settings: WealthSettings;
  onUpdateSettings: (newSettings: Partial<WealthSettings>) => void;
}

export const SettingsSubpage: React.FC<SettingsSubpageProps> = ({
  settings,
  onUpdateSettings
}) => {
  // UPI Deep link generator state
  const [upiAmount, setUpiAmount] = useState('');
  const [upiNotes, setUpiNotes] = useState('StudyBoard Flow');
  const [copiedUpi, setCopiedUpi] = useState(false);

  // GST Calculator state
  const [gstAmount, setGstAmount] = useState('');
  const [gstSlab, setGstSlab] = useState<number>(18); // 18% default

  const currencies = [
    { label: 'US Dollar ($)', symbol: '$', code: 'USD' },
    { label: 'Indian Rupee (₹)', symbol: '₹', code: 'INR' },
    { label: 'Euro (€)', symbol: '€', code: 'EUR' },
    { label: 'British Pound (£)', symbol: '£', code: 'GBP' }
  ];

  // UPI deep link generation: upi://pay?pa={upiId}&am={amount}&tn={notes}
  const generatedUpiString = React.useMemo(() => {
    if (!settings.upiId) return '';
    const pa = encodeURIComponent(settings.upiId);
    const am = upiAmount ? `&am=${encodeURIComponent(upiAmount)}` : '';
    const tn = upiNotes ? `&tn=${encodeURIComponent(upiNotes)}` : '';
    return `upi://pay?pa=${pa}${am}${tn}`;
  }, [settings.upiId, upiAmount, upiNotes]);

  const copyUpiToClipboard = () => {
    if (!generatedUpiString) return;
    navigator.clipboard.writeText(generatedUpiString);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  // GST Calculations: Amount * Slab / 100
  const gstCalculations = React.useMemo(() => {
    const amt = parseFloat(gstAmount);
    if (isNaN(amt) || amt <= 0) return null;

    const totalGst = (amt * gstSlab) / 100;
    const cgst = totalGst / 2; // Central GST is half
    const sgst = totalGst / 2; // State GST is half
    const grandTotal = amt + totalGst;

    return {
      cgst,
      sgst,
      totalGst,
      grandTotal
    };
  }, [gstAmount, gstSlab]);

  return (
    <div className="space-y-6">
      
      {/* ── Sub-header actions ── */}
      <div className="pb-2 border-b border-[#222225]">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">Regional Settings & Indian Utilities</h3>
        <p className="text-[9px] text-gray-500 mt-0.5">Customize formatting bounds, tax slab selectors, and deep QR integrations</p>
      </div>

      {/* ── Core Preference Controls ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Currency configuration card */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center gap-1.5 pb-2 border-b border-[#1e1f20]">
            <Settings size={15} className="text-emerald-400 shrink-0" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Localization Preferences</h4>
          </div>

          <div className="space-y-4 text-xs font-semibold">
            {/* Currency symbol select */}
            <div className="space-y-1">
              <label className="block text-[10px] text-gray-500 uppercase tracking-wider">Active Currency Symbol</label>
              <select
                value={settings.currencyCode}
                onChange={e => {
                  const match = currencies.find(c => c.code === e.target.value);
                  if (match) {
                    onUpdateSettings({
                      currencySymbol: match.symbol,
                      currencyCode: match.code,
                      // auto enable Indian format if INR
                      useIndianFormat: match.code === 'INR'
                    });
                  }
                }}
                className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                {currencies.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
              </select>
            </div>

            {/* Indian Digit Grouping Toggle */}
            <div className="flex items-center justify-between p-3 bg-[#18191c] border border-[#222225] rounded-xl">
              <div className="leading-tight">
                <span className="text-[11px] font-bold text-white block">Indian Lakhs Notation</span>
                <span className="text-[8px] text-gray-500">Group digits as lakhs/crores (e.g. ₹1,50,000.00)</span>
              </div>
              
              <button 
                type="button"
                onClick={() => onUpdateSettings({ useIndianFormat: !settings.useIndianFormat })}
                className="text-gray-400 hover:text-white transition-colors cursor-pointer shrink-0"
              >
                {settings.useIndianFormat ? (
                  <ToggleRight className="text-emerald-400" size={32} />
                ) : (
                  <ToggleLeft size={32} />
                )}
              </button>
            </div>

            {/* UPI ID Address register */}
            <div className="space-y-1">
              <label className="block text-[10px] text-gray-500 uppercase tracking-wider">Indian UPI Address VPA (Optional)</label>
              <input 
                type="text"
                placeholder="e.g. self@upi"
                value={settings.upiId || ''}
                onChange={e => onUpdateSettings({ upiId: e.target.value })}
                className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
              />
            </div>
          </div>
        </div>

        {/* UPI payment QR QR deep generator card */}
        {settings.upiId && (
          <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-4">
            <div className="flex items-center gap-1.5 pb-2 border-b border-[#1e1f20]">
              <QrCode size={15} className="text-amber-400 shrink-0" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">UPI Deep-Link QR Generator</h4>
            </div>

            <div className="space-y-3.5 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] text-gray-500 uppercase tracking-wider">Request Amount (₹)</label>
                  <input 
                    type="number"
                    placeholder="e.g. 500"
                    value={upiAmount}
                    onChange={e => setUpiAmount(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] text-gray-500 uppercase tracking-wider">Payment Notes</label>
                  <input 
                    type="text"
                    value={upiNotes}
                    onChange={e => setUpiNotes(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* UPI Generated Result */}
              {generatedUpiString && (
                <div className="p-3 bg-[#18191c]/65 border border-[#222225] rounded-xl flex items-center justify-between gap-3 text-[10px]">
                  <code className="text-amber-400 select-all truncate max-w-xs">{generatedUpiString}</code>
                  
                  <button 
                    onClick={copyUpiToClipboard}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[9px] font-bold shrink-0 cursor-pointer transition-colors shadow"
                  >
                    {copiedUpi ? <Check size={11} /> : <Copy size={11} />}
                    <span>{copiedUpi ? 'Copied' : 'Copy Link'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {/* ── GST Tax Calculator Sheets ── */}
      <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex items-center gap-1.5 pb-2 border-b border-[#1e1f20]">
          <Calculator size={15} className="text-amber-400 shrink-0" />
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Indian GST Tax Slab Calculator</h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold items-start">
          <div className="space-y-4">
            {/* Amount input */}
            <div className="space-y-1">
              <label className="block text-[10px] text-gray-500 uppercase tracking-wider font-bold">Billing Capital Amount (Before tax)</label>
              <input 
                type="number"
                placeholder="e.g. 10000"
                value={gstAmount}
                onChange={e => setGstAmount(e.target.value)}
                className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
              />
            </div>

            {/* GST slab select buttons */}
            <div className="space-y-1">
              <label className="block text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1.5">GST Rate slab</label>
              <div className="grid grid-cols-4 gap-2">
                {[5, 12, 18, 28].map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setGstSlab(s)}
                    className={`py-2 rounded-lg border text-[10px] font-bold cursor-pointer transition-all ${
                      gstSlab === s
                        ? 'bg-amber-500/10 border-amber-500 text-amber-400 font-bold'
                        : 'bg-[#18191c] border-[#2b2c2f] text-gray-500'
                    }`}
                  >
                    {s}% slab
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Calculator Output calculations */}
          <div>
            {gstCalculations ? (
              <div className="p-4 bg-[#18191c] border border-[#222225] rounded-xl space-y-3.5 text-xs font-semibold leading-tight">
                <div className="flex justify-between items-center text-[10px] text-gray-400 pb-2 border-b border-[#222225]">
                  <span>CGST (Central GST - {gstSlab/2}%)</span>
                  <span className="text-white font-bold">{formatCurrency(gstCalculations.cgst, '₹', true)}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-gray-400 pb-2 border-b border-[#222225]">
                  <span>SGST (State GST - {gstSlab/2}%)</span>
                  <span className="text-white font-bold">{formatCurrency(gstCalculations.sgst, '₹', true)}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-amber-400 pb-2 border-b border-[#222225] font-black">
                  <span>IGST (Integrated GST - {gstSlab}%)</span>
                  <span>{formatCurrency(gstCalculations.totalGst, '₹', true)}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-white font-black pt-1">
                  <span className="flex items-center gap-1"><Sparkles className="text-emerald-400" size={12} /> Grand Total Billing:</span>
                  <span className="text-emerald-400">{formatCurrency(gstCalculations.grandTotal, '₹', true)}</span>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-[#18191c]/50 border border-dashed border-[#222225] rounded-xl text-center text-xs text-gray-500 py-10">
                Input a base amount to calculate CGST, SGST, IGST schedules instantly.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
