import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Check, 
  X, 
  Edit3
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../service/apiService';
import { ConfirmationModal } from '../components/ConfirmationModal';

interface TaskGroup {
  id: string;
  name: string;
  color: 'emerald' | 'blue' | 'rose' | 'violet' | 'amber' | 'slate';
}

interface GoogleTask {
  id: string;
  title: string;
  notes?: string;
  groupId: string; // References the dynamic TaskGroup id
  createdAt: string;
  completed?: boolean;
}

const COLOR_THEMES = [
  { key: 'emerald', hex: '#10b981', bgClass: 'bg-emerald-500/10', borderClass: 'border-emerald-500/20', textClass: 'text-emerald-400', hoverBorder: 'hover:border-emerald-500/30' },
  { key: 'blue', hex: '#3b82f6', bgClass: 'bg-blue-500/10', borderClass: 'border-blue-500/20', textClass: 'text-blue-400', hoverBorder: 'hover:border-blue-500/30' },
  { key: 'rose', hex: '#f43f5e', bgClass: 'bg-rose-500/10', borderClass: 'border-rose-500/20', textClass: 'text-rose-400', hoverBorder: 'hover:border-rose-500/30' },
  { key: 'violet', hex: '#8b5cf6', bgClass: 'bg-violet-500/10', borderClass: 'border-violet-500/20', textClass: 'text-violet-400', hoverBorder: 'hover:border-violet-500/30' },
  { key: 'amber', hex: '#f59e0b', bgClass: 'bg-amber-500/10', borderClass: 'border-amber-500/20', textClass: 'text-amber-400', hoverBorder: 'hover:border-amber-500/30' },
  { key: 'slate', hex: '#64748b', bgClass: 'bg-slate-500/10', borderClass: 'border-slate-500/20', textClass: 'text-slate-400', hoverBorder: 'hover:border-slate-500/30' }
] as const;

const DEFAULT_GROUPS: TaskGroup[] = [
  { id: 'group_todo', name: 'To Do', color: 'emerald' },
  { id: 'group_inprogress', name: 'In Progress', color: 'blue' },
  { id: 'group_completed', name: 'Completed', color: 'slate' }
];

const SEED_TASKS: GoogleTask[] = [
  {
    id: 'task_se_1',
    title: 'Design concepts review',
    notes: "We need 2 different concepts for a software page in our program.\n\nI've attached 2 concepts that will give you an idea to reproduce but with a new look and feel. We'd like to keep the colors similar but you can add different colors.",
    groupId: 'group_todo',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    id: 'task_se_2',
    title: 'Development integrations',
    notes: "Secured web platform that will integrate and pull data from several other web apps to which I subscribe and have the api access to.",
    groupId: 'group_todo',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
  },
  {
    id: 'task_se_3',
    title: 'Deep linking settings',
    notes: "Dynamic links to work with our iOS and Android apps.",
    groupId: 'group_inprogress',
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString()
  },
  {
    id: 'task_se_4',
    title: 'Logo redesign vector files',
    notes: "An existing redesign. The logo includes shading from light red to red, and we want to keep the exact shape, but make it one solid color.",
    groupId: 'group_inprogress',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
  }
];

export const TasksPage: React.FC = () => {
  // Load dynamic groups
  const [groups, setGroups] = useState<TaskGroup[]>([]);

  // Load dynamic tasks
  const [tasks, setTasks] = useState<GoogleTask[]>([]);

  // Dynamic Group Card popup creation state
  const [isGroupCreateOpen, setIsGroupCreateOpen] = useState(false);
  const [groupCreateName, setGroupCreateName] = useState('');
  const [groupCreateColor, setGroupCreateColor] = useState<TaskGroup['color']>('emerald');

  // Dynamic Group Card editing state
  const [isGroupEditOpen, setIsGroupEditOpen] = useState(false);
  const [groupEditId, setGroupEditId] = useState('');
  const [groupEditName, setGroupEditName] = useState('');
  const [groupEditColor, setGroupEditColor] = useState<TaskGroup['color']>('emerald');

  // Task creation state
  const [isTaskCreateOpen, setIsTaskCreateOpen] = useState(false);
  const [taskCreateTitle, setTaskCreateTitle] = useState('');
  const [taskCreateNotes, setTaskCreateNotes] = useState('');
  const [taskCreateGroupId, setTaskCreateGroupId] = useState('');

  // Edit Task Details state
  const [editingTask, setEditingTask] = useState<GoogleTask | null>(null);

  // State for dynamic group card deletion confirmation popup
  const [deleteGroupTarget, setDeleteGroupTarget] = useState<string | null>(null);

  // Fetch groups and tasks on mount
  useEffect(() => {
    const fetchTasksAndGroups = async () => {
      try {
        const fetchedGroups = await apiService.getTaskGroups();
        const fetchedTasks = await apiService.getTasks();
        
        // If the backend has no groups yet, seed them!
        if (fetchedGroups.length === 0) {
          const seededGroups = [];
          for (const g of DEFAULT_GROUPS) {
            const created = await apiService.createTaskGroup({ name: g.name, color: g.color });
            seededGroups.push(created);
          }
          setGroups(seededGroups);
          
          // Seed tasks if empty
          if (fetchedTasks.length === 0) {
            const seededTasks = [];
            for (const t of SEED_TASKS) {
              const matchedGroup = seededGroups.find(sg => sg.name.toLowerCase() === DEFAULT_GROUPS.find(dg => dg.id === t.groupId)?.name.toLowerCase());
              const finalGroupId = matchedGroup ? matchedGroup.id : seededGroups[0].id;
              const created = await apiService.createTask({
                title: t.title,
                notes: t.notes,
                groupId: finalGroupId
              });
              seededTasks.push(created);
            }
            setTasks(seededTasks);
          } else {
            setTasks(fetchedTasks);
          }
        } else {
          setGroups(fetchedGroups);
          setTasks(fetchedTasks);
        }
      } catch (err) {
        console.error("Failed to fetch tasks and task groups from backend", err);
        // Fallback to localStorage
        const storedGroups = localStorage.getItem('study_board_task_groups');
        const storedTasks = localStorage.getItem('study_board_google_tasks');
        if (storedGroups) setGroups(JSON.parse(storedGroups));
        if (storedTasks) setTasks(JSON.parse(storedTasks));
      }
    };
    fetchTasksAndGroups();
  }, []);

  // Sync groups & tasks to local storage as cache/fallback
  useEffect(() => {
    if (groups.length > 0) {
      localStorage.setItem('study_board_task_groups', JSON.stringify(groups));
    }
  }, [groups]);

  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem('study_board_google_tasks', JSON.stringify(tasks));
    }
  }, [tasks]);

  // Listen for open group modal event from global header
  useEffect(() => {
    const handleOpen = () => {
      setGroupCreateName('');
      setGroupCreateColor('emerald');
      setIsGroupCreateOpen(true);
    };
    window.addEventListener('open-new-group-modal', handleOpen);
    return () => window.removeEventListener('open-new-group-modal', handleOpen);
  }, []);

  // --- Group Card Operations ---
  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupCreateName.trim()) return;

    try {
      const created = await apiService.createTaskGroup({
        name: groupCreateName.trim(),
        color: groupCreateColor
      });
      setGroups(prev => [...prev, created]);
    } catch (err) {
      console.error("Failed to create group on backend", err);
      const fallbackGroup: TaskGroup = {
        id: 'group_' + Date.now(),
        name: groupCreateName.trim(),
        color: groupCreateColor
      };
      setGroups(prev => [...prev, fallbackGroup]);
    }
    setGroupCreateName('');
    setGroupCreateColor('emerald');
    setIsGroupCreateOpen(false);
  };

  const handleSaveGroupEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupEditName.trim() || !groupEditId) return;

    try {
      await apiService.updateTaskGroup(groupEditId, {
        name: groupEditName.trim(),
        color: groupEditColor
      });
    } catch (err) {
      console.error("Failed to edit task group on backend", err);
    }

    setGroups(prev => prev.map(g => g.id === groupEditId ? { 
      ...g, 
      name: groupEditName.trim(), 
      color: groupEditColor 
    } : g));

    setIsGroupEditOpen(false);
    setGroupEditId('');
  };

  const handleDeleteGroup = (groupId: string) => {
    setDeleteGroupTarget(groupId);
  };

  const handleConfirmDeleteGroup = async () => {
    if (deleteGroupTarget) {
      try {
        await apiService.deleteTaskGroup(deleteGroupTarget);
      } catch (err) {
        console.error("Failed to delete task group on backend", err);
      }
      setGroups(prev => prev.filter(g => g.id !== deleteGroupTarget));
      setTasks(prev => prev.filter(t => t.groupId !== deleteGroupTarget));
      setDeleteGroupTarget(null);
    }
  };

  // --- Task Card Operations ---
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskCreateTitle.trim() || !taskCreateGroupId) return;

    try {
      const created = await apiService.createTask({
        title: taskCreateTitle.trim(),
        notes: taskCreateNotes.trim() || undefined,
        groupId: taskCreateGroupId
      });
      setTasks(prev => [...prev, created]);
    } catch (err) {
      console.error("Failed to create task on backend", err);
      const fallbackTask: GoogleTask = {
        id: 'task_' + Date.now(),
        title: taskCreateTitle.trim(),
        notes: taskCreateNotes.trim() || undefined,
        groupId: taskCreateGroupId,
        createdAt: new Date().toISOString()
      };
      setTasks(prev => [...prev, fallbackTask]);
    }

    setTaskCreateTitle('');
    setTaskCreateNotes('');
    setTaskCreateGroupId('');
    setIsTaskCreateOpen(false);
  };

  const handleSaveEdit = async () => {
    if (!editingTask) return;
    try {
      await apiService.updateTask(editingTask.id, {
        title: editingTask.title,
        notes: editingTask.notes,
        groupId: editingTask.groupId,
        completed: editingTask.completed
      });
    } catch (err) {
      console.error("Failed to edit task on backend", err);
    }
    setTasks(prev => prev.map(t => t.id === editingTask.id ? editingTask : t));
    setEditingTask(null);
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await apiService.deleteTask(id);
    } catch (err) {
      console.error("Failed to delete task on backend", err);
    }
    setTasks(prev => prev.filter(t => t.id !== id));
    setEditingTask(null);
  };

  // --- Drag and Drop ---
  const [activeDragOverGroupId, setActiveDragOverGroupId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, groupId: string) => {
    e.preventDefault();
    setActiveDragOverGroupId(groupId);
  };

  const handleDragLeave = () => {
    setActiveDragOverGroupId(null);
  };

  const handleDrop = async (e: React.DragEvent, targetGroupId: string) => {
    e.preventDefault();
    setActiveDragOverGroupId(null);
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    const taskToMove = tasks.find(t => t.id === taskId);
    if (!taskToMove || taskToMove.groupId === targetGroupId) return;

    // Optimistically update frontend state
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, groupId: targetGroupId } : t));

    try {
      await apiService.updateTask(taskId, {
        groupId: targetGroupId
      });
    } catch (err) {
      console.error("Failed to move task on backend", err);
      // Revert if error
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, groupId: taskToMove.groupId } : t));
    }
  };

  // --- Toggle Complete ---
  const handleToggleComplete = async (task: GoogleTask) => {
    const nextCompleted = !task.completed;
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: nextCompleted } : t));

    try {
      await apiService.updateTask(task.id, {
        completed: nextCompleted
      });
    } catch (err) {
      console.error("Failed to toggle task complete status on backend", err);
      // Revert if error
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: task.completed } : t));
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#0b0b0d] text-[#e3e3e3] select-none h-full">
      
      {/* ── Kanban Columns Grid Container (Fills exact remaining space) ── */}
      <div className="flex-1 overflow-x-auto custom-scrollbar p-6 bg-[#0b0b0d]">
        <div className="h-full flex gap-6 items-stretch pb-2">
          {groups.map(group => {
            const groupTasks = tasks.filter(t => t.groupId === group.id);
            return renderGroupColumn(group, groupTasks);
          })}
        </div>
      </div>

      {/* ── Dynamic Group Card Creation Modal ── */}
      <AnimatePresence>
        {isGroupCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsGroupCreateOpen(false)}
              className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer"
            />

            <motion.form
              onSubmit={handleCreateGroup}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="w-full max-w-md bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl p-6 relative z-10 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white">Create New Task Group</h2>
                <button
                  type="button"
                  onClick={() => setIsGroupCreateOpen(false)}
                  className="text-gray-500 hover:text-white cursor-pointer transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase">Group Title *</label>
                <input
                  type="text"
                  value={groupCreateName}
                  onChange={e => setGroupCreateName(e.target.value)}
                  placeholder="e.g. Code Review"
                  required
                  className="w-full bg-[#0b0b0d] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  autoFocus
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase">Group Card Color Theme</label>
                <div className="flex items-center gap-2 h-10 mt-1">
                  {COLOR_THEMES.map(c => (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => setGroupCreateColor(c.key)}
                      title={c.key}
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-all cursor-pointer hover:scale-110
                        ${groupCreateColor === c.key ? 'scale-110 border border-white' : 'border border-transparent'}`}
                      style={{ backgroundColor: c.hex }}
                    >
                      {groupCreateColor === c.key && <Check size={12} className="text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setIsGroupCreateOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:text-white rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer shadow-md"
                >
                  Create Group
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* ── Dynamic Group Card Editing Modal ── */}
      <AnimatePresence>
        {isGroupEditOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsGroupEditOpen(false)}
              className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer"
            />

            <motion.form
              onSubmit={handleSaveGroupEdit}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="w-full max-w-md bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl p-6 relative z-10 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white">Edit Task Group Details</h2>
                <button
                  type="button"
                  onClick={() => setIsGroupEditOpen(false)}
                  className="text-gray-500 hover:text-white cursor-pointer transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase">Group Title *</label>
                <input
                  type="text"
                  value={groupEditName}
                  onChange={e => setGroupEditName(e.target.value)}
                  placeholder="e.g. Code Review"
                  required
                  className="w-full bg-[#0b0b0d] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  autoFocus
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase">Group Card Color Theme</label>
                <div className="flex items-center gap-2 h-10 mt-1">
                  {COLOR_THEMES.map(c => (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => setGroupEditColor(c.key)}
                      title={c.key}
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-all cursor-pointer hover:scale-110
                        ${groupEditColor === c.key ? 'scale-110 border border-white' : 'border border-transparent'}`}
                      style={{ backgroundColor: c.hex }}
                    >
                      {groupEditColor === c.key && <Check size={12} className="text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setIsGroupEditOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:text-white rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* ── Task Card Creation Modal ── */}
      <AnimatePresence>
        {isTaskCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsTaskCreateOpen(false)}
              className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer"
            />

            <motion.form
              onSubmit={handleCreateTask}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="w-full max-w-md bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl p-6 relative z-10 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white">Add Task Card</h2>
                <button
                  type="button"
                  onClick={() => setIsTaskCreateOpen(false)}
                  className="text-gray-500 hover:text-white cursor-pointer transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase">Title *</label>
                <input
                  type="text"
                  value={taskCreateTitle}
                  onChange={e => setTaskCreateTitle(e.target.value)}
                  placeholder="Task Title"
                  required
                  className="w-full bg-[#0b0b0d] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  autoFocus
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase">Notes / Details</label>
                <textarea
                  value={taskCreateNotes}
                  onChange={e => setTaskCreateNotes(e.target.value)}
                  placeholder="Notes..."
                  rows={4}
                  className="w-full bg-[#0b0b0d] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none resize-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setIsTaskCreateOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:text-white rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer shadow-md"
                >
                  Add Card
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* ── Edit Task Card Modal ── */}
      <AnimatePresence>
        {editingTask && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleSaveEdit}
              className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="w-full max-w-lg bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl p-6 relative z-10 flex flex-col gap-4 max-h-[85vh] overflow-y-auto custom-scrollbar"
            >
              <h2 className="text-sm font-bold text-white">Edit Task Details</h2>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase">Title</label>
                <input
                  type="text"
                  value={editingTask.title}
                  onChange={e => setEditingTask({ ...editingTask, title: e.target.value })}
                  placeholder="Task Title"
                  required
                  className="w-full bg-[#0b0b0d] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase">Notes / Details</label>
                <textarea
                  value={editingTask.notes || ''}
                  onChange={e => setEditingTask({ ...editingTask, notes: e.target.value })}
                  placeholder="Notes..."
                  rows={4}
                  className="w-full bg-[#0b0b0d] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none resize-none leading-relaxed"
                />
              </div>

              <div className="flex items-center gap-3 bg-[#0b0b0d] border border-[#2b2c2f] p-4 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setEditingTask({ ...editingTask, completed: !editingTask.completed })}
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer ${
                    editingTask.completed 
                      ? 'bg-emerald-500 border-emerald-500 text-white' 
                      : 'border-[#3c4043] hover:border-emerald-500'
                  }`}
                >
                  {editingTask.completed && <Check size={12} className="stroke-[3]" />}
                </button>
                <span className="text-xs font-semibold text-gray-300">Mark as Completed</span>
              </div>

              <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => handleDeleteTask(editingTask.id)}
                  className="p-2 text-gray-500 hover:text-red-400 rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
                  title="Delete Task Card"
                >
                  <Trash2 size={16} />
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingTask(null)}
                    className="px-4 py-2 text-xs font-semibold text-gray-500 hover:text-white rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveEdit}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer shadow-md"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Floating Action Button (FAB) in Page Right Bottom ── */}
      <button
        onClick={() => {
          setGroupCreateName('');
          setGroupCreateColor('emerald');
          setIsGroupCreateOpen(true);
        }}
        className="fixed bottom-8 right-8 z-30 w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-2xl shadow-emerald-950/50 hover:scale-110 active:scale-95 border border-emerald-500/20 transition-all cursor-pointer group"
        title="Create New Task Group Column"
      >
        <Plus size={24} className="group-hover:rotate-90 transition-transform duration-300" />
      </button>

      {/* Delete Dynamic Task Group Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteGroupTarget !== null}
        onClose={() => setDeleteGroupTarget(null)}
        onConfirm={handleConfirmDeleteGroup}
        title="Delete Task Group"
        message={`Are you sure you want to delete "${
          groups.find(g => g.id === deleteGroupTarget)?.name || 'this task group'
        }"? All tasks inside this group card will be permanently deleted. This action cannot be undone.`}
        confirmText="Delete Group"
        danger={true}
        requireCode={false}
      />

    </div>
  );

  // Renders a dynamic vertical Group Column Card
  function renderGroupColumn(group: TaskGroup, list: GoogleTask[]) {
    const theme = COLOR_THEMES.find(c => c.key === group.color) ?? COLOR_THEMES[5];
    const isDragOver = activeDragOverGroupId === group.id;

    return (
      <div 
        key={group.id}
        style={{ width: '380px', minWidth: '380px' }}
        onDragOver={(e) => handleDragOver(e, group.id)}
        onDragLeave={handleDragLeave}
        onDrop={(e) => handleDrop(e, group.id)}
        className={`shrink-0 bg-[#131314]/40 border rounded-3xl p-5 flex flex-col h-full overflow-hidden transition-all duration-200 ${
          isDragOver 
            ? 'border-emerald-500 bg-[#131314]/70 scale-[1.01] shadow-2xl shadow-emerald-950/20' 
            : 'border-[#222225]'
        }`}
      >
        {/* Column Header */}
        <div className="flex items-center justify-between mb-4 px-1 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`text-xs font-semibold capitalize truncate ${theme.textClass}`}>{group.name}</span>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${theme.borderClass} ${theme.textClass} ${theme.bgClass}`}>
              {list.length}
            </span>
          </div>
          
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Edit Group Button */}
            <button
              onClick={() => {
                setGroupEditId(group.id);
                setGroupEditName(group.name);
                setGroupEditColor(group.color);
                setIsGroupEditOpen(true);
              }}
              className="p-1 text-gray-600 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
              title="Edit task group details"
            >
              <Edit3 size={12} />
            </button>
            
            {/* Delete Group Button */}
            <button
              onClick={() => handleDeleteGroup(group.id)}
              className="p-1 text-gray-600 hover:text-red-400 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
              title="Delete this dynamic task group"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {/* Dynamic Column "+" Card Creator Trigger */}
        <button
          onClick={() => {
            setTaskCreateGroupId(group.id);
            setTaskCreateTitle('');
            setTaskCreateNotes('');
            setIsTaskCreateOpen(true);
          }}
          className={`w-full py-3 mb-4 bg-[#18191c]/40 border border-dashed border-[#2b2c2f] rounded-2xl flex items-center justify-center gap-2 text-xs font-semibold text-gray-500 hover:text-white transition-all cursor-pointer group shrink-0 ${theme.hoverBorder}`}
          title={`Add card to ${group.name}`}
        >
          <Plus size={14} className={`group-hover:rotate-90 transition-transform duration-200 text-gray-500 group-hover:${theme.textClass}`} />
          <span>Add new card</span>
        </button>

        {/* Scrollable vertical list of cards inside this group */}
        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-1">
          <AnimatePresence mode="popLayout">
            {list.map(t => {
              return (
                <motion.div
                  key={t.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={() => setEditingTask({ ...t })}
                  draggable={true}
                  onDragStart={(e: any) => handleDragStart(e, t.id)}
                  className={`bg-[#18191c] hover:bg-[#1f2024] border border-[#2b2c2f] hover:border-[#3c4043] rounded-2xl py-3 px-4 cursor-grab active:cursor-grabbing flex flex-col justify-between gap-3 shadow hover:shadow-lg transition-all duration-200`}
                >
                  {/* Card Title & Snippet */}
                  <div className="space-y-2">
                    <div className="flex items-start gap-2.5 leading-normal">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleComplete(t);
                        }}
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer ${
                          t.completed 
                            ? 'bg-emerald-500 border-emerald-500 text-white' 
                            : 'border-[#3c4043] hover:border-emerald-500 text-transparent hover:text-emerald-500/30'
                        }`}
                        title={t.completed ? "Mark as Incomplete" : "Mark as Complete"}
                      >
                        <Check size={12} className="stroke-[3]" />
                      </button>

                      <div className="flex-1 min-w-0">
                        <h3 className={`text-sm font-semibold leading-snug transition-all ${
                          t.completed 
                            ? 'text-gray-500 line-through decoration-gray-600/70 font-medium' 
                            : 'text-white'
                        }`}>
                          {t.title}
                        </h3>
                      </div>
                    </div>
                    {t.notes && (
                      <p className={`text-[11px] leading-relaxed pr-2 line-clamp-3 overflow-hidden whitespace-pre-wrap transition-colors ${
                        t.completed ? 'text-gray-600' : 'text-gray-400'
                      }`}>
                        {t.notes}
                      </p>
                    )}
                  </div>

                  {/* Card Bottom Panel - Minimal details icon for visual completeness */}
                  <div className="flex items-center justify-between border-t border-white/5 pt-2.5 mt-1 shrink-0 text-gray-600 text-[10px]">
                    <span className="text-[9px] text-gray-500 select-none">
                      {new Date(t.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    );
  }
};
