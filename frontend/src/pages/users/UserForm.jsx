import { useState, useEffect } from 'react';
import { getAvailableClients } from '../../api/auth';

export default function UserForm({ onSubmit, loading }) {
  const [form, setForm] = useState({ nom: '', email: '', password: '', role: 'employe', clientId: '' });
  const [availableClients, setAvailableClients] = useState([]);
  const [loadingClients, setLoadingClients] = useState(false);

  useEffect(() => {
    if (form.role === 'client' && availableClients.length === 0) {
      setLoadingClients(true);
      getAvailableClients()
        .then((res) => setAvailableClients(res.data.data || []))
        .catch(() => setAvailableClients([]))
        .finally(() => setLoadingClients(false));
    }
  }, [form.role, availableClients.length]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => {
      const next = { ...f, [name]: value };
      if (name === 'role' && value !== 'client') next.clientId = '';
      if (name === 'clientId' && value && availableClients.length) {
        const c = availableClients.find((x) => String(x.id) === String(value));
        if (c && !f.nom) next.nom = c.nom;
        if (c?.email && !f.email) next.email = c.email;
      }
      return next;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...form };
    if (payload.role === 'client') payload.clientId = payload.clientId ? parseInt(payload.clientId) : null;
    else delete payload.clientId;
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
        <select name="role" value={form.role} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none">
          <option value="employe">Employe</option>
          <option value="admin">Administrateur</option>
          <option value="logistique">Logistique</option>
          <option value="client">Client</option>
        </select>
      </div>

      {form.role === 'client' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Client a associer *</label>
          <select
            name="clientId"
            value={form.clientId}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
          >
            <option value="">{loadingClients ? 'Chargement...' : 'Selectionner un client'}</option>
            {availableClients.map((c) => (
              <option key={c.id} value={c.id}>{c.nom}{c.email ? ` (${c.email})` : ''}</option>
            ))}
          </select>
          {!loadingClients && availableClients.length === 0 && (
            <p className="text-xs text-gray-500 mt-1">Aucun client disponible. Creez d&apos;abord un client.</p>
          )}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
        <input name="nom" value={form.nom} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
        <input name="email" type="email" value={form.email} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe *</label>
        <input name="password" type="password" value={form.password} onChange={handleChange} required minLength={6} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none" />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="submit" disabled={loading} className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 font-medium text-sm">
          {loading ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
}
