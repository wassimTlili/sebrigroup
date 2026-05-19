import { useState, useEffect } from 'react';
import { getClients } from '../../api/clients';

export default function FactureForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState(initial || {
    clientId: '', quantiteSable: '', prixUnitaire: '', dateFacture: new Date().toISOString().split('T')[0], statutPaiement: 'non_paye',
  });
  const [clients, setClients] = useState([]);

  useEffect(() => {
    getClients({ limit: 100 }).then((res) => setClients(res.data.data));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const total = (parseFloat(form.quantiteSable) || 0) * (parseFloat(form.prixUnitaire) || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Client *</label>
        <select name="clientId" value={form.clientId} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none">
          <option value="">Selectionner un client</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Quantite (tonnes) *</label>
          <input name="quantiteSable" type="number" step="0.1" value={form.quantiteSable} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Prix unitaire (TND) *</label>
          <input name="prixUnitaire" type="number" step="0.01" value={form.prixUnitaire} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
        </div>
      </div>
      <div className="bg-amber-50 rounded-lg p-3">
        <p className="text-sm font-medium text-amber-800">Total: {total.toLocaleString()} TND</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
        <input name="dateFacture" type="date" value={form.dateFacture} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Statut de paiement</label>
        <select name="statutPaiement" value={form.statutPaiement} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none">
          <option value="non_paye">Non paye</option>
          <option value="paye">Paye</option>
          <option value="partiel">Partiel</option>
        </select>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="submit" disabled={loading} className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 font-medium text-sm">
          {loading ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
}
