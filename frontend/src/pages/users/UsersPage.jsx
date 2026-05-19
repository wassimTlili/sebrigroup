import { useState, useEffect } from 'react';
import { getUsers, register, deleteUser } from '../../api/auth';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import UserForm from './UserForm';
import LoadingSpinner from '../../components/LoadingSpinner';
import { roleLabels, formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineTrash } from 'react-icons/hi';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    setLoading(true);
    getUsers().then((res) => setUsers(res.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async (form) => {
    setSaving(true);
    try {
      await register(form);
      toast.success('Utilisateur cree');
      setShowCreate(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await deleteUser(deleteId);
      toast.success('Utilisateur supprime');
      setDeleteId(null);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
  };

  const columns = [
    { key: 'nom', label: 'Nom' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', render: (r) => (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
        {roleLabels[r.role]}
      </span>
    )},
    { key: 'client', label: 'Client lie', render: (r) => r.client?.nom || '-' },
    { key: 'createdAt', label: 'Date', render: (r) => formatDate(r.createdAt) },
    {
      key: 'actions', label: '', render: (r) => (
        <button onClick={() => setDeleteId(r.id)} className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg">
          <HiOutlineTrash className="w-4 h-4" />
        </button>
      )
    },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Utilisateurs</h1>
        <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 text-sm font-medium">
          <HiOutlinePlus className="w-4 h-4" /> Nouvel utilisateur
        </button>
      </div>

      <DataTable columns={columns} data={users} />

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nouvel utilisateur">
        <UserForm onSubmit={handleCreate} loading={saving} />
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} message="Supprimer cet utilisateur ?" />
    </div>
  );
}
