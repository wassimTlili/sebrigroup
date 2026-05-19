import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getLivraison, updateLivraison } from '../../api/livraisons';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import LivraisonForm from './LivraisonForm';
import { formatDate } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';
import { HiOutlineArrowLeft, HiOutlinePencil } from 'react-icons/hi';

export default function LivraisonDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [livraison, setLivraison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    setLoading(true);
    getLivraison(id).then((res) => setLivraison(res.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [id]);

  const canEdit = ['admin', 'logistique'].includes(user?.role);

  const handleUpdate = async (form) => {
    setSaving(true);
    try {
      await updateLivraison(id, form);
      toast.success('Livraison mise a jour');
      setShowEdit(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner />;
  if (!livraison) return <p className="text-gray-500">Livraison introuvable</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/livraisons" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
          <HiOutlineArrowLeft className="w-4 h-4" /> Retour aux livraisons
        </Link>
        {canEdit && (
          <button onClick={() => setShowEdit(true)} className="flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
            <HiOutlinePencil className="w-4 h-4" /> Modifier
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">Livraison #{livraison.id}</h1>
          <StatusBadge status={livraison.statut} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><span className="text-sm text-gray-500">Client:</span> <span className="ml-2">{livraison.facture?.client?.nom}</span></div>
          <div><span className="text-sm text-gray-500">Facture:</span> <Link to={`/factures/${livraison.facture?.id}`} className="ml-2 text-amber-600 hover:underline">{livraison.facture?.numeroFacture}</Link></div>
          <div><span className="text-sm text-gray-500">Camion:</span> <span className="ml-2">{livraison.camion?.immatriculation} ({livraison.camion?.chauffeur})</span></div>
          <div><span className="text-sm text-gray-500">Quantite:</span> <span className="ml-2">{livraison.quantiteLivree} tonnes</span></div>
          <div><span className="text-sm text-gray-500">Adresse:</span> <span className="ml-2">{livraison.adresseLivraison}</span></div>
          <div><span className="text-sm text-gray-500">Date:</span> <span className="ml-2">{formatDate(livraison.dateLivraison)}</span></div>
        </div>
      </div>

      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Modifier livraison">
        <LivraisonForm
          initial={{
            factureId: livraison.factureId, camionId: livraison.camionId,
            adresseLivraison: livraison.adresseLivraison, quantiteLivree: livraison.quantiteLivree,
            dateLivraison: livraison.dateLivraison?.split('T')[0], statut: livraison.statut,
          }}
          onSubmit={handleUpdate}
          loading={saving}
        />
      </Modal>
    </div>
  );
}
