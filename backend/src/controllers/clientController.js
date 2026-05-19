import * as clientService from '../services/clientService.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

export async function getClients(req, res, next) {
  try {
    const { skip, take, page, limit } = getPagination(req.query);
    const { data, total } = await clientService.getClients({ skip, take, search: req.query.search });
    res.json({ success: true, ...paginatedResponse(data, total, page, limit) });
  } catch (err) { next(err); }
}

export async function getClient(req, res, next) {
  try {
    if (req.user.role === 'client') {
      if (!req.client || req.client.id !== parseInt(req.params.id)) {
        return res.status(403).json({ success: false, message: 'Acces interdit' });
      }
    }
    const client = await clientService.getClient(parseInt(req.params.id));
    res.json({ success: true, data: client });
  } catch (err) { next(err); }
}

export async function getClientsAvailableForAccount(req, res, next) {
  try {
    const data = await clientService.getClientsWithoutAccount();
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

export async function createClient(req, res, next) {
  try {
    const { nom, telephone, adresse, email } = req.body;
    if (!nom || !telephone || !adresse) return res.status(400).json({ success: false, message: 'Nom, telephone et adresse requis' });
    const client = await clientService.createClient({ nom, telephone, adresse, email });
    res.status(201).json({ success: true, data: client });
  } catch (err) { next(err); }
}

export async function updateClient(req, res, next) {
  try {
    const client = await clientService.updateClient(parseInt(req.params.id), req.body);
    res.json({ success: true, data: client });
  } catch (err) { next(err); }
}

export async function deleteClient(req, res, next) {
  try {
    await clientService.deleteClient(parseInt(req.params.id));
    res.json({ success: true, message: 'Client supprime' });
  } catch (err) { next(err); }
}
