import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getLivraisons, createLivraison, deleteLivraison } from '../../api/livraisons';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import LivraisonForm from './LivraisonForm';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineEye, HiOutlineTrash } from 'react-icons/hi';

export default function LivraisonsPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statut, setStatut] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getLivraisons({ page, limit: 10, statut: statut || undefined });
      setData(res.data);
    } finally { setLoading(false); }
  }, [page, statut]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async (form) => {
    setSaving(true);
    try {
      await createLivraison(form);
      toast.success('Livraison creee');
      setShowCreate(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await deleteLivraison(deleteId);
      toast.success('Livraison supprimee');
      setDeleteId(null);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  const canCreate = ['admin', 'employe'].includes(user?.role);
  const isClient = user?.role === 'client';

  const columns = [
    isClient
      ? { key: 'facture', label: 'Facture', render: (r) => <Link to={`/livraisons/${r.id}`} className="text-amber-600 hover:underline font-medium">{r.facture?.numeroFacture}</Link> }
      : { key: 'client', label: 'Client', render: (r) => <Link to={`/livraisons/${r.id}`} className="text-amber-600 hover:underline font-medium">{r.facture?.client?.nom}</Link> },
    ...(isClient ? [] : [{ key: 'facture', label: 'Facture', render: (r) => r.facture?.numeroFacture }]),
    { key: 'camion', label: 'Camion', render: (r) => r.camion?.immatriculation },
    { key: 'quantiteLivree', label: 'Quantite (t)' },
    { key: 'adresseLivraison', label: 'Adresse' },
    { key: 'dateLivraison', label: 'Date', render: (r) => formatDate(r.dateLivraison) },
    { key: 'statut', label: 'Statut', render: (r) => <StatusBadge status={r.statut} /> },
    {
      key: 'actions', label: '', render: (r) => (
        <div className="flex gap-1">
          <Link to={`/livraisons/${r.id}`} className="p-1.5 hover:bg-gray-100 rounded-lg"><HiOutlineEye className="w-4 h-4" /></Link>
          {user?.role === 'admin' && (
            <button onClick={() => setDeleteId(r.id)} className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg"><HiOutlineTrash className="w-4 h-4" /></button>
          )}
        </div>
      )
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{isClient ? 'Mes livraisons' : 'Livraisons'}</h1>
        {canCreate && (
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 text-sm font-medium">
            <HiOutlinePlus className="w-4 h-4" /> Nouvelle livraison
          </button>
        )}
      </div>

      <select value={statut} onChange={(e) => { setStatut(e.target.value); setPage(1); }} className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 outline-none">
        <option value="">Tous les statuts</option>
        <option value="en_attente">En attente</option>
        <option value="en_cours">En cours</option>
        <option value="livree">Livree</option>
      </select>

      {loading ? <LoadingSpinner /> : (
        <DataTable columns={columns} data={data?.data} pagination={data?.pagination} onPageChange={setPage} />
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nouvelle livraison">
        <LivraisonForm onSubmit={handleCreate} loading={saving} />
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} message="Supprimer cette livraison ?" />
    </div>
  );
}
