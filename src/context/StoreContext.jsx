import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { loadStore, subscribeStore, getStoredSessionUserId } from '../services/localStore.js';
import { authService, adapterMode } from '../services/index.js';

const StoreContext = createContext(null);

function storeReducer(state, action) {
  switch (action.type) {
    case 'SYNC_STORE':
      return { ...state, data: action.payload };
    case 'SET_USER':
      return { ...state, currentUser: action.payload };
    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, action.payload] };
    case 'REMOVE_TOAST':
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.payload),
      };
    default:
      return state;
  }
}

export function StoreProvider({ children }) {
  const initialData = loadStore();
  const initialUserId = getStoredSessionUserId();
  const initialUser = initialUserId
    ? (() => {
        const found = (initialData.users || []).find((u) => u.id === initialUserId);
        if (!found) return null;
        const { passwordHash: _omit, ...safe } = found;
        return safe;
      })()
    : null;

  const [state, dispatch] = useReducer(storeReducer, {
    data: initialData,
    currentUser: initialUser,
    toasts: [],
  });

  useEffect(() => {
    const unsubscribe = subscribeStore((nextData) => {
      dispatch({ type: 'SYNC_STORE', payload: nextData });
      const activeId = getStoredSessionUserId();
      if (activeId) {
        const found = (nextData.users || []).find((u) => u.id === activeId);
        if (found) {
          const { passwordHash: _omit, ...safe } = found;
          dispatch({ type: 'SET_USER', payload: safe });
        }
      }
    });
    return unsubscribe;
  }, []);

  const value = useMemo(() => {
    const addToast = (title, message = '', tone = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      dispatch({ type: 'ADD_TOAST', payload: { id, title, message, tone } });
      setTimeout(() => {
        dispatch({ type: 'REMOVE_TOAST', payload: id });
      }, 4500);
    };

    const removeToast = (id) => {
      dispatch({ type: 'REMOVE_TOAST', payload: id });
    };

    const login = async (email, password) => {
      const user = await authService.login(email, password);
      dispatch({ type: 'SET_USER', payload: user });
      return user;
    };

    const register = async (payload) => {
      const user = await authService.register(payload);
      dispatch({ type: 'SET_USER', payload: user });
      return user;
    };

    const logout = async () => {
      await authService.logout();
      dispatch({ type: 'SET_USER', payload: null });
    };

    const userNotifications = state.currentUser
      ? (state.data.notifications || []).filter((n) => n.userId === state.currentUser.id)
      : [];

    const unreadCount = userNotifications.filter((n) => !n.read).length;

    return {
      adapterMode,
      store: state.data,
      currentUser: state.currentUser,
      userNotifications,
      unreadCount,
      toasts: state.toasts,
      addToast,
      removeToast,
      login,
      register,
      logout,
    };
  }, [state]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider.');
  }
  return ctx;
}
