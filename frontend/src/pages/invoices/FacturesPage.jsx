import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getFactures, createFacture, deleteFacture } from '../../api/factures';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import FactureForm from './FactureForm';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineEye, HiOutlineTrash } from 'react-icons/hi';

export default function FacturesPage() {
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
      const res = await getFactures({ page, limit: 10, statut: statut || undefined });
      setData(res.data);
    } finally { setLoading(false); }
  }, [page, statut]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async (form) => {
    setSaving(true);
    try {
      await createFacture(form);
      toast.success('Facture creee');
      setShowCreate(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await deleteFacture(deleteId);
      toast.success('Facture supprimee');
      setDeleteId(null);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  const isClient = user?.role === 'client';
  const canCreate = ['admin', 'employe'].includes(user?.role);

  const columns = [
    { key: 'numeroFacture', label: 'Numero', render: (r) => <Link to={`/factures/${r.id}`} className="text-amber-600 hover:underline font-medium">{r.numeroFacture}</Link> },
    ...(isClient ? [] : [{ key: 'client', label: 'Client', render: (r) => r.client?.nom }]),
    { key: 'dateFacture', label: 'Date', render: (r) => formatDate(r.dateFacture) },
    { key: 'quantiteSable', label: 'Quantite (t)' },
    { key: 'total', label: 'Total', render: (r) => formatCurrency(r.total) },
    { key: 'statutPaiement', label: 'Paiement', render: (r) => <StatusBadge status={r.statutPaiement} /> },
    {
      key: 'actions', label: '', render: (r) => (
        <div className="flex gap-1">
          <Link to={`/factures/${r.id}`} className="p-1.5 hover:bg-gray-100 rounded-lg"><HiOutlineEye className="w-4 h-4" /></Link>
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
        <h1 className="text-2xl font-bold text-gray-900">{isClient ? 'Mes factures' : 'Factures'}</h1>
        {canCreate && (
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 text-sm font-medium">
            <HiOutlinePlus className="w-4 h-4" /> Nouvelle facture
          </button>
        )}
      </div>

      <select value={statut} onChange={(e) => { setStatut(e.target.value); setPage(1); }} className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 outline-none">
        <option value="">Tous les statuts</option>
        <option value="paye">Paye</option>
        <option value="non_paye">Non paye</option>
        <option value="partiel">Partiel</option>
      </select>

      {loading ? <LoadingSpinner /> : (
        <DataTable columns={columns} data={data?.data} pagination={data?.pagination} onPageChange={setPage} />
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nouvelle facture">
        <FactureForm onSubmit={handleCreate} loading={saving} />
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} message="Supprimer cette facture et ses livraisons ?" />
    </div>
  );
}
