import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { ROLE_DASHBOARD_PATHS } from '../utils/constants.js';

export function ProtectedRoute({ allowedRoles = [], children }) {
  const { currentUser } = useStore();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(currentUser.role)) {
    const target = ROLE_DASHBOARD_PATHS[currentUser.role] || '/';
    return <Navigate to={target} replace />;
  }

  return children;
}
