import React, { useState, useRef } from 'react';
import { X, Image } from 'lucide-react';

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  openedFrom: 'toolbar' | 'sidebar';
  onInsert: (imageSrc: string) => void;
}

const focalDriveImages = [
  { name: 'Desk Setup', url: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&auto=format&fit=crop&q=80' },
  { name: 'Travel Notebook', url: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=600&auto=format&fit=crop&q=80' },
  { name: 'Coffee & Books', url: 'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=600&auto=format&fit=crop&q=80' },
  { name: 'Forest Path', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600&auto=format&fit=crop&q=80' },
  { name: 'Vintage Camera', url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=80' },
  { name: 'Painting Brush', url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&auto=format&fit=crop&q=80' },
];

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  isOpen,
  onClose,
  openedFrom,
  onInsert,
}) => {
  const [activeMediaTab, setActiveMediaTab] = useState<'upload' | 'url' | 'drive' | 'capture'>('upload');
  const [webImageUrl, setWebImageUrl] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
      setCapturedImage(null);
    } catch (err) {
      console.error("Camera access failed:", err);
      alert("Could not access camera. Please check permissions or select an alternative upload option.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
        stopCamera();
      }
    }
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4 transition-all duration-300">
      <div className="w-full max-w-3xl h-[560px] bg-[#111215] border border-white/5 shadow-2xl rounded-3xl overflow-hidden flex flex-col max-h-[85vh] relative animate-in fade-in zoom-in-95 duration-200">

        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-sm font-black text-white">Add Photo to {openedFrom === 'toolbar' ? 'Editor' : 'Collection'}</span>
            <span className="text-[9px] text-zinc-500 font-extrabold uppercase tracking-widest mt-0.5">Scrapbook Media Picker</span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-full text-zinc-400 hover:text-white bg-white/5 active:scale-95 transition-all cursor-pointer flex items-center justify-center border border-transparent hover:border-white/5"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Tabs Header */}
        <div className="flex border-b border-white/5 bg-[#0b0c0e]/50 px-4 pt-2">
          {(['upload', 'url', 'drive', 'capture'] as const).map(tab => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveMediaTab(tab);
                stopCamera();
              }}
              className={`px-4 py-2 text-[10px] font-extrabold uppercase tracking-widest border-b-2 transition-all cursor-pointer ${activeMediaTab === tab
                ? 'border-violet-500 text-violet-400 font-black'
                : 'border-transparent text-zinc-400 hover:text-white'
                }`}
            >
              {tab === 'upload' ? 'Upload' : tab === 'url' ? 'Web URL' : tab === 'drive' ? 'Focal Drive' : 'Capture'}
            </button>
          ))}
        </div>

        {/* Modal Tabs Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-start">

          {/* Tab 1: Upload */}
          {activeMediaTab === 'upload' && (
            <div className="space-y-4 flex flex-col w-full h-full justify-center py-0">
              {/* File drop zone selector */}
              <div
                onClick={() => {
                  const inp = document.getElementById('modal-file-upload-input');
                  inp?.click();
                }}
                className="flex-1 flex flex-col items-center justify-center p-6 border-2 border-dashed border-zinc-800 hover:border-violet-500/50 rounded-2xl bg-[#09090b]/40 hover:bg-[#09090b]/85 transition-all cursor-pointer text-center group py-16"
              >
                <Image size={32} className="text-zinc-600 group-hover:text-violet-400 transition-colors mb-3.5" />
                <span className="text-xs font-bold text-zinc-300">Drag &amp; drop or click to upload files</span>
                <span className="text-[9px] text-zinc-650 mt-1.5 uppercase tracking-widest font-semibold">PNG, JPG, WEBP • Max 10MB</span>
                <input
                  id="modal-file-upload-input"
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const files = e.target.files;
                    if (files && files.length > 0) {
                      Array.from(files).forEach(file => {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          onInsert(reader.result as string);
                          handleClose();
                        };
                        reader.readAsDataURL(file);
                      });
                    }
                  }}
                />
              </div>
            </div>
          )}

          {/* Tab 2: Web URL */}
          {activeMediaTab === 'url' && (
            <div className="space-y-5 flex flex-col w-full h-full justify-center py-8">
              <div className="text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mx-auto mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="shrink-0"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                </div>
                <span className="text-xs font-bold text-zinc-300">Add an image using a public web link</span>
                <p className="text-[10px] text-zinc-500 max-w-sm mx-auto leading-normal">Paste the direct image address (starting with http:// or https://) below to load it into your collection.</p>
              </div>

              {/* Web Image URL paste input */}
              <div className="flex gap-2 max-w-md mx-auto w-full self-center">
                <input
                  type="text"
                  placeholder="Paste web image URL (e.g., https://example.com/photo.jpg)..."
                  value={webImageUrl}
                  onChange={e => setWebImageUrl(e.target.value)}
                  className="flex-1 bg-[#18191c]/60 border border-white/5 focus:border-violet-500/60 rounded-xl px-4 py-3 text-xs text-white focus:outline-none placeholder-zinc-755 transition-all font-bold placeholder-zinc-700"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (webImageUrl.trim()) {
                      onInsert(webImageUrl.trim());
                      setWebImageUrl('');
                      handleClose();
                    }
                  }}
                  className="px-5 py-3 bg-violet-600 hover:bg-violet-500 text-white font-extrabold text-[10px] uppercase tracking-widest rounded-xl transition-all active:scale-95 cursor-pointer shrink-0"
                >
                  Add
                </button>
              </div>
            </div>
          )}

          {/* Tab 3: Focal Drive (Curated Premium Stocks) */}
          {activeMediaTab === 'drive' && (
            <div className="space-y-4 w-full">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {focalDriveImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      onInsert(img.url);
                      handleClose();
                    }}
                    className="group relative rounded-2xl overflow-hidden aspect-video border border-white/5 bg-[#0b0b0d] hover:border-violet-500/50 transition-all active:scale-98 cursor-pointer flex flex-col"
                  >
                    <img src={img.url} alt={img.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute inset-x-0 bottom-0 bg-black/60 backdrop-blur-[2px] px-3 py-1.5 flex items-center justify-between text-left border-t border-white/5">
                      <span className="text-[10px] font-bold text-white truncate">{img.name}</span>
                      <span className="text-[8px] font-extrabold text-violet-400 uppercase tracking-widest shrink-0">Use</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tab 4: Camera Capture */}
          {activeMediaTab === 'capture' && (
            <div className="flex flex-col items-center justify-center gap-4 text-center h-full w-full">
              {!cameraActive && !capturedImage ? (
                <div className="py-8 flex flex-col items-center justify-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="shrink-0"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><circle cx="12" cy="13" r="3" /></svg>
                  </div>
                  <span className="text-xs font-bold text-zinc-300">Take a snapshot using your webcam</span>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="mt-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white font-extrabold text-[10px] uppercase tracking-widest rounded-xl transition-all active:scale-95 cursor-pointer"
                  >
                    Start Camera
                  </button>
                </div>
              ) : cameraActive ? (
                <div className="w-full flex flex-col items-center gap-4">
                  {/* Mirrored premium camera viewfinder */}
                  <div className="w-full max-w-sm aspect-video bg-black rounded-2xl overflow-hidden border border-white/5 shadow-inner scale-x-[-1] relative">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white font-extrabold text-[10px] uppercase tracking-widest rounded-xl transition-all active:scale-95 cursor-pointer"
                    >
                      Capture Snapshot
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-extrabold text-[10px] uppercase tracking-widest rounded-xl transition-all active:scale-95 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                capturedImage && (
                  <div className="w-full flex flex-col items-center gap-4">
                    {/* Photo preview */}
                    <div className="w-full max-w-sm aspect-video bg-black rounded-2xl overflow-hidden border border-white/5 shadow-md">
                      <img
                        src={capturedImage}
                        alt="Captured snapshot"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onInsert(capturedImage);
                          handleClose();
                        }}
                        className="px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white font-extrabold text-[10px] uppercase tracking-widest rounded-xl transition-all active:scale-95 cursor-pointer"
                      >
                        Use Photo
                      </button>
                      <button
                        type="button"
                        onClick={startCamera}
                        className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-extrabold text-[10px] uppercase tracking-widest rounded-xl transition-all active:scale-95 cursor-pointer"
                      >
                        Retake
                      </button>
                    </div>
                  </div>
                )
              )}

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
