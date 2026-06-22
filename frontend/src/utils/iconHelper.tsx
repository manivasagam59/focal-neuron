import React from 'react';
import type { IconType } from 'react-icons';
import { 
  FaCode, 
  FaPython, 
  FaGlobe, 
  FaBook, 
  FaRobot, 
  FaFlask, 
  FaDraftingCompass, 
  FaPalette,
  FaFileAlt,
  FaAtom,
  FaBrain,
  FaDna,
  FaCalculator,
  FaDatabase,
  FaHistory,
  FaMusic,
  FaLanguage
} from 'react-icons/fa';

export const notebookIconsMap: Record<string, IconType> = {
  notebook: FaBook,
  code: FaCode,
  python: FaPython,
  robot: FaRobot,
  web: FaGlobe,
  flask: FaFlask,
  math: FaDraftingCompass,
  art: FaPalette,
  atom: FaAtom,
  brain: FaBrain,
  dna: FaDna,
  calculator: FaCalculator,
  database: FaDatabase,
  history: FaHistory,
  music: FaMusic,
  language: FaLanguage
};

export const getNotebookIcon = (iconKey: string, size = 18, isActive = false): React.ReactNode => {
  const IconComponent = notebookIconsMap[iconKey];
  const colorClass = isActive ? "text-emerald-500" : "text-[#c4c7c5]";
  if (IconComponent) {
    return <IconComponent size={size} className={`${colorClass} shrink-0`} />;
  }
  return <FaFileAlt size={size} className={`${colorClass} shrink-0`} />;
};

export const availableIconsList = [
  { key: 'notebook', label: 'Book / Notebook' },
  { key: 'code', label: 'Code Blocks' },
  { key: 'python', label: 'Python Symbol' },
  { key: 'robot', label: 'Robotics / AI' },
  { key: 'web', label: 'Web Platform' },
  { key: 'flask', label: 'Science / Lab' },
  { key: 'math', label: 'Mathematics' },
  { key: 'art', label: 'Art / Creative' },
  { key: 'atom', label: 'Physics / Atom' },
  { key: 'brain', label: 'Cognitive Science' },
  { key: 'dna', label: 'Biology / DNA' },
  { key: 'calculator', label: 'Accounting / Calculations' },
  { key: 'database', label: 'Database / SQL' },
  { key: 'history', label: 'History / Social' },
  { key: 'music', label: 'Music & Audio' },
  { key: 'language', label: 'Languages' }
];
