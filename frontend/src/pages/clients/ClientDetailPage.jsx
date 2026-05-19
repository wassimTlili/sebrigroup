import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getClient } from '../../api/clients';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { HiOutlineArrowLeft } from 'react-icons/hi';

export default function ClientDetailPage() {
  const { id } = useParams();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getClient(id).then((res) => setClient(res.data.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!client) return <p className="text-gray-500">Client introuvable</p>;

  return (
    <div className="space-y-6">
      <Link to="/clients" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
        <HiOutlineArrowLeft className="w-4 h-4" /> Retour aux clients
      </Link>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900">{client.nom}</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <div><span className="text-sm text-gray-500">Telephone:</span> <span className="ml-2 text-gray-900">{client.telephone}</span></div>
          <div><span className="text-sm text-gray-500">Email:</span> <span className="ml-2 text-gray-900">{client.email || '-'}</span></div>
          <div><span className="text-sm text-gray-500">Adresse:</span> <span className="ml-2 text-gray-900">{client.adresse}</span></div>
          <div><span className="text-sm text-gray-500">Client depuis:</span> <span className="ml-2 text-gray-900">{formatDate(client.dateCreation)}</span></div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Historique des factures ({client.factures?.length || 0})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Numero</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Date</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Quantite (t)</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Total</th>
                <th className="text-left py-2 px-3 text-gray-500 font-medium">Paiement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {client.factures?.map((f) => (
                <tr key={f.id} className="hover:bg-gray-50">
                  <td className="py-2 px-3"><Link to={`/factures/${f.id}`} className="text-amber-600 hover:underline">{f.numeroFacture}</Link></td>
                  <td className="py-2 px-3">{formatDate(f.dateFacture)}</td>
                  <td className="py-2 px-3">{f.quantiteSable}</td>
                  <td className="py-2 px-3">{formatCurrency(f.total)}</td>
                  <td className="py-2 px-3"><StatusBadge status={f.statutPaiement} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
