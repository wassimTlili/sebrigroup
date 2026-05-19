import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getNotifications } from '../../api/notifications';
import { useNotifications } from '../../hooks/useNotifications';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmDialog from '../../components/ConfirmDialog';
import { formatRelativeTime, notificationTypeLabels } from '../../utils/formatters';
import toast from 'react-hot-toast';
import {
  HiOutlineBell, HiOutlineCheck, HiOutlineTrash, HiOutlineDocumentText,
  HiOutlineTruck, HiOutlineFilter, HiOutlineExternalLink,
} from 'react-icons/hi';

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

export default function NotificationsPage() {
  const { markAsRead, markAllAsRead, deleteNotification, deleteAll, refreshUnread } = useNotifications();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getNotifications({ page, limit: 20, unreadOnly: unreadOnly || undefined });
      setData(res.data);
    } finally { setLoading(false); }
  }, [page, unreadOnly]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleMarkAsRead = async (id) => {
    try {
      await markAsRead(id);
      setData((d) => d ? { ...d, data: d.data.map((n) => n.id === id ? { ...n, lu: true } : n) } : d);
    } catch (err) { toast.error('Erreur'); }
  };

  const handleMarkAll = async () => {
    try {
      await markAllAsRead();
      toast.success('Notifications marquees lues');
      fetchData();
    } catch (err) { toast.error('Erreur'); }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id);
      setData((d) => d ? { ...d, data: d.data.filter((n) => n.id !== id) } : d);
      toast.success('Notification supprimee');
    } catch (err) { toast.error('Erreur'); }
  };

  const handleDeleteAll = async () => {
    try {
      await deleteAll();
      setConfirmDeleteAll(false);
      toast.success('Toutes les notifications supprimees');
      fetchData();
    } catch (err) { toast.error('Erreur'); }
  };

  const pagination = data?.pagination;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-sm text-gray-500 mt-1">{data?.unreadCount ?? 0} non lues</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setUnreadOnly((u) => !u); setPage(1); refreshUnread(); }}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border transition-colors ${
              unreadOnly ? 'bg-amber-50 border-amber-300 text-amber-700' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <HiOutlineFilter className="w-4 h-4" />
            {unreadOnly ? 'Non lues' : 'Toutes'}
          </button>
          {(data?.unreadCount ?? 0) > 0 && (
            <button
              onClick={handleMarkAll}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg"
            >
              <HiOutlineCheck className="w-4 h-4" /> Tout marquer lu
            </button>
          )}
          {(data?.data?.length ?? 0) > 0 && (
            <button
              onClick={() => setConfirmDeleteAll(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg"
            >
              <HiOutlineTrash className="w-4 h-4" /> Tout supprimer
            </button>
          )}
        </div>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {(data?.data?.length ?? 0) === 0 ? (
            <div className="px-4 py-12 text-center">
              <HiOutlineBell className="w-12 h-12 mx-auto text-gray-300" />
              <p className="mt-3 text-sm text-gray-400">Aucune notification</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {data.data.map((n) => {
                const Icon = iconForType(n.type);
                return (
                  <li key={n.id} className={`flex gap-3 px-4 py-4 hover:bg-gray-50 transition-colors ${!n.lu ? 'bg-amber-50/30' : ''}`}>
                    <div className={`w-10 h-10 shrink-0 rounded-lg flex items-center justify-center ${colorForType(n.type)}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-medium text-gray-900">{n.titre}</p>
                            <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 font-semibold">
                              {notificationTypeLabels[n.type] || n.type}
                            </span>
                            {!n.lu && <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500 text-white font-semibold">Nouveau</span>}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{n.message}</p>
                          <p className="text-xs text-gray-400 mt-1.5">{formatRelativeTime(n.createdAt)}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {n.lien && (
                            <Link
                              to={n.lien}
                              onClick={() => !n.lu && handleMarkAsRead(n.id)}
                              className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg"
                              title="Ouvrir"
                            >
                              <HiOutlineExternalLink className="w-4 h-4" />
                            </Link>
                          )}
                          {!n.lu && (
                            <button
                              onClick={() => handleMarkAsRead(n.id)}
                              className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg"
                              title="Marquer comme lu"
                            >
                              <HiOutlineCheck className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(n.id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                            title="Supprimer"
                          >
                            <HiOutlineTrash className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                Page {pagination.page} sur {pagination.totalPages} ({pagination.total} resultats)
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={pagination.page <= 1}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-50 hover:bg-gray-50 text-sm"
                >
                  Precedent
                </button>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-50 hover:bg-gray-50 text-sm"
                >
                  Suivant
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmDeleteAll}
        onClose={() => setConfirmDeleteAll(false)}
        onConfirm={handleDeleteAll}
        message="Supprimer toutes les notifications ?"
      />
    </div>
  );
}
