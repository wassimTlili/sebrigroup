import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getFacture, updateFacture } from '../../api/factures';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import FactureForm from './FactureForm';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';
import { HiOutlineArrowLeft, HiOutlinePencil } from 'react-icons/hi';

export default function FactureDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const canEdit = ['admin', 'employe'].includes(user?.role);
  const isClient = user?.role === 'client';
  const [facture, setFacture] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    setLoading(true);
    getFacture(id).then((res) => setFacture(res.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleUpdate = async (form) => {
    setSaving(true);
    try {
      await updateFacture(id, form);
      toast.success('Facture mise a jour');
      setShowEdit(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur'); }
    finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner />;
  if (!facture) return <p className="text-gray-500">Facture introuvable</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/factures" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
          <HiOutlineArrowLeft className="w-4 h-4" /> Retour aux factures
        </Link>
        {canEdit && (
          <button onClick={() => setShowEdit(true)} className="flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
            <HiOutlinePencil className="w-4 h-4" /> Modifier
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">{facture.numeroFacture}</h1>
          <StatusBadge status={facture.statutPaiement} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="text-sm text-gray-500">Client:</span>{' '}
            {isClient
              ? <span className="ml-2">{facture.client?.nom}</span>
              : <Link to={`/clients/${facture.client?.id}`} className="ml-2 text-amber-600 hover:underline">{facture.client?.nom}</Link>}
          </div>
          <div><span className="text-sm text-gray-500">Date:</span> <span className="ml-2">{formatDate(facture.dateFacture)}</span></div>
          <div><span className="text-sm text-gray-500">Quantite:</span> <span className="ml-2">{facture.quantiteSable} tonnes</span></div>
          <div><span className="text-sm text-gray-500">Prix unitaire:</span> <span className="ml-2">{formatCurrency(facture.prixUnitaire)}</span></div>
          <div className="sm:col-span-2"><span className="text-sm text-gray-500">Total:</span> <span className="ml-2 text-lg font-bold">{formatCurrency(facture.total)}</span></div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Livraisons ({facture.livraisons?.length || 0})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Camion</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Quantite</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Adresse</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Date</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {facture.livraisons?.map((l) => (
                <tr key={l.id} className="hover:bg-gray-50">
                  <td className="py-2 px-3">{l.camion?.immatriculation}</td>
                  <td className="py-2 px-3">{l.quantiteLivree} t</td>
                  <td className="py-2 px-3">{l.adresseLivraison}</td>
                  <td className="py-2 px-3">{formatDate(l.dateLivraison)}</td>
                  <td className="py-2 px-3"><StatusBadge status={l.statut} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Modifier facture">
        <FactureForm
          initial={{
            clientId: facture.clientId, quantiteSable: facture.quantiteSable,
            prixUnitaire: facture.prixUnitaire, dateFacture: facture.dateFacture?.split('T')[0],
            statutPaiement: facture.statutPaiement,
          }}
          onSubmit={handleUpdate}
          loading={saving}
        />
      </Modal>
    </div>
  );
}
