import * as livraisonService from '../services/livraisonService.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

export async function getLivraisons(req, res, next) {
  try {
    const { skip, take, page, limit } = getPagination(req.query);
    const { statut, camionId, factureId } = req.query;
    let clientId;

    if (req.user.role === 'client') {
      if (!req.client) return res.json({ success: true, ...paginatedResponse([], 0, page, limit) });
      clientId = req.client.id;
    }

    const { data, total } = await livraisonService.getLivraisons({
      skip, take,
      statut,
      camionId: camionId ? parseInt(camionId) : undefined,
      factureId: factureId ? parseInt(factureId) : undefined,
      clientId,
    });
    res.json({ success: true, ...paginatedResponse(data, total, page, limit) });
  } catch (err) { next(err); }
}

export async function getLivraison(req, res, next) {
  try {
    const livraison = await livraisonService.getLivraison(parseInt(req.params.id));
    if (req.user.role === 'client' && livraison.facture.clientId !== req.client?.id) {
      return res.status(403).json({ success: false, message: 'Acces interdit' });
    }
    res.json({ success: true, data: livraison });
  } catch (err) { next(err); }
}

export async function createLivraison(req, res, next) {
  try {
    const { factureId, camionId, dateLivraison, adresseLivraison, quantiteLivree } = req.body;
    if (!factureId || !camionId || !adresseLivraison || !quantiteLivree) {
      return res.status(400).json({ success: false, message: 'Facture, camion, adresse et quantite requis' });
    }
    const livraison = await livraisonService.createLivraison({
      factureId: parseInt(factureId), camionId: parseInt(camionId),
      dateLivraison, adresseLivraison, quantiteLivree: parseFloat(quantiteLivree),
    }, req.user);
    res.status(201).json({ success: true, data: livraison });
  } catch (err) { next(err); }
}

export async function updateLivraison(req, res, next) {
  try {
    const data = { ...req.body };
    if (data.factureId) data.factureId = parseInt(data.factureId);
    if (data.camionId) data.camionId = parseInt(data.camionId);
    if (data.quantiteLivree) data.quantiteLivree = parseFloat(data.quantiteLivree);
    const livraison = await livraisonService.updateLivraison(parseInt(req.params.id), data, req.user);
    res.json({ success: true, data: livraison });
  } catch (err) { next(err); }
}

export async function deleteLivraison(req, res, next) {
  try {
    await livraisonService.deleteLivraison(parseInt(req.params.id), req.user);
    res.json({ success: true, message: 'Livraison supprimee' });
  } catch (err) { next(err); }
}
