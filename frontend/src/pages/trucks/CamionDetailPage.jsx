import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCamion, updateCamion } from '../../api/camions';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import CamionForm from './CamionForm';
import { formatDate } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';
import { HiOutlineArrowLeft, HiOutlinePencil } from 'react-icons/hi';

export default function CamionDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [camion, setCamion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    setLoading(true);
    getCamion(id).then((res) => setCamion(res.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [id]);

  const canEdit = ['admin', 'logistique'].includes(user?.role);

  const handleUpdate = async (form) => {
    setSaving(true);
    try {
      await updateCamion(id, form);
      toast.success('Camion mis a jour');
      setShowEdit(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner />;
  if (!camion) return <p className="text-gray-500">Camion introuvable</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/camions" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
          <HiOutlineArrowLeft className="w-4 h-4" /> Retour aux camions
        </Link>
        {canEdit && (
          <button onClick={() => setShowEdit(true)} className="flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
            <HiOutlinePencil className="w-4 h-4" /> Modifier
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">{camion.immatriculation}</h1>
          <StatusBadge status={camion.statut} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><span className="text-sm text-gray-500">Chauffeur:</span> <span className="ml-2">{camion.chauffeur}</span></div>
          <div><span className="text-sm text-gray-500">Capacite:</span> <span className="ml-2">{camion.capacite} tonnes</span></div>
          <div><span className="text-sm text-gray-500">Date d'ajout:</span> <span className="ml-2">{formatDate(camion.dateCreation)}</span></div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Historique des livraisons ({camion.livraisons?.length || 0})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Client</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Facture</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Quantite</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Date</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {camion.livraisons?.map((l) => (
                <tr key={l.id} className="hover:bg-gray-50">
                  <td className="py-2 px-3">{l.facture?.client?.nom}</td>
                  <td className="py-2 px-3">{l.facture?.numeroFacture}</td>
                  <td className="py-2 px-3">{l.quantiteLivree} t</td>
                  <td className="py-2 px-3">{formatDate(l.dateLivraison)}</td>
                  <td className="py-2 px-3"><StatusBadge status={l.statut} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Modifier camion">
        <CamionForm
          initial={{ immatriculation: camion.immatriculation, capacite: camion.capacite, chauffeur: camion.chauffeur, statut: camion.statut }}
          onSubmit={handleUpdate}
          loading={saving}
        />
      </Modal>
    </div>
  );
}
