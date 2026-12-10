import React, { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { notificationService } from '../services/index.js';
import { formatDateTime } from '../utils/date.js';

export function NotificationBell() {
  const { currentUser, userNotifications, unreadCount, addToast } = useStore();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  if (!currentUser) return null;

  const handleMarkRead = async (id) => {
    await notificationService.markAsRead(id);
  };

  const handleMarkAll = async () => {
    await notificationService.markAllAsRead(currentUser.id);
    addToast('Notifications cleared', 'All notifications marked as read.');
  };

  return (
    <div className="notif-wrapper" ref={wrapperRef}>
      <button
        type="button"
        className="notif-bell-btn"
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Bell size={18} />
        {unreadCount > 0 && <span className="notif-count">{unreadCount}</span>}
      </button>

      {open && (
        <div className="notif-popover" role="region" aria-label="In-app notifications">
          <div className="notif-popover__head">
            <strong style={{ fontSize: '0.9rem' }}>
              Notifications ({unreadCount} unread)
            </strong>
            {unreadCount > 0 && (
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={handleMarkAll}
              >
                <CheckCheck size={14} /> Mark all read
              </button>
            )}
          </div>
          <div className="notif-popover__list">
            {userNotifications.length === 0 ? (
              <div style={{ padding: '1.25rem', textAlign: 'center' }} className="text-muted">
                No notifications yet.
              </div>
            ) : (
              userNotifications.slice(0, 12).map((n) => (
                <div
                  key={n.id}
                  className={`notif-item ${!n.read ? 'notif-item--unread' : ''}`}
                  onClick={() => !n.read && handleMarkRead(n.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !n.read) handleMarkRead(n.id);
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>{n.title}</div>
                  <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 2 }}>
                    {n.message}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.72rem', marginTop: 4 }}>
                    {formatDateTime(n.createdAt)} {!n.read && '· Click to mark read'}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
