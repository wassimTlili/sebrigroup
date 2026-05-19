import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getClients, createClient, deleteClient } from '../../api/clients';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import ClientForm from './ClientForm';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDate } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineEye, HiOutlineTrash } from 'react-icons/hi';

export default function ClientsPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getClients({ page, limit: 10, search });
      setData(res.data);
    } finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async (form) => {
    setSaving(true);
    try {
      await createClient(form);
      toast.success('Client cree');
      setShowCreate(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await deleteClient(deleteId);
      toast.success('Client supprime');
      setDeleteId(null);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  const columns = [
    { key: 'nom', label: 'Nom', render: (r) => <Link to={`/clients/${r.id}`} className="text-amber-600 hover:underline font-medium">{r.nom}</Link> },
    { key: 'telephone', label: 'Telephone' },
    { key: 'email', label: 'Email' },
    { key: 'adresse', label: 'Adresse' },
    { key: 'dateCreation', label: 'Date', render: (r) => formatDate(r.dateCreation) },
    {
      key: 'actions', label: '', render: (r) => (
        <div className="flex gap-1">
          <Link to={`/clients/${r.id}`} className="p-1.5 hover:bg-gray-100 rounded-lg"><HiOutlineEye className="w-4 h-4" /></Link>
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
        <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 text-sm font-medium">
          <HiOutlinePlus className="w-4 h-4" /> Nouveau client
        </button>
      </div>

      <input
        type="text"
        placeholder="Rechercher..."
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        className="w-full max-w-sm px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none text-sm"
      />

      {loading ? <LoadingSpinner /> : (
        <DataTable columns={columns} data={data?.data} pagination={data?.pagination} onPageChange={setPage} />
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nouveau client">
        <ClientForm onSubmit={handleCreate} loading={saving} />
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} message="Supprimer ce client ?" />
    </div>
  );
}
