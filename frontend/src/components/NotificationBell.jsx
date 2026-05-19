import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HiOutlineBell, HiOutlineCheck, HiOutlineTrash, HiOutlineDocumentText, HiOutlineTruck } from 'react-icons/hi';
import { useNotifications } from '../hooks/useNotifications';
import { formatRelativeTime } from '../utils/formatters';

function iconForType(type) {
  if (type?.startsWith('facture_')) return HiOutlineDocumentText;
  if (type?.startsWith('livraison_')) return HiOutlineTruck;
  return HiOutlineBell;
}

function colorForType(type) {
  if (type === 'facture_payee' || type === 'livraison_livree') return 'text-green-600 bg-green-50';
  if (type?.endsWith('_supprimee')) return 'text-red-600 bg-red-50';
  if (type?.startsWith('facture_')) return 'text-amber-600 bg-amber-50';
  if (type?.startsWith('livraison_')) return 'text-blue-600 bg-blue-50';
  return 'text-gray-600 bg-gray-100';
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { notifications, unreadCount, fetchRecent, markAsRead, markAllAsRead, loading } = useNotifications();
  const navigate = useNavigate();
  const ref = useRef(null);

  useEffect(() => {
    if (open) fetchRecent();
  }, [open, fetchRecent]);

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    if (open) document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  const handleClick = async (n) => {
    if (!n.lu) {
      try { await markAsRead(n.id); } catch { /* ignore */ }
    }
    setOpen(false);
    if (n.lien) navigate(n.lien);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
        title="Notifications"
      >
        <HiOutlineBell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[1.1rem] h-[1.1rem] px-1 flex items-center justify-center text-[10px] font-semibold text-white bg-red-500 rounded-full">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
              <p className="text-xs text-gray-400">{unreadCount} non lues</p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-1 text-xs text-amber-600 hover:text-amber-700 font-medium"
              >
                <HiOutlineCheck className="w-3.5 h-3.5" /> Tout marquer
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-gray-50">
            {loading && (
              <div className="px-4 py-6 text-center text-sm text-gray-400">Chargement...</div>
            )}
            {!loading && notifications.length === 0 && (
              <div className="px-4 py-8 text-center">
                <HiOutlineBell className="w-10 h-10 mx-auto text-gray-300" />
                <p className="mt-2 text-sm text-gray-400">Aucune notification</p>
              </div>
            )}
            {!loading && notifications.map((n) => {
              const Icon = iconForType(n.type);
              return (
                <button
                  key={n.id}
                  onClick={() => handleClick(n)}
                  className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors flex gap-3 ${!n.lu ? 'bg-amber-50/40' : ''}`}
                >
                  <div className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center ${colorForType(n.type)}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-gray-900 truncate">{n.titre}</p>
                      {!n.lu && <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0 mt-1.5" />}
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">{n.message}</p>
                    <p className="text-[11px] text-gray-400 mt-1">{formatRelativeTime(n.createdAt)}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="block text-center text-sm text-amber-600 hover:text-amber-700 font-medium py-3 border-t border-gray-100 hover:bg-gray-50"
          >
            Voir toutes les notifications
          </Link>
        </div>
      )}
    </div>
  );
}
