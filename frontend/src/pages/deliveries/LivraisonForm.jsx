import { useState, useEffect } from 'react';
import { getFactures } from '../../api/factures';
import { getCamions } from '../../api/camions';

export default function LivraisonForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState(initial || {
    factureId: '', camionId: '', adresseLivraison: '', quantiteLivree: '',
    dateLivraison: new Date().toISOString().split('T')[0], statut: 'en_attente',
  });
  const [factures, setFactures] = useState([]);
  const [camions, setCamions] = useState([]);

  useEffect(() => {
    getFactures({ limit: 100 }).then((res) => setFactures(res.data.data));
    getCamions({ limit: 100 }).then((res) => setCamions(res.data.data)).catch(() => {});
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Facture *</label>
        <select name="factureId" value={form.factureId} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none">
          <option value="">Selectionner une facture</option>
          {factures.map((f) => <option key={f.id} value={f.id}>{f.numeroFacture} - {f.client?.nom}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Camion *</label>
        <select name="camionId" value={form.camionId} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none">
          <option value="">Selectionner un camion</option>
          {camions.map((c) => <option key={c.id} value={c.id}>{c.immatriculation} - {c.chauffeur}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Adresse de livraison *</label>
        <input name="adresseLivraison" value={form.adresseLivraison} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Quantite (tonnes) *</label>
          <input name="quantiteLivree" type="number" step="0.1" value={form.quantiteLivree} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
          <input name="dateLivraison" type="date" value={form.dateLivraison} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
        </div>
      </div>
      {initial && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
          <select name="statut" value={form.statut} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none">
            <option value="en_attente">En attente</option>
            <option value="en_cours">En cours</option>
            <option value="livree">Livree</option>
          </select>
        </div>
      )}
      <div className="flex justify-end gap-3 pt-2">
        <button type="submit" disabled={loading} className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 font-medium text-sm">
          {loading ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
}
