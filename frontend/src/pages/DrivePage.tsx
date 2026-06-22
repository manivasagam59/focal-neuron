import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Folder, 
  File, 
  FileText, 
  Image as ImageIcon, 
  Search, 
  Plus, 
  FolderPlus, 
  Upload, 
  ChevronRight, 
  ArrowLeft, 
  Trash2, 
  Download, 
  MoreVertical,
  Layers,
  FileCode,
  Edit3,
  AlertCircle,
  X,
  FolderSymlink,
  CornerUpRight,
  FolderOpen,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Grid,
  List
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { apiService } from '../service/apiService';
import { BASE_URL } from '../service/apiInstance';
import { FiHardDrive } from 'react-icons/fi';

// ── Types ────────────────────────────────────────────────────────────────────
interface DriveItem {
  id: string;
  name: string;
  type: 'folder' | 'file';
  parentId: string | null;
  fileType?: 'pdf' | 'image' | 'doc' | 'zip' | 'audio' | 'code';
  size?: string;
  updatedAt: string;
  physical_path?: string;
}

export const DrivePage: React.FC = () => {
  const [items, setItems] = useState<DriveItem[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [isFabOpen, setIsFabOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    const saved = localStorage.getItem('study_board_drive_view_mode');
    return (saved === 'list' || saved === 'grid') ? saved : 'grid';
  });

  useEffect(() => {
    localStorage.setItem('study_board_drive_view_mode', viewMode);
  }, [viewMode]);
  
  // Modals & Action States
  const [isNewFolderOpen, setIsNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [activeItemMenu, setActiveItemMenu] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<DriveItem | null>(null);
  
  // Rename Modal States
  const [isRenameOpen, setIsRenameOpen] = useState(false);
  const [itemToRename, setItemToRename] = useState<DriveItem | null>(null);
  const [renameValue, setRenameValue] = useState('');

  // Move Modal States
  const [isMoveOpen, setIsMoveOpen] = useState(false);
  const [itemToMove, setItemToMove] = useState<DriveItem | null>(null);
  const [selectedDestFolderId, setSelectedDestFolderId] = useState<string | null>(null);

  // File Preview Modal States
  const [previewFile, setPreviewFile] = useState<DriveItem | null>(null);
  const [previewFileType, setPreviewFileType] = useState<string>('file');
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null);
  const [previewTextContent, setPreviewTextContent] = useState<string | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [isPreviewMaximized, setIsPreviewMaximized] = useState(false);
  const [zoomScale, setZoomScale] = useState(1.0);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [previewBgColor, setPreviewBgColor] = useState<'default' | 'white' | 'lightgray' | 'black'>('default');

  const getFileTypeFromExtension = (filename: string): string => {
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'bmp'].includes(ext)) return 'image';
    if (['pdf'].includes(ext)) return 'pdf';
    if (['mp3', 'wav', 'ogg', 'm4a', 'flac'].includes(ext)) return 'audio';
    if (['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'py', 'java', 'cpp', 'c', 'json', 'txt', 'md'].includes(ext)) return 'code';
    return 'file';
  };

  // Collision Warning Alert Modal States
  const [collisionAlert, setCollisionAlert] = useState<{ title: string; message: string } | null>(null);

  // Upload Progress States
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadFileName, setUploadFileName] = useState('');

  // Refs
  const fabRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dragging states
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ x: 0, y: 0 });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoomScale <= 1.0) return;
    setIsPanning(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    panStart.current = { x: e.clientX - panOffset.x, y: e.clientY - panOffset.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanning) return;
    setPanOffset({
      x: e.clientX - panStart.current.x,
      y: e.clientY - panStart.current.y
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsPanning(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  // Load all items from backend
  const loadItems = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await apiService.getDriveItems();
      setItems(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load drive items');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  // Click-outside FAB Speed-dial detector
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (fabRef.current && !fabRef.current.contains(event.target as Node)) {
        setIsFabOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Computed: get folder breadcrumb path trail
  const pathTrail = useMemo(() => {
    const trail: { id: string | null; name: string }[] = [{ id: null, name: 'FocalDrive' }];
    if (!currentFolderId) return trail;

    const pathNodes: { id: string | null; name: string }[] = [];
    let currentId: string | null = currentFolderId;

    while (currentId) {
      const folder = items.find(item => item.id === currentId && item.type === 'folder');
      if (folder) {
        pathNodes.unshift({ id: folder.id, name: folder.name });
        currentId = folder.parentId;
      } else {
        break;
      }
    }
    return [...trail, ...pathNodes];
  }, [currentFolderId, items]);

  // Current active items filtered by parent ID and search query
  const filteredItems = useMemo(() => {
    // Filter by current parent folder
    let folderContents = items.filter(item => item.parentId === currentFolderId);
    
    // Filter by search query if applicable
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      folderContents = items.filter(item => item.name.toLowerCase().includes(query));
    }
    return folderContents;
  }, [currentFolderId, items, searchQuery]);

  // Split into folders and files for neat rendering sections
  const currentFolders = useMemo(() => filteredItems.filter(item => item.type === 'folder'), [filteredItems]);
  const currentFiles = useMemo(() => filteredItems.filter(item => item.type === 'file'), [filteredItems]);

  // Extract base name of a file excluding the extension
  const getBaseName = (name: string, type: 'folder' | 'file') => {
    if (type === 'folder') return name;
    const dotIdx = name.lastIndexOf('.');
    return dotIdx === -1 ? name : name.slice(0, dotIdx);
  };

  // Helper to open rename modal
  const handleOpenRename = (item: DriveItem) => {
    setItemToRename(item);
    setRenameValue(getBaseName(item.name, item.type));
    setIsRenameOpen(true);
    setActiveItemMenu(null);
  };

  // Helper to open move modal
  const handleOpenMove = (item: DriveItem) => {
    setItemToMove(item);
    setSelectedDestFolderId(item.parentId);
    setIsMoveOpen(true);
    setActiveItemMenu(null);
  };

  // Helper to open preview modal
  const handleOpenFilePreview = async (item: DriveItem) => {
    if (item.type === 'folder') {
      setCurrentFolderId(item.id);
      return;
    }

    const calculatedFileType = item.fileType || getFileTypeFromExtension(item.name);
    setPreviewFile(item);
    setPreviewFileType(calculatedFileType);
    setIsPreviewLoading(true);
    setPreviewBlobUrl(null);
    setPreviewTextContent(null);

    const isPreviewable = ['image', 'pdf', 'code', 'audio'].includes(calculatedFileType) || 
                          item.name.toLowerCase().endsWith('.txt') ||
                          item.name.toLowerCase().endsWith('.md');

    if (!isPreviewable) {
      setIsPreviewLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('study_board_token');
      const response = await fetch(`${BASE_URL}/drive/download/${item.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Failed to load file content');

      if (calculatedFileType === 'code' || item.name.toLowerCase().endsWith('.txt') || item.name.toLowerCase().endsWith('.md')) {
        const text = await response.text();
        setPreviewTextContent(text);
      } else {
        const blob = await response.blob();
        
        // Reconstruct the blob with the exact target MIME type so that browser strict checks let the image or SVG render
        const ext = item.name.split('.').pop()?.toLowerCase();
        let finalBlob = blob;
        if (ext === 'svg') {
          finalBlob = new Blob([blob], { type: 'image/svg+xml' });
        } else if (ext === 'png') {
          finalBlob = new Blob([blob], { type: 'image/png' });
        } else if (ext === 'jpg' || ext === 'jpeg') {
          finalBlob = new Blob([blob], { type: 'image/jpeg' });
        } else if (ext === 'gif') {
          finalBlob = new Blob([blob], { type: 'image/gif' });
        } else if (ext === 'pdf') {
          finalBlob = new Blob([blob], { type: 'application/pdf' });
        }
        
        const blobUrl = URL.createObjectURL(finalBlob);
        setPreviewBlobUrl(blobUrl);
      }
    } catch (err: any) {
      console.error(err);
      setError('Could not load file preview contents.');
    } finally {
      setIsPreviewLoading(false);
    }
  };

  // Helper to close preview modal and clean up memory
  const handleCloseFilePreview = () => {
    if (previewBlobUrl) {
      URL.revokeObjectURL(previewBlobUrl);
    }
    setPreviewFile(null);
    setPreviewBlobUrl(null);
    setPreviewTextContent(null);
    setIsPreviewMaximized(false);
    setZoomScale(1.0);
    setPanOffset({ x: 0, y: 0 });
    setPreviewBgColor('default');
  };

  // Submit rename to backend
  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemToRename || !renameValue.trim()) return;

    try {
      setError(null);
      await apiService.renameDriveItem(itemToRename.id, renameValue.trim());
      setIsRenameOpen(false);
      setItemToRename(null);
      setRenameValue('');
      await loadItems();
    } catch (err: any) {
      // Catch name collision
      if (err.message && err.message.includes('already exists')) {
        setCollisionAlert({
          title: 'Name Collision Warning',
          message: err.message
        });
      } else {
        setError(err.message || 'Failed to rename item');
      }
    }
  };

  // Submit move to backend
  const handleMoveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemToMove) return;

    try {
      setError(null);
      await apiService.moveDriveItem(itemToMove.id, selectedDestFolderId);
      setIsMoveOpen(false);
      setItemToMove(null);
      await loadItems();
    } catch (err: any) {
      if (err.message && err.message.includes('already exists')) {
        setCollisionAlert({
          title: 'Move Conflict',
          message: err.message
        });
      } else {
        setError(err.message || 'Failed to move item');
      }
    }
  };

  // Submit create folder to backend
  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    try {
      setError(null);
      await apiService.createFolder({
        name: newFolderName.trim(),
        parentId: currentFolderId
      });
      setNewFolderName('');
      setIsNewFolderOpen(false);
      setIsFabOpen(false);
      await loadItems();
    } catch (err: any) {
      // Catch name collision
      if (err.message && err.message.includes('already exists')) {
        setCollisionAlert({
          title: 'Folder Already Exists',
          message: err.message
        });
      } else {
        setError(err.message || 'Failed to create folder');
      }
    }
  };

  // Triggers the hidden native file input click
  const triggerFileUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = ''; // Reset uploader input
      fileInputRef.current.click();
    }
  };

  // Handle native file change and trigger backend upload with progress tracking
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsFabOpen(false);
    setUploadFileName(file.name);
    setUploadProgress(0);
    setIsUploading(true);
    setError(null);

    try {
      await apiService.uploadFile(file, currentFolderId, (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / (progressEvent.total || file.size)
        );
        setUploadProgress(percentCompleted);
      });
      await loadItems();
    } catch (err: any) {
      // Catch name collision
      if (err.message && err.message.includes('already exists')) {
        setCollisionAlert({
          title: 'File Already Exists',
          message: err.message
        });
      } else {
        setError(err.message || 'Failed to upload file');
      }
    } finally {
      setIsUploading(false);
      setUploadFileName('');
      setUploadProgress(0);
    }
  };

  // Submit delete to backend
  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;

    try {
      setError(null);
      await apiService.deleteDriveItem(itemToDelete.id);
      setItemToDelete(null);
      await loadItems();
    } catch (err: any) {
      setError(err.message || 'Failed to delete item');
    }
  };

  // Direct download handler
  const handleDownloadFile = async (file: DriveItem) => {
    try {
      setActiveItemMenu(null);
      await apiService.downloadDriveFile(file.id, file.name);
    } catch (err: any) {
      setError(err.message || 'Failed to download file');
    }
  };

  // Icon selector helper
  const getFileIcon = (fileType?: string, size: number = 24) => {
    switch (fileType) {
      case 'pdf':
        return <FileText size={size} className="text-rose-400 shrink-0" />;
      case 'image':
        return <ImageIcon size={size} className="text-cyan-400 shrink-0" />;
      case 'code':
        return <FileCode size={size} className="text-amber-400 shrink-0" />;
      case 'zip':
        return <Layers size={size} className="text-violet-400 shrink-0" />;
      default:
        return <File size={size} className="text-slate-400 shrink-0" />;
    }
  };

  // Recursive collection of subfolders for recursive-move prevention
  const getSubfolderIds = (folderId: string): Set<string> => {
    const ids = new Set<string>();
    const queue = [folderId];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      items.forEach(item => {
        if (item.parentId === curr && item.type === 'folder' && !ids.has(item.id)) {
          ids.add(item.id);
          queue.push(item.id);
        }
      });
    }
    return ids;
  };

  // Build complete directory structures for rendering in Move dialog
  const allFoldersTree = useMemo(() => {
    const allFolders = items.filter(item => item.type === 'folder');
    
    // Determine which folders are disallowed (item itself and its children)
    const disallowedIds = new Set<string>();
    if (itemToMove && itemToMove.type === 'folder') {
      disallowedIds.add(itemToMove.id);
      getSubfolderIds(itemToMove.id).forEach(id => disallowedIds.add(id));
    }

    // Indented depth traversal builder
    const buildList = (parentId: string | null, depth: number = 0): { id: string | null; name: string; depth: number; disabled: boolean }[] => {
      const children = allFolders.filter(f => f.parentId === parentId);
      let list: any[] = [];
      children.forEach(child => {
        const disabled = disallowedIds.has(child.id);
        list.push({
          id: child.id,
          name: child.name,
          depth,
          disabled
        });
        if (!disabled) {
          list = [...list, ...buildList(child.id, depth + 1)];
        }
      });
      return list;
    };

    return [
      { id: null, name: 'FocalDrive (Root)', depth: 0, disabled: false },
      ...buildList(null, 1)
    ];
  }, [items, itemToMove]);

  return (
    <div className="flex-1 overflow-y-auto bg-[#0e0e11] custom-scrollbar relative min-h-screen">
      <div className="max-w-5xl mx-auto px-4 md:px-10 py-8 w-full pb-28">
        
        {/* Hidden Native File Uploader */}
        <input 
          ref={fileInputRef}
          type="file" 
          className="hidden" 
          onChange={handleFileChange}
        />

        {/* ── Breadcrumb Route Strip ── */}
        <div className="flex items-center gap-2 flex-wrap bg-[#131314] border border-[#2b2c2f] px-5 py-3 rounded-2xl mb-4 text-xs text-gray-400">
          <FiHardDrive className="text-gray-500" size={18} />
          {pathTrail.map((crumb, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <ChevronRight size={12} className="text-gray-600 shrink-0" />}
              <button
                onClick={() => {
                  setCurrentFolderId(crumb.id);
                  setSearchQuery('');
                }}
                className={`font-medium cursor-pointer hover:text-white transition-colors ${
                  idx === pathTrail.length - 1 ? 'text-white' : ''
                }`}
              >
                {crumb.name}
              </button>
            </React.Fragment>
          ))}
          
          {currentFolderId && (
            <button
              onClick={() => {
                // Navigate up a directory
                const currentFolder = items.find(x => x.id === currentFolderId);
                setCurrentFolderId(currentFolder ? currentFolder.parentId : null);
              }}
              className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#2b2c2f] bg-[#1a1b1e] text-gray-300 hover:text-white hover:border-[#3c4043] transition-colors cursor-pointer"
            >
              <ArrowLeft size={10} />
              <span>Back</span>
            </button>
          )}
        </div>

        {/* Widescreen Search & View Actions Bar */}
        <div className="flex items-center gap-3 mb-8 w-full">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search files and folders..."
              className="w-full pl-12 pr-4 py-3.5 bg-[#131314] border border-[#2b2c2f] rounded-2xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-all shadow-inner"
            />
          </div>

          <div className="flex items-center bg-[#131314] border border-[#2b2c2f] rounded-2xl p-1 shrink-0">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-xl transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#1e1f20] text-emerald-400 border border-[#3c4043]'
                  : 'text-gray-500 hover:text-gray-300 border border-transparent'
              }`}
              title="Grid View"
            >
              <Grid size={18} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-xl transition-all cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#1e1f20] text-emerald-400 border border-[#3c4043]'
                  : 'text-gray-500 hover:text-gray-300 border border-transparent'
              }`}
              title="List View"
            >
              <List size={18} />
            </button>
          </div>
        </div>

        {/* Global Error Banner */}
        {error && (
          <div className="mb-6 flex items-center gap-3 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3.5 rounded-2xl text-xs">
            <AlertCircle size={16} className="shrink-0" />
            <span className="flex-1 font-medium">{error}</span>
            <button onClick={() => setError(null)} className="hover:text-white">
              <X size={14} />
            </button>
          </div>
        )}

        {/* ── Grid View of Contents ── */}
        <div className="space-y-5">
          
          {isLoading ? (
            <div className="text-center py-20">
              <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-xs text-gray-500 font-semibold tracking-wider uppercase">Loading FocalDrive...</p>
            </div>
          ) : (
            <>
              {/* FOLDERS SECTION */}
              {currentFolders.length > 0 && (
                <div>
                  <h2 className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-4">Folders</h2>
                  {viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {currentFolders.map(folder => (
                        <div
                          key={folder.id}
                          className="relative flex items-center justify-between p-3 rounded-2xl bg-[#131314] border border-[#2b2c2f] hover:border-[#3c4043] transition-all cursor-pointer group hover:scale-[1.01]"
                          onDoubleClick={() => handleOpenFilePreview(folder)}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Folder className="text-emerald-400 shrink-0" size={24} />
                            <span className="text-sm font-medium text-white truncate pr-2" title={folder.name}>
                              {folder.name}
                            </span>
                          </div>

                          {/* Options button */}
                          <div className="relative shrink-0" onClick={e => e.stopPropagation()}>
                            <button
                              onClick={() => setActiveItemMenu(activeItemMenu === folder.id ? null : folder.id)}
                              className="p-1 hover:bg-[#28292a] rounded-lg text-gray-500 hover:text-white transition-colors cursor-pointer"
                            >
                              <MoreVertical size={14} />
                            </button>

                            {/* Dropdown Menu */}
                            <AnimatePresence>
                              {activeItemMenu === folder.id && (
                                <>
                                  <div className="fixed inset-0 z-40" onClick={() => setActiveItemMenu(null)} />
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.1 }}
                                    className="absolute right-0 mt-1 w-32 bg-[#1b1c1e] border border-[#2b2c2f] rounded-xl shadow-xl p-1 z-50 text-left"
                                  >
                                    <button
                                      onClick={() => handleOpenRename(folder)}
                                      className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-[#28292a] text-gray-300 rounded-lg text-[11px] transition-colors cursor-pointer font-medium"
                                    >
                                      <Edit3 size={12} />
                                      <span>Rename</span>
                                    </button>
                                    <button
                                      onClick={() => handleOpenMove(folder)}
                                      className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-[#28292a] text-gray-300 rounded-lg text-[11px] transition-colors cursor-pointer font-medium"
                                    >
                                      <FolderSymlink size={12} />
                                      <span>Move</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        setItemToDelete(folder);
                                        setActiveItemMenu(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-red-500/10 hover:text-red-400 rounded-lg text-[11px] text-gray-400 transition-colors cursor-pointer font-medium"
                                    >
                                      <Trash2 size={12} />
                                      <span>Delete</span>
                                    </button>
                                  </motion.div>
                                </>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      {currentFolders.map(folder => (
                        <div
                          key={folder.id}
                          className="relative flex items-center justify-between p-2 px-3 rounded-2xl bg-[#131314] border border-[#2b2c2f] hover:border-[#3c4043] transition-all cursor-pointer group hover:scale-[1.005] select-none gap-4"
                          onDoubleClick={() => handleOpenFilePreview(folder)}
                        >
                          <div className="flex items-center gap-4 min-w-0 flex-1">
                            <div className="w-10 h-10 rounded-xl bg-[#1a1b1e] border border-[#2b2c2f] flex items-center justify-center shrink-0">
                              <Folder className="text-emerald-400 shrink-0" size={18} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="text-sm font-medium text-white truncate block w-full" title={folder.name}>
                                {folder.name}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-6 shrink-0">
                            <span className="text-xs text-gray-500 min-w-[70px] text-right font-medium">Folder</span>
                            <span className="text-xs text-gray-500 min-w-[80px] text-right font-medium">
                              {new Date(folder.updatedAt).toLocaleDateString()}
                            </span>

                            <div className="relative shrink-0" onClick={e => e.stopPropagation()}>
                              <button
                                onClick={() => setActiveItemMenu(activeItemMenu === folder.id ? null : folder.id)}
                                className="p-1.5 hover:bg-[#28292a] rounded-lg text-gray-500 hover:text-white transition-colors cursor-pointer"
                              >
                                <MoreVertical size={14} />
                              </button>

                              <AnimatePresence>
                                {activeItemMenu === folder.id && (
                                  <>
                                    <div className="fixed inset-0 z-40" onClick={() => setActiveItemMenu(null)} />
                                    <motion.div
                                      initial={{ opacity: 0, scale: 0.95 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      exit={{ opacity: 0, scale: 0.95 }}
                                      transition={{ duration: 0.1 }}
                                      className="absolute right-0 mt-1 w-32 bg-[#1b1c1e] border border-[#2b2c2f] rounded-xl shadow-xl p-1 z-50 text-left"
                                    >
                                      <button
                                        onClick={() => handleOpenRename(folder)}
                                        className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-[#28292a] text-gray-300 rounded-lg text-[11px] transition-colors cursor-pointer font-medium"
                                      >
                                        <Edit3 size={12} />
                                        <span>Rename</span>
                                      </button>
                                      <button
                                        onClick={() => handleOpenMove(folder)}
                                        className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-[#28292a] text-gray-300 rounded-lg text-[11px] transition-colors cursor-pointer font-medium"
                                      >
                                        <FolderSymlink size={12} />
                                        <span>Move</span>
                                      </button>
                                      <button
                                        onClick={() => {
                                          setItemToDelete(folder);
                                          setActiveItemMenu(null);
                                        }}
                                        className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-red-500/10 hover:text-red-400 rounded-lg text-[11px] text-gray-400 transition-colors cursor-pointer font-medium"
                                      >
                                        <Trash2 size={12} />
                                        <span>Delete</span>
                                      </button>
                                    </motion.div>
                                  </>
                                )}
                              </AnimatePresence>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* FILES SECTION */}
              {currentFiles.length > 0 && (
                <div>
                  <h2 className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-4">Files</h2>
                  {viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {currentFiles.map(file => (
                        <div
                          key={file.id}
                          onDoubleClick={() => handleOpenFilePreview(file)}
                          className="relative flex flex-col justify-between p-3.5 rounded-3xl bg-[#131314] border border-[#2b2c2f] hover:border-[#3c4043] transition-all group cursor-pointer hover:scale-[1.02] shadow-lg select-none"
                        >
                          {/* Top Row: Icon & Name on left, Options on right */}
                          <div className="flex items-start justify-between gap-2.5 min-w-0">
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <div className="w-9 h-9 rounded-xl bg-[#1a1b1e] border border-[#2b2c2f] flex items-center justify-center shrink-0">
                                {getFileIcon(file.fileType, 18)}
                              </div>
                              <div className="min-w-0 flex-1">
                                <span className="text-sm font-medium text-white truncate block w-full" title={file.name}>
                                  {file.name}
                                </span>
                              </div>
                            </div>

                            {/* Options dropdown button */}
                            <div className="relative shrink-0" onClick={e => e.stopPropagation()}>
                              <button
                                onClick={() => setActiveItemMenu(activeItemMenu === file.id ? null : file.id)}
                                className="p-1.5 hover:bg-[#28292a] rounded-lg text-gray-500 hover:text-white transition-colors cursor-pointer"
                              >
                                <MoreVertical size={14} />
                              </button>

                              <AnimatePresence>
                                {activeItemMenu === file.id && (
                                  <>
                                    <div className="fixed inset-0 z-40" onClick={() => setActiveItemMenu(null)} />
                                    <motion.div
                                      initial={{ opacity: 0, scale: 0.95 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      exit={{ opacity: 0, scale: 0.95 }}
                                      transition={{ duration: 0.1 }}
                                      className="absolute right-0 mt-1 w-36 bg-[#1b1c1e] border border-[#2b2c2f] rounded-xl shadow-xl p-1 z-50 text-left"
                                    >
                                      <button
                                        onClick={() => handleDownloadFile(file)}
                                        className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-[#28292a] rounded-lg text-[11px] text-gray-300 transition-colors cursor-pointer font-medium"
                                      >
                                        <Download size={12} />
                                        <span>Download</span>
                                      </button>
                                      <button
                                        onClick={() => handleOpenRename(file)}
                                        className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-[#28292a] rounded-lg text-[11px] text-gray-300 transition-colors cursor-pointer font-medium"
                                      >
                                        <Edit3 size={12} />
                                        <span>Rename</span>
                                      </button>
                                      <button
                                        onClick={() => handleOpenMove(file)}
                                        className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-[#28292a] rounded-lg text-[11px] text-gray-300 transition-colors cursor-pointer font-medium"
                                      >
                                        <FolderSymlink size={12} />
                                        <span>Move</span>
                                      </button>
                                      <button
                                        onClick={() => {
                                          setItemToDelete(file);
                                          setActiveItemMenu(null);
                                        }}
                                        className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-red-500/10 hover:text-red-400 rounded-lg text-[11px] text-gray-400 transition-colors cursor-pointer font-medium"
                                      >
                                        <Trash2 size={12} />
                                        <span>Delete</span>
                                      </button>
                                    </motion.div>
                                  </>
                                )}
                              </AnimatePresence>
                            </div>
                          </div>

                          {/* Divider */}
                          <div className="border-t border-[#1e1f22]/60 my-2" />

                          {/* Bottom Row */}
                          <div className="flex items-center justify-between text-[10px] text-gray-500 leading-none">
                            <span>{file.size}</span>
                            <span>{new Date(file.updatedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      {currentFiles.map(file => (
                        <div
                          key={file.id}
                          onDoubleClick={() => handleOpenFilePreview(file)}
                          className="relative flex items-center justify-between py-2 px-3 rounded-2xl bg-[#131314] border border-[#2b2c2f] hover:border-[#3c4043] transition-all group cursor-pointer hover:scale-[1.005] select-none gap-4"
                        >
                          {/* Left Side: Icon & Name */}
                          <div className="flex items-center gap-4 min-w-0 flex-1">
                            <div className="w-10 h-10 rounded-xl bg-[#1a1b1e] border border-[#2b2c2f] flex items-center justify-center shrink-0">
                              {getFileIcon(file.fileType, 18)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="text-sm font-medium text-white truncate block w-full" title={file.name}>
                                {file.name}
                              </span>
                            </div>
                          </div>

                          {/* Right Side: Size, Date, Options */}
                          <div className="flex items-center gap-6 shrink-0">
                            <span className="text-xs text-gray-500 min-w-[70px] text-right font-medium">{file.size}</span>
                            <span className="text-xs text-gray-500 min-w-[80px] text-right font-medium">
                              {new Date(file.updatedAt).toLocaleDateString()}
                            </span>

                            {/* Options dropdown button */}
                            <div className="relative shrink-0" onClick={e => e.stopPropagation()}>
                              <button
                                onClick={() => setActiveItemMenu(activeItemMenu === file.id ? null : file.id)}
                                className="p-1.5 hover:bg-[#28292a] rounded-lg text-gray-500 hover:text-white transition-colors cursor-pointer"
                              >
                                <MoreVertical size={14} />
                              </button>

                              <AnimatePresence>
                                {activeItemMenu === file.id && (
                                  <>
                                    <div className="fixed inset-0 z-40" onClick={() => setActiveItemMenu(null)} />
                                    <motion.div
                                      initial={{ opacity: 0, scale: 0.95 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      exit={{ opacity: 0, scale: 0.95 }}
                                      transition={{ duration: 0.1 }}
                                      className="absolute right-0 mt-1 w-36 bg-[#1b1c1e] border border-[#2b2c2f] rounded-xl shadow-xl p-1 z-50 text-left"
                                    >
                                      <button
                                        onClick={() => handleDownloadFile(file)}
                                        className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-[#28292a] rounded-lg text-[11px] text-gray-300 transition-colors cursor-pointer font-medium"
                                      >
                                        <Download size={12} />
                                        <span>Download</span>
                                      </button>
                                      <button
                                        onClick={() => handleOpenRename(file)}
                                        className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-[#28292a] rounded-lg text-[11px] text-gray-300 transition-colors cursor-pointer font-medium"
                                      >
                                        <Edit3 size={12} />
                                        <span>Rename</span>
                                      </button>
                                      <button
                                        onClick={() => handleOpenMove(file)}
                                        className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-[#28292a] rounded-lg text-[11px] text-gray-300 transition-colors cursor-pointer font-medium"
                                      >
                                        <FolderSymlink size={12} />
                                        <span>Move</span>
                                      </button>
                                      <button
                                        onClick={() => {
                                          setItemToDelete(file);
                                          setActiveItemMenu(null);
                                        }}
                                        className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-red-500/10 hover:text-red-400 rounded-lg text-[11px] text-gray-400 transition-colors cursor-pointer font-medium"
                                      >
                                        <Trash2 size={12} />
                                        <span>Delete</span>
                                      </button>
                                    </motion.div>
                                  </>
                                )}
                              </AnimatePresence>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* EMPTY FOLDER STATE */}
              {filteredItems.length === 0 && (
                <div className="text-center py-20 border border-dashed border-[#2b2c2f] rounded-2xl max-w-lg mx-auto">
                  <Folder size={48} className="mx-auto text-gray-700 mb-4" />
                  <h3 className="text-sm font-bold text-white">This folder is empty</h3>
                  <p className="text-xs text-gray-500 mt-1.5 px-4">
                    Use the floating action button in the bottom right corner to upload documents or create new folders inside this path.
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* ── Speed-Dial FLOATING ACTION BUTTON (FAB) ── */}
        <div ref={fabRef} className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 select-none">
          
          {/* FLOATING ACTION OPTIONS */}
          <AnimatePresence>
            {isFabOpen && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="flex flex-col items-end gap-2 mb-1"
              >
                {/* Option: Upload File */}
                <button
                  onClick={triggerFileUpload}
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#1b1c1e] hover:bg-[#28292a] border border-[#2b2c2f] text-gray-300 hover:text-white transition-all cursor-pointer shadow-lg group hover:scale-[1.03]"
                >
                  <span className="text-[11px] font-semibold text-gray-400 group-hover:text-white transition-colors">Upload File</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <Upload size={14} />
                  </div>
                </button>

                {/* Option: Create New Folder */}
                <button
                  onClick={() => {
                    setIsNewFolderOpen(true);
                  }}
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#1b1c1e] hover:bg-[#28292a] border border-[#2b2c2f] text-gray-300 hover:text-white transition-all cursor-pointer shadow-lg group hover:scale-[1.03]"
                >
                  <span className="text-[11px] font-semibold text-gray-400 group-hover:text-white transition-colors">Create Folder</span>
                  <div className="w-8 h-8 rounded-lg bg-[#28292a] border border-[#3c4043] text-white flex items-center justify-center">
                    <FolderPlus size={14} />
                  </div>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* MAIN CIRCULAR TRIGGER BUTTON */}
          <button
            onClick={() => setIsFabOpen(!isFabOpen)}
            className={`w-14 h-14 rounded-full flex items-center justify-center cursor-pointer shadow-xl border select-none transition-all duration-300 ${
              isFabOpen 
                ? 'bg-[#1e1f20] border-[#3c4043] text-emerald-400 rotate-45 scale-[1.05]' 
                : 'bg-emerald-600 border-emerald-500 text-white hover:bg-emerald-500 shadow-emerald-950/20'
            }`}
            title="Add to Drive"
          >
            <Plus size={26} />
          </button>
        </div>

      </div>

      {/* ── MODAL: Create New Folder ── */}
      <AnimatePresence>
        {isNewFolderOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsNewFolderOpen(false);
                setNewFolderName('');
              }}
              className="absolute inset-0 bg-[#060608]/80 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="w-full max-w-sm bg-[#121318] border border-[#2b2c2f] rounded-3xl shadow-2xl overflow-hidden z-10 relative p-6 text-left"
            >
              <h3 className="text-lg font-bold text-white mb-1">Create Folder</h3>
              <p className="text-xs text-gray-500 mb-4">Enter a name for your new study folder.</p>

              <form onSubmit={handleCreateFolder} className="space-y-4">
                <input
                  type="text"
                  required
                  value={newFolderName}
                  onChange={e => setNewFolderName(e.target.value)}
                  placeholder="e.g. Computer Science II"
                  className="w-full bg-[#1e1f20] border border-[#3c4043] focus:border-emerald-500 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none placeholder-gray-600 transition-all"
                  autoFocus
                />

                <div className="flex items-center gap-3 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewFolderOpen(false);
                      setNewFolderName('');
                    }}
                    className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs transition-colors cursor-pointer"
                  >
                    Create
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL: Rename Item ── */}
      <AnimatePresence>
        {isRenameOpen && itemToRename && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsRenameOpen(false);
                setItemToRename(null);
                setRenameValue('');
              }}
              className="absolute inset-0 bg-[#060608]/80 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="w-full max-w-sm bg-[#121318] border border-[#2b2c2f] rounded-3xl shadow-2xl overflow-hidden z-10 relative p-6 text-left"
            >
              <h3 className="text-lg font-bold text-white mb-1">
                Rename {itemToRename.type === 'folder' ? 'Folder' : 'File'}
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                Enter a new name for "{itemToRename.name}".
              </p>

              <form onSubmit={handleRenameSubmit} className="space-y-4">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    required
                    value={renameValue}
                    onChange={e => setRenameValue(e.target.value)}
                    placeholder="New name..."
                    className="w-full bg-[#1e1f20] border border-[#3c4043] focus:border-emerald-500 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none placeholder-gray-600 transition-all pr-12"
                    autoFocus
                  />
                  {itemToRename.type === 'file' && itemToRename.name.includes('.') && (
                    <span className="absolute right-4 text-xs font-semibold text-gray-500 select-none">
                      {itemToRename.name.slice(itemToRename.name.lastIndexOf('.'))}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRenameOpen(false);
                      setItemToRename(null);
                      setRenameValue('');
                    }}
                    className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs transition-colors cursor-pointer"
                  >
                    Rename
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL: Move File or Folder ── */}
      <AnimatePresence>
        {isMoveOpen && itemToMove && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsMoveOpen(false);
                setItemToMove(null);
              }}
              className="absolute inset-0 bg-[#060608]/80 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="w-full max-w-md bg-[#121318] border border-[#2b2c2f] rounded-3xl shadow-2xl overflow-hidden z-10 relative flex flex-col max-h-[80vh] text-left"
            >
              <div className="p-6 border-b border-[#222225] shrink-0">
                <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
                  <CornerUpRight size={20} className="text-emerald-400" />
                  <span>Move "{itemToMove.name}"</span>
                </h3>
                <p className="text-xs text-gray-500">Select a destination folder in your study board.</p>
              </div>

              {/* Scrollable Folder Picker List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar bg-[#0e0e11]">
                {allFoldersTree.map((folderNode) => (
                  <button
                    key={folderNode.id || 'root'}
                    disabled={folderNode.disabled}
                    onClick={() => setSelectedDestFolderId(folderNode.id)}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-semibold text-left transition-all ${
                      folderNode.disabled
                        ? 'text-gray-600 bg-[#16171a]/20 cursor-not-allowed border border-transparent'
                        : selectedDestFolderId === folderNode.id
                        ? 'bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 shadow-md'
                        : 'text-gray-300 hover:bg-[#1a1b20] hover:text-white border border-transparent'
                    }`}
                    style={{ paddingLeft: `${folderNode.depth * 18 + 16}px` }}
                  >
                    <FolderOpen size={16} className={selectedDestFolderId === folderNode.id ? 'text-emerald-400 shrink-0' : 'text-gray-500 shrink-0'} />
                    <span className="truncate">{folderNode.name}</span>
                    {folderNode.disabled && (
                      <span className="ml-auto text-[9px] font-bold text-gray-600 bg-gray-900/50 px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                        Disallowed
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="p-6 border-t border-[#222225] flex items-center gap-3 justify-end bg-[#131419] shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsMoveOpen(false);
                    setItemToMove(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleMoveSubmit}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs transition-colors cursor-pointer flex items-center gap-1.5 shadow-lg shadow-emerald-950/20"
                >
                  <CornerUpRight size={13} />
                  <span>Move Here</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL: File Preview Modal Window ── */}
      <AnimatePresence>
        {previewFile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseFilePreview}
              className="absolute inset-0 bg-[#060608]/85 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className={`bg-[#121318] shadow-2xl overflow-hidden z-10 relative flex flex-col text-left transition-all duration-300 ${
                isPreviewMaximized 
                  ? 'fixed inset-0 w-screen h-screen rounded-none border-none' 
                  : 'w-full max-w-4xl h-[85vh] rounded-3xl border border-[#2b2c2f]'
              }`}
            >
              {/* Header */}
              <div className="px-4 py-2 border-b border-[#222225] flex items-center justify-between shrink-0 bg-[#131419]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-1.5 rounded-lg bg-[#1a1b1e] border border-[#2b2c2f] shrink-0">
                    {getFileIcon(previewFile.fileType, 16)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-white truncate leading-tight" title={previewFile.name}>
                      {previewFile.name}
                    </h3>
                    <p className="text-[9px] text-gray-500 mt-0 leading-none">
                      {previewFile.size} • Updated {new Date(previewFile.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setIsPreviewMaximized(!isPreviewMaximized)}
                    className="p-1.5 hover:bg-[#28292a] rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
                    title={isPreviewMaximized ? "Restore view" : "Maximize view"}
                  >
                    {isPreviewMaximized ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                  </button>
                  <button
                    onClick={() => handleDownloadFile(previewFile)}
                    className="p-1.5 hover:bg-[#28292a] rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
                    title="Download File"
                  >
                    <Download size={15} />
                  </button>
                  <button
                    onClick={handleCloseFilePreview}
                    className="p-1.5 hover:bg-[#28292a] rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
                    title="Close Preview"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              {/* Content Panel */}
              <div className={`flex-1 overflow-hidden flex items-center justify-center p-6 relative select-none transition-colors duration-200 ${
                previewBgColor === 'white' ? 'bg-white' :
                previewBgColor === 'lightgray' ? 'bg-[#e5e7eb]' :
                previewBgColor === 'black' ? 'bg-black' :
                'bg-[#0a0a0c]'
              }`}>
                {isPreviewLoading ? (
                  <div className="text-center">
                    <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-[11px] text-gray-500 uppercase tracking-widest font-semibold">Loading file content...</p>
                  </div>
                ) : previewBlobUrl && previewFileType === 'image' ? (
                  <div className="w-full h-full relative overflow-hidden flex items-center justify-center">
                    {/* Zoomable / Panning Area */}
                    <div 
                      className="w-full h-full flex items-center justify-center absolute inset-0"
                      style={{ 
                        cursor: zoomScale > 1 ? (isPanning ? 'grabbing' : 'grab') : 'default',
                        touchAction: 'none'
                      }}
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerLeave={handlePointerUp}
                    >
                      <img 
                        src={previewBlobUrl} 
                        alt={previewFile.name} 
                        className="max-w-full max-h-full object-contain rounded-xl shadow-lg transition-transform duration-100 ease-out pointer-events-none select-none"
                        style={{ 
                          transform: `scale(${zoomScale}) translate(${panOffset.x / zoomScale}px, ${panOffset.y / zoomScale}px)` 
                        }}
                      />
                    </div>

                    {/* Floating Zoom & Background Toolbar - outside the drag/pan container so it is completely unaffected by pointer capture */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3.5 bg-[#1b1c1e]/90 border border-[#2b2c2f] px-5 py-2.5 rounded-2xl shadow-xl backdrop-blur-md z-30 select-none">
                      <button
                        onClick={() => {
                          setZoomScale(prev => {
                            const newScale = Math.max(0.5, prev - 0.25);
                            if (newScale <= 1.0) setPanOffset({ x: 0, y: 0 });
                            return newScale;
                          });
                        }}
                        disabled={zoomScale <= 0.5}
                        className="p-1 text-gray-400 hover:text-white disabled:text-gray-600 transition-colors cursor-pointer"
                        title="Zoom Out"
                      >
                        <ZoomOut size={16} />
                      </button>

                      <span className="text-xs font-bold text-gray-300 font-mono select-none w-12 text-center">
                        {Math.round(zoomScale * 100)}%
                      </span>

                      <button
                        onClick={() => setZoomScale(prev => Math.min(4.0, prev + 0.25))}
                        disabled={zoomScale >= 4.0}
                        className="p-1 text-gray-400 hover:text-white disabled:text-gray-600 transition-colors cursor-pointer"
                        title="Zoom In"
                      >
                        <ZoomIn size={16} />
                      </button>

                      <button
                        onClick={() => {
                          setZoomScale(1.0);
                          setPanOffset({ x: 0, y: 0 });
                        }}
                        className="p-1 text-gray-400 hover:text-white transition-colors cursor-pointer border-l border-[#2b2c2f] pl-3"
                        title="Reset View"
                      >
                        <RotateCcw size={15} />
                      </button>

                      {/* Background Color Switcher */}
                      <div className="relative border-l border-[#2b2c2f] pl-3 flex items-center gap-1.5">
                        <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">BG:</span>
                        <div className="flex items-center gap-1">
                          {(['default', 'white', 'lightgray', 'black'] as const).map((bg) => (
                            <button
                              key={bg}
                              onClick={() => setPreviewBgColor(bg)}
                              className={`w-4 h-4 rounded-full border transition-all cursor-pointer ${
                                bg === 'default' ? 'bg-[#0a0a0c] border-[#3c4043]' :
                                bg === 'white' ? 'bg-white border-[#3c4043]' :
                                bg === 'lightgray' ? 'bg-[#e5e7eb] border-[#3c4043]' :
                                'bg-black border-[#3c4043]'
                              } ${
                                previewBgColor === bg 
                                  ? 'scale-[1.25] border-emerald-500 ring-2 ring-emerald-500/20' 
                                  : 'hover:scale-[1.1]'
                              }`}
                              title={`${bg.charAt(0).toUpperCase() + bg.slice(1)} Background`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : previewBlobUrl && previewFileType === 'pdf' ? (
                  <embed 
                    src={previewBlobUrl} 
                    type="application/pdf" 
                    className="w-full h-full rounded-xl border border-[#222225]"
                  />
                ) : previewBlobUrl && previewFileType === 'audio' ? (
                  <div className="w-full max-w-md p-6 rounded-2xl bg-[#131419] border border-[#2b2c2f] text-center shadow-xl space-y-4">
                    <ImageIcon size={32} className="mx-auto text-emerald-400 animate-pulse" />
                    <h4 className="text-xs font-bold text-white">{previewFile.name}</h4>
                    <audio controls src={previewBlobUrl} className="w-full mt-2" />
                  </div>
                ) : previewTextContent !== null ? (
                  <pre className="w-full h-full text-xs text-gray-300 font-mono p-5 rounded-xl border border-[#222225] bg-[#0c0d12] overflow-auto custom-scrollbar select-text leading-relaxed tab-size-4">
                    <code>{previewTextContent}</code>
                  </pre>
                ) : (
                  // Fallback Download view for ZIP, DOCX, and other unpreviewable formats
                  <div className="text-center max-w-sm p-6 rounded-2xl border border-dashed border-[#222225] bg-[#131419]/40">
                    <Layers size={44} className="mx-auto text-gray-600 mb-4" />
                    <h4 className="text-sm font-extrabold text-white mb-2">No Preview Available</h4>
                    <p className="text-xs text-gray-500 leading-relaxed mb-6">
                      We cannot preview "{previewFile.name}" directly. Download the file physically to review its contents.
                    </p>
                    <button
                      onClick={() => handleDownloadFile(previewFile)}
                      className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 mx-auto shadow-lg shadow-emerald-950/20"
                    >
                      <Download size={14} />
                      <span>Download File</span>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL: Delete Confirmation Custom Popup ── */}
      <ConfirmationModal
        isOpen={itemToDelete !== null}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDelete}
        title={itemToDelete?.type === 'folder' ? 'Delete Folder' : 'Delete File'}
        message={`Are you sure you want to delete "${itemToDelete?.name}"? Doing so will permanently erase it ${
          itemToDelete?.type === 'folder' ? 'and all of its child files/folders' : ''
        } physically from the backend filesystem.`}
        confirmText="Confirm Delete"
        danger={true}
      />

      {/* ── MODAL: Name Collision / Warning Alert Popup ── */}
      <AnimatePresence>
        {collisionAlert && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCollisionAlert(null)}
              className="absolute inset-0 bg-[#060608]/80 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="w-full max-w-sm bg-[#121318] border border-amber-500/30 rounded-3xl shadow-2xl overflow-hidden z-10 relative p-6 text-left"
            >
              <div className="flex items-center gap-2.5 text-amber-500 mb-3">
                <AlertCircle size={22} className="shrink-0" />
                <h3 className="text-sm font-extrabold text-white">{collisionAlert.title}</h3>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed mb-5">
                {collisionAlert.message}
              </p>
              
              <div className="flex items-center justify-end">
                <button
                  onClick={() => setCollisionAlert(null)}
                  className="px-5 py-2 bg-[#1e1f20] hover:bg-[#28292a] border border-[#2b2c2f] text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Understood
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── OVERLAY: File Upload Status Progress Bar ── */}
      <AnimatePresence>
        {isUploading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060608]/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[#121318] border border-[#2b2c2f] rounded-3xl shadow-2xl p-6 text-left"
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-bold text-white">Uploading File...</h4>
                <span className="text-xs font-semibold text-emerald-400 font-mono">{uploadProgress}%</span>
              </div>
              <p className="text-xs text-gray-500 truncate mb-4" title={uploadFileName}>
                {uploadFileName}
              </p>
              
              {/* Progress track */}
              <div className="w-full h-2 bg-[#1a1b1e] rounded-full overflow-hidden border border-[#222225] p-0.5">
                <motion.div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full"
                  initial={{ width: '0%' }}
                  animate={{ width: `${uploadProgress}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
