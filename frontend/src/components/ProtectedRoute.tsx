import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useNotebookContext } from '../context/NotebookContext';

export const ProtectedRoute: React.FC = () => {
  const { user } = useNotebookContext();
  const token = localStorage.getItem('study_board_token');

  // If there's no user in context and no token in localStorage, redirect to login
  if (!user && !token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
