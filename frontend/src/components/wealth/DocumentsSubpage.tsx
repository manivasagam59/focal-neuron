import React, { useState } from 'react';
import { 
  FileText, Upload, Trash2, FolderOpen, Search, Plus, X, Download,
  Folder, ShieldCheck, Info
} from 'lucide-react';
import type { VaultDocument } from '../../types/wealthTypes';

interface DocumentsSubpageProps {
  documents: VaultDocument[];
  onUploadDocument: (doc: Omit<VaultDocument, 'id'>) => void;
  onDeleteDocument: (id: string) => void;
}

export const DocumentsSubpage: React.FC<DocumentsSubpageProps> = ({
  documents,
  onUploadDocument,
  onDeleteDocument
}) => {
  // Search & folder state
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFolder, setActiveFolder] = useState<string>('All');
  const [isOpen, setIsOpen] = useState(false);

  // Form state
  const [docName, setDocName] = useState('');
  const [folder, setFolder] = useState('Receipts');
  const [uploadFileRef, setUploadFileRef] = useState<File | null>(null);

  const folders = ['All', 'Insurance Policies', 'Tax Forms', 'Receipts', 'Loan Documents'];
  const folderSelections = ['Insurance Policies', 'Tax Forms', 'Receipts', 'Loan Documents'];

  // Calculations
  const filteredDocs = documents.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(searchTerm.toLowerCase()) || d.folder.toLowerCase().includes(searchTerm.toLowerCase());
    const matchFolder = activeFolder === 'All' || d.folder === activeFolder;
    return matchSearch && matchFolder;
  });

  // Form handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadFileRef(file);
      setDocName(file.name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName) return;

    // Simulate custom sizes
    const sizeStr = uploadFileRef ? `${(uploadFileRef.size / 1024 / 1024).toFixed(2)} MB` : '1.20 MB';

    const payload = {
      name: docName,
      folder,
      uploadDate: new Date().toISOString().split('T')[0],
      size: sizeStr
    };

    onUploadDocument(payload);
    setIsOpen(false);
    setDocName('');
    setUploadFileRef(null);
  };

  // Mock download trigger
  const triggerMockDownload = (doc: VaultDocument) => {
    const textContent = `Simulated secure contract details for: ${doc.name}\nFolder: ${doc.folder}\nSecured Date: ${doc.uploadDate}`;
    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = doc.name.endsWith('.pdf') || doc.name.endsWith('.png') ? doc.name : `${doc.name}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* ── Sub-header actions ── */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 pb-2 border-b border-[#222225]">
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Vault & receipt papers</h3>
          <p className="text-[9px] text-gray-500 mt-0.5">Securely backup tax forms, insurance policies, and loan sheets</p>
        </div>
        
        <button 
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md active:scale-95 shrink-0"
        >
          <Plus size={14} />
          <span>Upload File</span>
        </button>
      </div>

      {/* ── Folder sub navigation and search ── */}
      <div className="flex flex-col sm:flex-row justify-between gap-3">
        
        {/* Folder pills */}
        <div className="flex gap-1.5 overflow-x-auto custom-scrollbar pb-1">
          {folders.map(f => (
            <button
              key={f}
              onClick={() => setActiveFolder(f)}
              className={`px-3 py-1.5 rounded-lg text-[9px] font-extrabold uppercase border cursor-pointer transition-all ${
                activeFolder === f
                  ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-bold'
                  : 'bg-[#131314] border-[#2b2c2f] text-gray-500 hover:text-white'
              }`}
            >
              {f === 'All' ? 'All Files' : f}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={13} />
          <input 
            type="text"
            placeholder="Search vault files..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-[#131314] border border-[#2b2c2f] rounded-xl pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
          />
        </div>

      </div>

      {/* ── Document List ── */}
      <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-4">
        
        {/* Secure vault advisory */}
        <div className="p-3 bg-[#18191c] border border-[#222225] rounded-xl flex gap-2.5 items-center text-xs font-semibold text-gray-400 leading-normal">
          <ShieldCheck className="text-emerald-400 shrink-0" size={18} />
          <p className="text-[10px]">
            Encryption secured. All files are fully isolated and stored as secure mock parameters in local sandbox storage.
          </p>
        </div>

        {/* File items */}
        <div className="space-y-2">
          {filteredDocs.length === 0 ? (
            <div className="text-center py-12">
              <FolderOpen className="mx-auto text-gray-700 mb-2" size={32} />
              <p className="text-xs text-gray-500">No vault files mapped in folder {activeFolder}.</p>
            </div>
          ) : (
            filteredDocs.map(d => (
              <div 
                key={d.id}
                className="p-3 bg-[#18191c]/50 hover:bg-[#1a1b1e] border border-[#222225] hover:border-[#2b2c2f] rounded-xl flex items-center justify-between gap-4 text-xs font-semibold transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <FileText size={15} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{d.name}</p>
                    <p className="text-[9px] text-gray-500 mt-0.5 uppercase tracking-wider font-bold">
                      {d.folder} • Uploaded {d.uploadDate} ({d.size})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button 
                    onClick={() => triggerMockDownload(d)}
                    className="p-1.5 hover:bg-[#28292a] text-gray-500 hover:text-white rounded transition-colors cursor-pointer"
                    title="Download decrypted file"
                  >
                    <Download size={13} />
                  </button>
                  <button 
                    onClick={() => onDeleteDocument(d.id)}
                    className="p-1.5 hover:bg-rose-500/10 text-gray-500 hover:text-rose-400 rounded transition-colors cursor-pointer"
                    title="Shred file"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

              </div>
            ))
          )}
        </div>

      </div>

      {/* ── Form Modal ── */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer" onClick={() => setIsOpen(false)} />
          
          <div className="w-full max-w-sm bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col relative z-10 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#1e1f20] shrink-0">
              <h3 className="text-sm font-bold text-white">Upload Secure Contract</h3>
              <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-[#28292a] rounded text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
              
              {/* Folder target */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Destination Folder</label>
                <select
                  value={folder}
                  onChange={e => setFolder(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {folderSelections.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>

              {/* Upload Drop area */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Select PDF/Image Document</label>
                
                <div className="border border-dashed border-[#2b2c2f] hover:border-gray-500 rounded-2xl p-6 text-center transition-colors relative cursor-pointer group">
                  <input type="file" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*,application/pdf,.xlsx,.csv" />
                  <Upload className="mx-auto text-gray-600 group-hover:text-white transition-colors mb-2" size={24} />
                  <span className="text-[11px] text-gray-500 font-bold block">
                    {uploadFileRef ? uploadFileRef.name : 'Drag files here or click to browse'}
                  </span>
                  <span className="text-[9px] text-gray-600 block mt-1">PDF, PNG, JPG, or CSV (Max 10MB)</span>
                </div>
              </div>

              {/* Custom Display Name override */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Custom Document Name</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. FY 2026 Tax Return.pdf"
                  value={docName}
                  onChange={e => setDocName(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                />
              </div>

            </form>

            <div className="flex justify-end gap-2 px-6 py-4.5 border-t border-[#1e1f20] shrink-0">
              <button type="button" onClick={() => { setIsOpen(false); setUploadFileRef(null); setDocName(''); }} className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-colors cursor-pointer">
                Cancel
              </button>
              <button type="submit" onClick={handleSubmit} className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer shadow-lg">
                Encrypt & Vault
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
