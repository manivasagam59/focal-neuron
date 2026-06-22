import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Heading1,
  Heading2,
  Heading3,
  Type,
  List,
  ListTodo,
  Quote,
  Minus,
  Link as LinkIcon,
  PenTool,
  Mic,
  Sparkles,
  Highlighter,
  Image,
  Indent,
  Outdent,
  MapPin,
  X,
  PlusCircle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useNotebookContext } from '../context/NotebookContext';
import type { Journal } from './JournalPage';
import { MediaPickerModal } from '../components/MediaPickerModal';

export const JournalEditorPage: React.FC = () => {
  const { id, itemId } = useParams<{ id: string; itemId?: string }>();
  const navigate = useNavigate();
  const { setPageTitle } = useNotebookContext();

  const [journals] = useState<Journal[]>(() => {
    const saved = localStorage.getItem('fn_journal_entries');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) {
          return parsed.map((item: any) => ({
            ...item,
            timelineItems: item.timelineItems || []
          }));
        }
      } catch { /* ignore */ }
    }
    return [];
  });

  const journal = journals.find(j => j.id === id);

  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formDate, setFormDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [formTime, setFormTime] = useState('09:00');
  const [formImageUrls, setFormImageUrls] = useState<string[]>([]);
  const [formImageUrlInput, setFormImageUrlInput] = useState('');

  // Media Picker Popup Modal States
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [mediaModalOpenedFrom, setMediaModalOpenedFrom] = useState<'toolbar' | 'sidebar'>('sidebar');

  const openMediaModal = (from: 'toolbar' | 'sidebar') => {
    setMediaModalOpenedFrom(from);
    setIsMediaModalOpen(true);
  };

  const closeMediaModal = () => {
    setIsMediaModalOpen(false);
  };

  const handleInsertMediaFromModal = (imageSrc: string) => {
    if (!imageSrc) return;
    setFormImageUrls(prev => Array.from(new Set([...prev, imageSrc])));
    if (mediaModalOpenedFrom === 'toolbar') {
      const imgHtml = `
        <div class="inline-collage-wrapper cols-1 my-4" contenteditable="false">
          <img src="${imageSrc}" alt="Scrapbook Photo" />
        </div>&nbsp;
      `;
      insertHtmlAtCursor(imgHtml);
    }
    closeMediaModal();
  };

  // Location selector states
  const [locationState, setLocationState] = useState<{ name: string; lat: number; lng: number } | undefined>(undefined);
  const [showLocationSelector, setShowLocationSelector] = useState(false);
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [loadingLocationName, setLoadingLocationName] = useState(false);

  const editorRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Active audio recording state tracker
  const activeRecordersRef = useRef<Record<string, { mediaRecorder: MediaRecorder; timerId?: any }>>({});

  // Selection tracking refs to avoid editor focus/selection loss
  const savedRangeRef = useRef<Range | null>(null);

  const saveSelection = () => {
    if (typeof window === 'undefined') return;
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      if (editorRef.current && editorRef.current.contains(range.commonAncestorContainer)) {
        savedRangeRef.current = range.cloneRange();
      }
    }
  };

  // Dynamic selection formatting styles tracker
  const [activeStyles, setActiveStyles] = useState({
    bold: false,
    italic: false,
    underline: false,
    strikeThrough: false,
    blockType: 'p',
    alignment: 'left',
  });

  const updateActiveStyles = () => {
    if (typeof window === 'undefined' || !editorRef.current) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (!editorRef.current.contains(range.commonAncestorContainer)) return;

    let parentNode = range.commonAncestorContainer as HTMLElement;
    if (parentNode.nodeType === Node.TEXT_NODE) {
      parentNode = parentNode.parentNode as HTMLElement;
    }

    let blockType = 'p';
    let alignment = 'left';
    let node: HTMLElement | null = parentNode;
    while (node && node !== editorRef.current) {
      const tag = node.nodeName.toLowerCase();
      if (['h1', 'h2', 'h3', 'blockquote', 'ul', 'ol'].includes(tag)) {
        blockType = tag;
      }
      const align = node.style.textAlign;
      if (align) alignment = align;
      node = node.parentElement;
    }

    setActiveStyles({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      strikeThrough: document.queryCommandState('strikeThrough'),
      blockType,
      alignment,
    });
  };

  // Global listener for focus tracking
  useEffect(() => {
    const handleSelectionChange = () => {
      saveSelection();
    };

    const editor = editorRef.current;
    document.addEventListener('selectionchange', handleSelectionChange);
    if (editor) {
      editor.addEventListener('click', updateActiveStyles);
      editor.addEventListener('keyup', updateActiveStyles);
    }

    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
      if (editor) {
        editor.removeEventListener('click', updateActiveStyles);
        editor.removeEventListener('keyup', updateActiveStyles);
      }
    };
  }, []);

  // Load existing item if editing and set initial values
  useEffect(() => {
    if (journal) {
      setPageTitle(itemId ? 'Edit Scrapbook Entry' : 'New Scrapbook Entry');

      if (itemId) {
        const item = journal.timelineItems.find((t: any) => t.id === itemId);

        if (item) {
          setFormTitle(item.title);
          setFormDescription(item.description);
          setFormDate(item.date);
          setFormTime(item.time || '09:00');
          setFormImageUrls(
            item.imageUrls || (item.imageUrl ? [item.imageUrl] : [])
          );
          setLocationState(item.location || undefined);
          setShowLocationSelector(!!item.location);

          if (editorRef.current) {
            editorRef.current.innerHTML =
              item.description || '<div><br></div>';
          }
        }
      } else {
        setFormImageUrls([]);
        setLocationState(undefined);
        setShowLocationSelector(false);

        if (editorRef.current) {
          editorRef.current.innerHTML = '<div><br></div>';
        }
      }
    }
  }, [id, itemId, journal, setPageTitle]);


  // ── Interactive Leaflet Map Picker Setup ──
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  // Dynamic Leaflet asset loader
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ((window as any).L) {
      setLeafletLoaded(true);
      return;
    }

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.crossOrigin = 'anonymous';
    script.onload = () => {
      setLeafletLoaded(true);
    };
    document.body.appendChild(script);
  }, []);

  // Map initialization and click coordinates picker
  useEffect(() => {
    if (!leafletLoaded) return;
    const L = (window as any).L;
    if (!L) return;

    const mapContainer = document.getElementById('map-picker-container');
    if (!mapContainer || mapRef.current) return;

    const initialLat = locationState?.lat || 20.0;
    const initialLng = locationState?.lng || 0.0;
    const initialZoom = locationState ? 13 : 2;

    const map = L.map('map-picker-container', {
      zoomControl: false,
      attributionControl: false
    }).setView([initialLat, initialLng], initialZoom);

    // Gorgeous premium dark tiles from CartoDB fitting our visual design seamlessly
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19
    }).addTo(map);

    L.control.zoom({ position: 'topright' }).addTo(map);

    let marker: any = null;
    if (locationState) {
      marker = L.marker([locationState.lat, locationState.lng]).addTo(map);
      markerRef.current = marker;
    }

    map.on('click', async (e: any) => {
      const { lat, lng } = e.latlng;

      if (marker) {
        marker.setLatLng([lat, lng]);
      } else {
        marker = L.marker([lat, lng]).addTo(map);
        markerRef.current = marker;
      }

      setLoadingLocationName(true);
      let name = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
        if (res.ok) {
          const data = await res.json();
          name = data.display_name || data.name || name;
        }
      } catch (err) {
        console.error("OSM Reverse geocoding failed:", err);
      } finally {
        setLoadingLocationName(false);
      }

      setLocationState({ name, lat, lng });
    });

    mapRef.current = map;

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [leafletLoaded, showLocationSelector]);

  const handleClearLocation = () => {
    setLocationState(undefined);
    if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }
    if (mapRef.current) {
      mapRef.current.setView([20.0, 0.0], 2);
    }
  };

  const handleToggleLocation = (checked: boolean) => {
    setShowLocationSelector(checked);
    if (!checked) {
      handleClearLocation();
    }
  };

  // ── Canvas Painting & Voice Recording Interactions ──────────────────────────
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    let isDrawing = false;
    let lastX = 0;
    let lastY = 0;
    let currentPenColor = '#ffffff';

    // ── Sketchpad Canvas Events ──
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const canvas = e.target as HTMLCanvasElement;
      if (!canvas || !canvas.classList.contains('sketch-canvas')) return;

      isDrawing = true;
      const rect = canvas.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      lastX = (clientX - rect.left) * scaleX;
      lastY = (clientY - rect.top) * scaleY;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = currentPenColor;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    };

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isDrawing) return;
      const canvas = e.target as HTMLCanvasElement;
      if (!canvas || !canvas.classList.contains('sketch-canvas')) return;

      const rect = canvas.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (clientX - rect.left) * scaleX;
      const y = (clientY - rect.top) * scaleY;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      lastX = x;
      lastY = y;
    };

    const handlePointerUp = () => {
      isDrawing = false;
    };

    // ── Button Clicks inside Canvas & Voice Recorder Widgets ──
    const handleEditorClick = async (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      // 1. Clear sketchpad drawing
      if (target.classList.contains('sketch-clear')) {
        const wrapper = target.closest('.inline-sketchpad-wrapper');
        const canvas = wrapper?.querySelector('canvas');
        if (canvas) {
          const ctx = canvas.getContext('2d');
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
        }
      }

      // 2. Choose sketchpad pen color
      if (target.classList.contains('sketch-color')) {
        const color = target.getAttribute('data-color') || '#ffffff';
        currentPenColor = color;
        
        const wrapper = target.closest('.inline-sketchpad-wrapper');
        const colorButtons = wrapper?.querySelectorAll('.sketch-color');
        colorButtons?.forEach(btn => btn.classList.remove('ring-2', 'ring-violet-500', 'ring-offset-2', 'ring-offset-zinc-900'));
        target.classList.add('ring-2', 'ring-violet-500', 'ring-offset-2', 'ring-offset-zinc-900');
      }

      // 2a. Change aspect ratio preset
      if (target.classList.contains('sketch-preset-aspect')) {
        const aspect = target.getAttribute('data-aspect') || '16-9';
        const wrapper = target.closest('.inline-sketchpad-wrapper');
        const canvas = wrapper?.querySelector('canvas');
        if (wrapper && canvas) {
          wrapper.setAttribute('data-aspect', aspect);
          canvas.classList.remove('aspect-video', 'aspect-square', 'aspect-[4/3]');
          if (aspect === '1-1') {
            canvas.classList.add('aspect-square');
            canvas.setAttribute('width', '600');
            canvas.setAttribute('height', '600');
          } else if (aspect === '4-3') {
            canvas.classList.add('aspect-[4/3]');
            canvas.setAttribute('width', '600');
            canvas.setAttribute('height', '450');
          } else {
            canvas.classList.add('aspect-video');
            canvas.setAttribute('width', '800');
            canvas.setAttribute('height', '450');
          }
          
          const aspectButtons = wrapper.querySelectorAll('.sketch-preset-aspect');
          aspectButtons.forEach(btn => {
            btn.classList.remove('text-violet-400', 'font-black');
            btn.classList.add('text-zinc-400');
          });
          target.classList.remove('text-zinc-400');
          target.classList.add('text-violet-400', 'font-black');
          
          // Trigger form editor input update so drawing/collages scale state saves
          handleEditorInput();
        }
      }

      // 2b. Change width preset
      if (target.classList.contains('sketch-preset-width')) {
        const wPreset = target.getAttribute('data-width') || 'medium';
        const wrapper = target.closest('.inline-sketchpad-wrapper');
        if (wrapper) {
          wrapper.setAttribute('data-width', wPreset);
          wrapper.classList.remove('max-w-xs', 'max-w-md', 'max-w-full');
          if (wPreset === 'slim') {
            wrapper.classList.add('max-w-xs');
          } else if (wPreset === 'full') {
            wrapper.classList.add('max-w-full');
          } else {
            wrapper.classList.add('max-w-md');
          }
          
          const widthButtons = wrapper.querySelectorAll('.sketch-preset-width');
          widthButtons.forEach(btn => {
            btn.classList.remove('text-violet-400', 'font-black');
            btn.classList.add('text-zinc-400');
          });
          target.classList.remove('text-zinc-400');
          target.classList.add('text-violet-400', 'font-black');
          
          handleEditorInput();
        }
      }

      // 3. Audio Recorder: Start Record
      if (target.classList.contains('rec-action-btn') && !target.classList.contains('disabled')) {
        const wrapper = target.closest('.inline-voice-memo-wrapper') as HTMLElement;
        const recId = wrapper?.getAttribute('data-recording-id') || '';
        const timerSpan = wrapper?.querySelector('.rec-timer');
        const stopBtn = wrapper?.querySelector('.rec-stop-btn');

        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mediaRecorder = new MediaRecorder(stream);
          const chunks: BlobPart[] = [];

          mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) chunks.push(event.data);
          };

          mediaRecorder.onstop = () => {
            const blob = new Blob(chunks, { type: 'audio/webm' });
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = () => {
              const base64Audio = reader.result as string;
              
              // Rewrite the player structure into its permanent glassmorphic playback design
              if (wrapper) {
                wrapper.innerHTML = `
                  <div class="flex items-center gap-3">
                    <div class="mic-status-indicator w-8 h-8 rounded-full bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-500 shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="shrink-0"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                    </div>
                    <div class="flex flex-col min-w-0">
                      <span class="text-xs font-black text-white truncate memo-title">Voice Note</span>
                      <span class="text-[9px] text-zinc-500 tracking-wider font-semibold font-mono tracking-tight uppercase mt-0.5">Recorded Audio Memo</span>
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    <audio src="${base64Audio}" class="hidden audio-element"></audio>
                    <button class="audio-play-btn px-3 py-1.5 bg-violet-600 hover:bg-violet-500 text-white text-[10px] font-extrabold uppercase tracking-widest rounded-xl transition-all active:scale-95">Play</button>
                    <button class="audio-pause-btn hidden px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] font-extrabold uppercase tracking-widest rounded-xl transition-all active:scale-95">Pause</button>
                  </div>
                `;
              }
              handleEditorInput();
            };

            // Release mic tracks
            stream.getTracks().forEach(track => track.stop());
          };

          // Ticker timer for recording progress
          let seconds = 0;
          const timerId = setInterval(() => {
            seconds++;
            const mins = Math.floor(seconds / 60);
            const secs = seconds % 60;
            if (timerSpan) {
              timerSpan.textContent = `Recording • ${mins}:${secs < 10 ? '0' + secs : secs}`;
            }
          }, 1000);

          mediaRecorder.start();
          activeRecordersRef.current[recId] = { mediaRecorder, timerId };

          // Visual UI updates
          target.classList.add('hidden');
          stopBtn?.classList.remove('hidden');
          wrapper.querySelector('.mic-status-indicator')?.classList.add('bg-red-500/10', 'border-red-500/30', 'text-red-500');
          wrapper.querySelector('.mic-status-indicator')?.classList.remove('bg-rose-600/10', 'border-rose-500/20', 'text-rose-500');

        } catch (err) {
          alert("Audio permissions denied or microphone not found.");
          console.error(err);
        }
      }

      // 4. Audio Recorder: Stop Record
      if (target.classList.contains('rec-stop-btn')) {
        const wrapper = target.closest('.inline-voice-memo-wrapper') as HTMLElement;
        const recId = wrapper?.getAttribute('data-recording-id') || '';
        const recObj = activeRecordersRef.current[recId];

        if (recObj) {
          clearInterval(recObj.timerId);
          recObj.mediaRecorder.stop();
          delete activeRecordersRef.current[recId];
        }
      }

      // 5. Play Audio Memo Inline
      if (target.classList.contains('audio-play-btn')) {
        const wrapper = target.closest('.inline-voice-memo-wrapper');
        const audio = wrapper?.querySelector('.audio-element') as HTMLAudioElement;
        const pauseBtn = wrapper?.querySelector('.audio-pause-btn');

        if (audio) {
          audio.play();
          target.classList.add('hidden');
          pauseBtn?.classList.remove('hidden');

          audio.onended = () => {
            target.classList.remove('hidden');
            pauseBtn?.classList.add('hidden');
          };
        }
      }

      // 6. Pause Audio Memo Inline
      if (target.classList.contains('audio-pause-btn')) {
        const wrapper = target.closest('.inline-voice-memo-wrapper');
        const audio = wrapper?.querySelector('.audio-element') as HTMLAudioElement;
        const playBtn = wrapper?.querySelector('.audio-play-btn');

        if (audio) {
          audio.pause();
          target.classList.add('hidden');
          playBtn?.classList.remove('hidden');
        }
      }
    };

    // Attach listeners
    editor.addEventListener('mousedown', handlePointerDown);
    editor.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);

    editor.addEventListener('touchstart', handlePointerDown);
    editor.addEventListener('touchmove', handlePointerMove);
    window.addEventListener('touchend', handlePointerUp);

    editor.addEventListener('click', handleEditorClick);

    return () => {
      editor.removeEventListener('mousedown', handlePointerDown);
      editor.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);

      editor.removeEventListener('touchstart', handlePointerDown);
      editor.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);

      editor.removeEventListener('click', handleEditorClick);
    };
  }, []);

  const insertHtmlAtCursor = (html: string) => {
    if (!editorRef.current) return;
    
    // Focus the editor first to ensure execCommand works
    editorRef.current.focus();
    
    const sel = window.getSelection();
    if (sel) {
      if (savedRangeRef.current) {
        sel.removeAllRanges();
        sel.addRange(savedRangeRef.current.cloneRange());
      } else {
        // If there's no saved selection, move cursor to the end of editor
        const range = document.createRange();
        range.selectNodeContents(editorRef.current);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
    
    document.execCommand('insertHTML', false, html);
    
    // After insertion, save the new selection and update description state
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
    setFormDescription(editorRef.current.innerHTML);
  };

  const runEditorCommand = (command: string, value: string = '') => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current.cloneRange());
    }
    document.execCommand(command, false, value);
    if (editorRef.current) {
      setFormDescription(editorRef.current.innerHTML);
    }
    setTimeout(updateActiveStyles, 10);
  };

  const insertLink = () => {
    const url = prompt("Enter hyperlink URL:");
    if (url && url.trim()) {
      if (editorRef.current) {
        editorRef.current.focus();
      }
      const sel = window.getSelection();
      if (sel && savedRangeRef.current) {
        sel.removeAllRanges();
        sel.addRange(savedRangeRef.current.cloneRange());
      }
      document.execCommand('createLink', false, url.trim());
      if (editorRef.current) {
        setFormDescription(editorRef.current.innerHTML);
      }
    }
  };

  const insertInlineCheckbox = () => {
    const checkboxHtml = `<input type="checkbox" class="w-3.5 h-3.5 mr-2 accent-violet-500 cursor-pointer align-middle rounded border-zinc-700 bg-zinc-800" />&nbsp;`;
    insertHtmlAtCursor(checkboxHtml);
  };

  const toggleHighlight = () => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    const selection = window.getSelection();
    if (selection && savedRangeRef.current) {
      selection.removeAllRanges();
      selection.addRange(savedRangeRef.current.cloneRange());
    }
    if (!selection || selection.isCollapsed) return;
    try {
      const range = selection.getRangeAt(0);
      const selectedText = range.toString();

      let parentNode = range.commonAncestorContainer as HTMLElement;
      if (parentNode.nodeType === Node.TEXT_NODE) {
        parentNode = parentNode.parentNode as HTMLElement;
      }

      if (parentNode && parentNode.nodeName === 'MARK') {
        const textNode = document.createTextNode(parentNode.textContent || '');
        parentNode.parentNode?.replaceChild(textNode, parentNode);
      } else {
        const mark = document.createElement('mark');
        mark.textContent = selectedText;
        range.deleteContents();
        range.insertNode(mark);
      }

      if (editorRef.current) {
        setFormDescription(editorRef.current.innerHTML);
      }
    } catch { /* ignore */ }
  };

  const handleInsertPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const promises = Array.from(files).map((file) => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result as string);
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(promises).then((base64Urls) => {
      if (base64Urls.length === 0) return;

      // Add uploaded images to the sidebar image gallery
      setFormImageUrls(prev => Array.from(new Set([...prev, ...base64Urls])));

      let collageHtml = '';
      if (base64Urls.length === 1) {
        collageHtml = `
          <div class="inline-collage-wrapper cols-1 my-4" contenteditable="false">
            <img src="${base64Urls[0]}" alt="Scrapbook Memory" />
          </div>&nbsp;
        `;
      } else if (base64Urls.length === 2) {
        collageHtml = `
          <div class="inline-collage-wrapper cols-2 my-4" contenteditable="false">
            <img src="${base64Urls[0]}" alt="Scrapbook Memory 1" />
            <img src="${base64Urls[1]}" alt="Scrapbook Memory 2" />
          </div>&nbsp;
        `;
      } else {
        collageHtml = `
          <div class="inline-collage-wrapper cols-3 my-4" contenteditable="false">
            <img src="${base64Urls[0]}" alt="Scrapbook Memory 1" />
            <div class="stacked-photos">
              <img src="${base64Urls[1]}" alt="Scrapbook Memory 2" />
              <img src="${base64Urls[2]}" alt="Scrapbook Memory 3" />
            </div>
          </div>&nbsp;
        `;
      }

      insertHtmlAtCursor(collageHtml);
    });
  };

  const insertSketchpad = () => {
    const sketchHtml = `
      <div class="inline-sketchpad-wrapper my-6 p-2 bg-[#111215] border border-white/5 rounded-2xl flex flex-col items-center shadow-lg w-full max-w-md mx-auto relative group/sketch" contenteditable="false" data-sketchpad-id="sketch_${Date.now()}" data-aspect="16-9" data-width="medium">
        <!-- Title label (Absolute Overlay, pointer-events-none) -->
        <div class="absolute top-4 left-4 text-[9px] font-extrabold uppercase tracking-widest text-zinc-500/80 bg-zinc-950/80 px-2.5 py-1 rounded-full border border-white/5 backdrop-blur-sm shadow-sm select-none pointer-events-none z-30">
          Handwritten Sketch
        </div>

        <!-- Size/Aspect Controls (Absolute Overlay, top-right) -->
        <div class="sketch-presets absolute top-4 right-4 flex items-center gap-1 bg-zinc-950/80 px-2.5 py-1 rounded-full border border-white/5 backdrop-blur-sm z-30 opacity-0 group-hover/sketch:opacity-100 transition-opacity">
          <button class="sketch-preset-aspect px-1.5 py-0.5 text-[8px] font-extrabold uppercase rounded-md text-zinc-400 hover:text-white transition-colors cursor-pointer" data-aspect="1-1">1:1</button>
          <span class="text-zinc-800 text-[8px]">•</span>
          <button class="sketch-preset-aspect px-1.5 py-0.5 text-[8px] font-extrabold uppercase rounded-md text-zinc-400 hover:text-white transition-colors cursor-pointer" data-aspect="4-3">4:3</button>
          <span class="text-zinc-800 text-[8px]">•</span>
          <button class="sketch-preset-aspect px-1.5 py-0.5 text-[8px] font-extrabold uppercase rounded-md text-zinc-450 hover:text-white transition-colors cursor-pointer text-violet-400 font-black" data-aspect="16-9">16:9</button>
          <span class="text-zinc-700 text-[8px] mx-0.5">|</span>
          <button class="sketch-preset-width px-1.5 py-0.5 text-[8px] font-extrabold uppercase rounded-md text-zinc-400 hover:text-white transition-colors cursor-pointer" data-width="slim">Slim</button>
          <span class="text-zinc-800 text-[8px]">•</span>
          <button class="sketch-preset-width px-1.5 py-0.5 text-[8px] font-extrabold uppercase rounded-md text-zinc-400 hover:text-white transition-colors cursor-pointer text-violet-400 font-black" data-width="medium">Med</button>
          <span class="text-zinc-800 text-[8px]">•</span>
          <button class="sketch-preset-width px-1.5 py-0.5 text-[8px] font-extrabold uppercase rounded-md text-zinc-400 hover:text-white transition-colors cursor-pointer" data-width="full">Full</button>
        </div>

        <!-- Drawing Canvas -->
        <canvas width="800" height="450" class="sketch-canvas bg-[#050508] rounded-xl border border-white/5 cursor-crosshair shadow-inner w-full aspect-video transition-all duration-300" style="touch-action: none; max-width: 100%;"></canvas>

        <!-- Color/Clear controls (Absolute Overlay, bottom-center) -->
        <div class="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center justify-center gap-3 bg-zinc-950/80 px-3.5 py-2 rounded-full border border-white/5 backdrop-blur-sm shadow-sm z-30 opacity-0 group-hover/sketch:opacity-100 transition-opacity">
          <button class="sketch-color w-3.5 h-3.5 rounded-full bg-cyan-400 border border-white/10 active:scale-90 cursor-pointer" data-color="#22d3ee" title="Cyan Pen"></button>
          <button class="sketch-color w-3.5 h-3.5 rounded-full bg-violet-400 border border-white/10 active:scale-90 cursor-pointer" data-color="#a78bfa" title="Violet Pen"></button>
          <button class="sketch-color w-3.5 h-3.5 rounded-full bg-rose-400 border border-white/10 active:scale-90 cursor-pointer" data-color="#fb7185" title="Rose Pen"></button>
          <button class="sketch-color w-3.5 h-3.5 rounded-full bg-amber-400 border border-white/10 active:scale-90 cursor-pointer" data-color="#fbbf24" title="Amber Pen"></button>
          <button class="sketch-color w-3.5 h-3.5 rounded-full bg-white border border-white/10 active:scale-90 ring-2 ring-violet-500 ring-offset-2 ring-offset-zinc-900 cursor-pointer" data-color="#ffffff" title="White Pen"></button>
          <div class="w-[1px] h-3 bg-zinc-800 mx-0.5"></div>
          <button class="sketch-clear text-[9px] font-extrabold text-zinc-400 hover:text-rose-400 transition-colors uppercase tracking-wider cursor-pointer">Clear</button>
        </div>
      </div>&nbsp;
    `;
    insertHtmlAtCursor(sketchHtml);
  };

  const insertVoiceMemo = () => {
    const audioId = `rec_${Date.now()}`;
    const voiceHtml = `
      <div class="inline-voice-memo-wrapper my-6 p-4 bg-white/[0.02] border border-white/5 rounded-2xl flex items-center justify-between shadow-lg gap-4 w-full max-w-md mx-auto" contenteditable="false" data-recording-id="${audioId}">
        <div class="flex items-center gap-3">
          <div class="mic-status-indicator w-8 h-8 rounded-full bg-rose-600/10 border border-rose-500/20 flex items-center justify-center text-rose-500 shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="shrink-0"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
          </div>
          <div class="flex flex-col min-w-0">
            <span class="text-xs font-black text-white truncate memo-title">Voice Note</span>
            <span class="text-[9px] text-zinc-500 tracking-wider font-semibold font-mono uppercase mt-0.5 rec-timer">Ready to record</span>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button class="rec-action-btn px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-extrabold uppercase tracking-widest rounded-xl transition-all active:scale-95">Record</button>
          <button class="rec-stop-btn hidden px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] font-extrabold uppercase tracking-widest rounded-xl transition-all active:scale-95">Stop</button>
        </div>
      </div>&nbsp;
    `;
    insertHtmlAtCursor(voiceHtml);
  };

  const handleEditorInput = () => {
    if (editorRef.current) {
      setFormDescription(editorRef.current.innerHTML);
    }
  };

  // Compile active sketch canvases to static base64 images before saving
  const compileDrawingsToImages = (html: string): string => {
    if (typeof window === 'undefined') return html;
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;

    // Compile canvases to images
    if (editorRef.current) {
      const sketchpadWrappers = editorRef.current.querySelectorAll('.inline-sketchpad-wrapper');
      sketchpadWrappers.forEach(wrapper => {
        const canvas = wrapper.querySelector('canvas');
        if (canvas) {
          const dataUrl = canvas.toDataURL('image/png');
          // Replace canvas inside the matching wrapper element in our tempDiv clone
          const wrapperId = wrapper.getAttribute('data-sketchpad-id');
          const clonedWrapper = tempDiv.querySelector(`[data-sketchpad-id="${wrapperId}"]`);
          if (clonedWrapper) {
            clonedWrapper.innerHTML = `
              <div class="text-[9px] font-extrabold uppercase tracking-widest text-zinc-500 mb-2">Handwritten Sketch</div>
              <img src="${dataUrl}" class="max-w-full rounded-xl border border-white/5 shadow-md bg-[#050508]" alt="Sketch Drawing" />
            `;
          }
        }
      });
    }

    return tempDiv.innerHTML;
  };

  const collectImagesFromHtml = (html: string): string[] => {
    if (typeof window === 'undefined') return [];
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    const imgs = tempDiv.getElementsByTagName('img');
    const urls: string[] = [];
    for (let i = 0; i < imgs.length; i++) {
      const src = imgs[i].getAttribute('src');
      if (src) urls.push(src);
    }
    return urls;
  };

  const handleAddImageUrlReference = () => {
    const url = formImageUrlInput.trim();
    if (url && !formImageUrls.includes(url)) {
      setFormImageUrls(prev => [...prev, url]);
    }
    setFormImageUrlInput('');
  };

  const handleRemoveImageUrlReference = (indexToRemove: number) => {
    setFormImageUrls(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSaveItem = () => {
    if (!formTitle.trim() || !id) return;

    // First compile drawings to static inline image strings
    const compiledDescription = compileDrawingsToImages(formDescription);
    const collectedHtmlUrls = collectImagesFromHtml(compiledDescription);
    const combinedUrls = Array.from(new Set([...formImageUrls, ...collectedHtmlUrls]));
    const generatedId = itemId || 'item_' + Date.now();

    const itemData: any = {
      id: generatedId,
      title: formTitle.trim(),
      description: compiledDescription.trim(),
      type: 'event',
      date: formDate,
      time: formTime || undefined,
      priority: 'medium',
      status: 'completed',
      imageUrl: combinedUrls[0] || undefined,
      imageUrls: combinedUrls,
      location: locationState || undefined,
    };

    const updatedJournals = journals.map(j => {
      if (j.id !== id) return j;
      const items = itemId
        ? j.timelineItems.map(item => item.id === itemId ? itemData : item)
        : [...j.timelineItems, itemData];
      return { ...j, timelineItems: items, updatedAt: new Date().toISOString() };
    });

    localStorage.setItem('fn_journal_entries', JSON.stringify(updatedJournals));
    sessionStorage.setItem(`fn_journal_active_item_${id}`, generatedId);

    navigate(`/journal/${id}`);
  };

  return (
    <div className="flex-1 flex flex-col h-screen bg-[#0e0e11] text-[#e3e3e3] overflow-hidden relative">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ease: [0.25, 1, 0.5, 1], duration: 0.35 }}
        className="flex-1 flex flex-col h-full overflow-hidden w-full max-w-6xl mx-auto px-4 md:px-10 pt-6 pb-6 relative z-10 animate-fade-in"
      >
        
        {/* Editor Header Bar */}
        <div className="flex items-center justify-between pb-4 border-b border-white/5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => navigate(`/journal/${id}`)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#131314] hover:bg-[#1a1b1e] border border-white/10 rounded-xl text-xs font-bold text-gray-300 hover:text-white transition-all cursor-pointer active:scale-95"
            >
              <ArrowLeft size={14} />
              <span>Close</span>
            </button>
            <div className="min-w-0">
              <h2 className="text-xs font-extrabold uppercase tracking-widest text-violet-400">
                {itemId ? 'Edit Scrapbook Entry' : 'New Scrapbook Entry'}
              </h2>
              <p className="text-[10px] text-zinc-500 mt-0.5 truncate">
                {itemId ? `Modifying: "${formTitle || 'Untitled Event'}"` : 'Write and compile memories inline in real-time.'}
              </p>
            </div>
          </div>

          {/* Floating Save Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(`/journal/${id}`)}
              className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
            >
              Discard
            </button>
            <button
              onClick={handleSaveItem}
              disabled={!formTitle.trim()}
              className="flex items-center gap-1.5 px-5 py-2 bg-violet-600 hover:bg-violet-500 disabled:bg-[#1c1d22] disabled:text-zinc-600 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-lg shadow-violet-950/20 transition-all cursor-pointer active:scale-95"
            >
              <Sparkles size={13} />
              <span>Save </span>
            </button>
          </div>
        </div>

        {/* Editor 2-Column Desktop Grid Workspace */}
        <div className="flex-1 grid grid-cols-12 gap-8 h-[calc(100vh-140px)] overflow-hidden mt-6">
          
          {/* Left Column (8/12) - Rich Text Writing Pad */}
          <div className="col-span-12 lg:col-span-8 flex flex-col h-full overflow-hidden relative">
            
            {/* ── Premium Direct Formatting Toolbar ── */}
            <div className="flex flex-wrap items-center gap-1 pb-2.5 border-b border-white/5">

              {/* ── Group 1: Block Formats ── */}
              <button
                onClick={() => runEditorCommand('formatBlock', '<p>')}
                title="Body Text"
                className={`p-2 rounded-lg transition-all border active:scale-90 cursor-pointer ${activeStyles.blockType === 'p' ? 'bg-violet-600/20 text-violet-400 border-violet-500/30 shadow-sm shadow-violet-900/20' : 'bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white border-white/5'}`}
              >
                <Type size={13} className="stroke-[2.5]" />
              </button>
              <button
                onClick={() => runEditorCommand('formatBlock', '<h1>')}
                title="Heading 1"
                className={`p-2 rounded-lg transition-all border active:scale-90 cursor-pointer ${activeStyles.blockType === 'h1' ? 'bg-violet-600/20 text-violet-400 border-violet-500/30 shadow-sm shadow-violet-900/20' : 'bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white border-white/5'}`}
              >
                <Heading1 size={13} className="stroke-[2.5]" />
              </button>
              <button
                onClick={() => runEditorCommand('formatBlock', '<h2>')}
                title="Heading 2"
                className={`p-2 rounded-lg transition-all border active:scale-90 cursor-pointer ${activeStyles.blockType === 'h2' ? 'bg-violet-600/20 text-violet-400 border-violet-500/30 shadow-sm shadow-violet-900/20' : 'bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white border-white/5'}`}
              >
                <Heading2 size={13} className="stroke-[2.5]" />
              </button>
              <button
                onClick={() => runEditorCommand('formatBlock', '<h3>')}
                title="Heading 3"
                className={`p-2 rounded-lg transition-all border active:scale-90 cursor-pointer ${activeStyles.blockType === 'h3' ? 'bg-violet-600/20 text-violet-400 border-violet-500/30 shadow-sm shadow-violet-900/20' : 'bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white border-white/5'}`}
              >
                <Heading3 size={13} className="stroke-[2.5]" />
              </button>

              <div className="w-[1px] h-5 bg-zinc-800 mx-1" />

              {/* ── Group 2: Inline Character Styles ── */}
              <button
                onClick={() => runEditorCommand('bold')}
                title="Bold"
                className={`p-2 rounded-lg transition-all border active:scale-90 cursor-pointer ${activeStyles.bold ? 'bg-violet-600/20 text-violet-400 border-violet-500/30 shadow-sm shadow-violet-900/20' : 'bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white border-white/5'}`}
              >
                <Bold size={13} className="stroke-[2.5]" />
              </button>
              <button
                onClick={() => runEditorCommand('italic')}
                title="Italic"
                className={`p-2 rounded-lg transition-all border active:scale-90 cursor-pointer ${activeStyles.italic ? 'bg-violet-600/20 text-violet-400 border-violet-500/30 shadow-sm shadow-violet-900/20' : 'bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white border-white/5'}`}
              >
                <Italic size={13} className="stroke-[2.5]" />
              </button>
              <button
                onClick={() => runEditorCommand('underline')}
                title="Underline"
                className={`p-2 rounded-lg transition-all border active:scale-90 cursor-pointer ${activeStyles.underline ? 'bg-violet-600/20 text-violet-400 border-violet-500/30 shadow-sm shadow-violet-900/20' : 'bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white border-white/5'}`}
              >
                <Underline size={13} className="stroke-[2.5]" />
              </button>
              <button
                onClick={() => runEditorCommand('strikeThrough')}
                title="Strikethrough"
                className={`p-2 rounded-lg transition-all border active:scale-90 cursor-pointer ${activeStyles.strikeThrough ? 'bg-violet-600/20 text-violet-400 border-violet-500/30 shadow-sm shadow-violet-900/20' : 'bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white border-white/5'}`}
              >
                <Strikethrough size={13} className="stroke-[2.5]" />
              </button>
              <button
                onClick={toggleHighlight}
                title="Highlight Text"
                className="p-2 rounded-lg bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white transition-all border border-white/5 active:scale-90 cursor-pointer"
              >
                <Highlighter size={13} className="stroke-[2.5]" />
              </button>

              <div className="w-[1px] h-5 bg-zinc-800 mx-1" />

              {/* ── Group 3: Lists, Rules & Inserts ── */}
              <button
                onClick={() => runEditorCommand('insertUnorderedList')}
                title="Bullet List"
                className={`p-2 rounded-lg transition-all border active:scale-90 cursor-pointer ${activeStyles.blockType === 'ul' ? 'bg-violet-600/20 text-violet-400 border-violet-500/30 shadow-sm shadow-violet-900/20' : 'bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white border-white/5'}`}
              >
                <List size={13} className="stroke-[2.5]" />
              </button>
              <button
                onClick={() => runEditorCommand('insertOrderedList')}
                title="Numbered List"
                className={`p-2 rounded-lg transition-all border active:scale-90 cursor-pointer ${activeStyles.blockType === 'ol' ? 'bg-violet-600/20 text-violet-400 border-violet-500/30 shadow-sm shadow-violet-900/20' : 'bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white border-white/5'}`}
              >
                <ListTodo size={13} className="stroke-[2.5]" />
              </button>
              <button
                onClick={insertInlineCheckbox}
                title="Checklist"
                className="p-2 rounded-lg bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white transition-all border border-white/5 active:scale-90 cursor-pointer"
              >
                <ListTodo size={13} className="stroke-[2.5] text-violet-400" />
              </button>
              <button
                onClick={() => runEditorCommand('formatBlock', '<blockquote>')}
                title="Quote Block"
                className={`p-2 rounded-lg transition-all border active:scale-90 cursor-pointer ${activeStyles.blockType === 'blockquote' ? 'bg-violet-600/20 text-violet-400 border-violet-500/30 shadow-sm shadow-violet-900/20' : 'bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white border-white/5'}`}
              >
                <Quote size={13} className="stroke-[2.5]" />
              </button>
              <button
                onClick={() => runEditorCommand('insertHorizontalRule')}
                title="Divider Line"
                className="p-2 rounded-lg bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white transition-all border border-white/5 active:scale-90 cursor-pointer"
              >
                <Minus size={13} className="stroke-[2.5]" />
              </button>
              <button
                onClick={insertLink}
                title="Insert Link"
                className="p-2 rounded-lg bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white transition-all border border-white/5 active:scale-90 cursor-pointer"
              >
                <LinkIcon size={13} className="stroke-[2.5]" />
              </button>

              <div className="w-[1px] h-5 bg-zinc-800 mx-1" />

              {/* ── Group 4: Indent & Alignment ── */}
              <button
                onClick={() => runEditorCommand('outdent')}
                title="Outdent"
                className="p-2 rounded-lg bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white transition-all border border-white/5 active:scale-90 cursor-pointer"
              >
                <Outdent size={13} className="stroke-[2.5]" />
              </button>
              <button
                onClick={() => runEditorCommand('indent')}
                title="Indent"
                className="p-2 rounded-lg bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white transition-all border border-white/5 active:scale-90 cursor-pointer"
              >
                <Indent size={13} className="stroke-[2.5]" />
              </button>
              <button
                onClick={() => runEditorCommand('justifyLeft')}
                title="Align Left"
                className={`p-2 rounded-lg transition-all border active:scale-90 cursor-pointer ${activeStyles.alignment === 'left' ? 'bg-violet-600/20 text-violet-400 border-violet-500/30 shadow-sm shadow-violet-900/20' : 'bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white border-white/5'}`}
              >
                <AlignLeft size={13} />
              </button>
              <button
                onClick={() => runEditorCommand('justifyCenter')}
                title="Align Center"
                className={`p-2 rounded-lg transition-all border active:scale-90 cursor-pointer ${activeStyles.alignment === 'center' ? 'bg-violet-600/20 text-violet-400 border-violet-500/30 shadow-sm shadow-violet-900/20' : 'bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white border-white/5'}`}
              >
                <AlignCenter size={13} />
              </button>
              <button
                onClick={() => runEditorCommand('justifyRight')}
                title="Align Right"
                className={`p-2 rounded-lg transition-all border active:scale-90 cursor-pointer ${activeStyles.alignment === 'right' ? 'bg-violet-600/20 text-violet-400 border-violet-500/30 shadow-sm shadow-violet-900/20' : 'bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white border-white/5'}`}
              >
                <AlignRight size={13} />
              </button>

              <div className="w-[1px] h-5 bg-zinc-800 mx-1" />

              {/* ── Group 5: Multimedia Inserts ── */}
              <button
                onClick={() => openMediaModal('toolbar')}
                title="Insert Photo"
                className="p-2 rounded-lg bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white transition-all border border-white/5 active:scale-90 cursor-pointer"
              >
                <Image size={13} className="stroke-[2.5]" />
              </button>
              <button
                onClick={insertSketchpad}
                title="Draw Sketchpad"
                className="p-2 rounded-lg bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white transition-all border border-white/5 active:scale-90 cursor-pointer"
              >
                <PenTool size={13} className="stroke-[2.5]" />
              </button>
              <button
                onClick={insertVoiceMemo}
                title="Record Voice Memo"
                className="p-2 rounded-lg bg-[#131316] hover:bg-[#1c1c22] text-zinc-400 hover:text-white transition-all border border-white/5 active:scale-90 cursor-pointer"
              >
                <Mic size={13} className="stroke-[2.5]" />
              </button>
            </div>

            {/* The Focused Writing Canvas Frame */}
            <div className="bg-[#131316]/50 border border-white/5 rounded-2xl flex-1 flex flex-col overflow-hidden p-6 relative mt-3 shadow-inner shadow-black/20">
              <div
                ref={editorRef}
                contentEditable
                onInput={handleEditorInput}
                className="contenteditable-editor w-full flex-1 bg-transparent border-0 focus:outline-none text-[13px] text-zinc-200 leading-relaxed pr-2 overflow-y-auto no-scrollbar font-normal min-h-[450px]"
                {...({ placeholder: "Start writing your scrapbook memory... Use the toolbar above to format text, insert images, draw sketches, or record voice notes." } as any)}
              />
            </div>

          </div>

          {/* Right Column (4/12) - Minimal Sidebar notebook settings */}
          <div className="col-span-12 lg:col-span-4 flex flex-col gap-5 h-full overflow-y-auto pr-2 pb-6 custom-scrollbar">
            
            {/* ── Metadata Configurations ── */}
            <div className="space-y-4 bg-[#131316]/30 border border-white/5 rounded-2xl p-4 shadow-sm">
              
              {/* Event Title Field */}
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-500">Entry Title</label>
                <input
                  type="text"
                  placeholder="Title of this scrapbook memory..."
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  className="w-full bg-[#18191c]/60 border border-white/5 focus:border-violet-500/60 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none placeholder-zinc-700 transition-all font-bold"
                />
              </div>

              {/* Date & Time Row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-500">Date</label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={e => setFormDate(e.target.value)}
                    className="w-full bg-[#18191c]/60 border border-white/5 focus:border-violet-500/60 rounded-xl px-3 py-2 text-xs text-white focus:outline-none cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-500">Time</label>
                  <input
                    type="time"
                    value={formTime}
                    onChange={e => setFormTime(e.target.value)}
                    className="w-full bg-[#18191c]/60 border border-white/5 focus:border-violet-500/60 rounded-xl px-3 py-2 text-xs text-white focus:outline-none cursor-pointer"
                  />
                </div>
              </div>

              {/* ── Photo Collection Sidebar Gallery ── */}
              <div className="space-y-2.5 pt-4 border-t border-white/5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-555 flex items-center gap-1.5 select-none">
                    <Image size={11} className="text-violet-400" />
                    <span>Photo Collection</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => openMediaModal('sidebar')}
                    title="Add Photo to Collection"
                    className="p-1 rounded-full text-violet-400 hover:text-violet-300 hover:bg-violet-600/10 active:scale-90 transition-all cursor-pointer border border-white/5 bg-[#131316]/50 flex items-center justify-center"
                  >
                    <PlusCircle size={13} className="stroke-[2.5]" />
                  </button>
                </div>
                
                {/* Thumbnail Previews Grid */}
                {formImageUrls.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 pt-1.5">
                    {formImageUrls.map((url, idx) => (
                      <div key={idx} className="relative group rounded-xl overflow-hidden border border-white/5 bg-[#0b0b0d] aspect-video">
                        <img src={url} alt={`Reference ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImageUrlReference(idx)}
                          className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-rose-500 hover:text-rose-450 cursor-pointer"
                          title="Remove reference"
                        >
                          <X size={14} className="stroke-[2.5]" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Event Location Picker Toggle ── */}
              <div className="space-y-2.5 pt-4 border-t border-white/5 flex flex-col">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-500 flex items-center gap-1.5 select-none cursor-pointer" htmlFor="location-toggle-checkbox">
                    <MapPin size={11} className="text-violet-400" />
                    <span>Choose Location</span>
                  </label>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      id="location-toggle-checkbox"
                      checked={showLocationSelector}
                      onChange={e => handleToggleLocation(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-7 h-4 bg-zinc-800 rounded-full peer peer-focus:ring-1 peer-focus:ring-violet-500/50 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 after:border-zinc-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-violet-600 peer-checked:after:bg-white peer-checked:after:border-white"></div>
                  </label>
                </div>
                
                {showLocationSelector && (
                  <div className="space-y-2.5 pt-1.5">
                    {/* Map viewport wrapper */}
                    <div className="relative w-full h-40 rounded-xl border border-white/5 bg-[#0b0b0d] overflow-hidden group shadow-inner">
                      {!leafletLoaded && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-zinc-600 text-[10px] font-bold">
                          <span className="animate-pulse">Loading Map Engine...</span>
                        </div>
                      )}
                      <div id="map-picker-container" className="w-full h-full cursor-crosshair z-20" style={{ opacity: leafletLoaded ? 1 : 0 }} />
                    </div>
                    
                    {/* Reverse geocoding location card display */}
                    {loadingLocationName ? (
                      <div className="p-3 bg-[#18191c]/30 border border-white/5 rounded-xl text-center text-[10px] text-zinc-500 font-bold animate-pulse">
                        Flipping address details...
                      </div>
                    ) : (
                      locationState && (
                        <div className="p-3 bg-[#18191c]/60 border border-white/5 rounded-xl flex flex-col gap-1.5 text-[10px] text-zinc-300">
                          <span className="font-extrabold uppercase tracking-widest text-violet-400 text-[8px]">Chosen Place</span>
                          <span className="font-bold leading-normal text-zinc-200 line-clamp-2">{locationState.name}</span>
                          <span className="font-mono text-zinc-500 mt-0.5">Lat: {locationState.lat.toFixed(5)} • Lng: {locationState.lng.toFixed(5)}</span>
                          <button
                            type="button"
                            onClick={handleClearLocation}
                            className="text-rose-500 hover:text-rose-450 font-extrabold uppercase tracking-widest text-[8px] text-left mt-1 active:scale-95 transition-all self-start cursor-pointer"
                          >
                            Clear Location
                          </button>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>

            </div>

          </div>

        </div>

      </motion.div>

      {/* ── Photo Picker & Media Upload Multi-Tabbed Popup Modal ── */}
      <MediaPickerModal
        isOpen={isMediaModalOpen}
        onClose={closeMediaModal}
        openedFrom={mediaModalOpenedFrom}
        onInsert={handleInsertMediaFromModal}
      />
    </div>
  );
};
