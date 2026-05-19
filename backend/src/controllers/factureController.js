import * as factureService from '../services/factureService.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

export async function getFactures(req, res, next) {
  try {
    const { skip, take, page, limit } = getPagination(req.query);
    const { statut, startDate, endDate } = req.query;
    let { clientId } = req.query;

    // Clients only see their own factures
    if (req.user.role === 'client') {
      if (!req.client) return res.json({ success: true, ...paginatedResponse([], 0, page, limit) });
      clientId = req.client.id;
    } else if (clientId) {
      clientId = parseInt(clientId);
    }

    const { data, total } = await factureService.getFactures({
      skip, take, clientId, statut, startDate, endDate,
    });
    res.json({ success: true, ...paginatedResponse(data, total, page, limit) });
  } catch (err) { next(err); }
}

export async function getFacture(req, res, next) {
  try {
    const facture = await factureService.getFacture(parseInt(req.params.id));
    if (req.user.role === 'client' && facture.clientId !== req.client?.id) {
      return res.status(403).json({ success: false, message: 'Acces interdit' });
    }
    res.json({ success: true, data: facture });
  } catch (err) { next(err); }
}

export async function createFacture(req, res, next) {
  try {
    const { clientId, quantiteSable, prixUnitaire, dateFacture, statutPaiement } = req.body;
    if (!clientId || !quantiteSable || !prixUnitaire) {
      return res.status(400).json({ success: false, message: 'Client, quantite et prix unitaire requis' });
    }
    const facture = await factureService.createFacture({
      clientId: parseInt(clientId), quantiteSable: parseFloat(quantiteSable),
      prixUnitaire: parseFloat(prixUnitaire), dateFacture, statutPaiement,
    }, req.user);
    res.status(201).json({ success: true, data: facture });
  } catch (err) { next(err); }
}

export async function updateFacture(req, res, next) {
  try {
    const data = { ...req.body };
    if (data.clientId) data.clientId = parseInt(data.clientId);
    if (data.quantiteSable) data.quantiteSable = parseFloat(data.quantiteSable);
    if (data.prixUnitaire) data.prixUnitaire = parseFloat(data.prixUnitaire);
    const facture = await factureService.updateFacture(parseInt(req.params.id), data, req.user);
    res.json({ success: true, data: facture });
  } catch (err) { next(err); }
}

export async function deleteFacture(req, res, next) {
  try {
    await factureService.deleteFacture(parseInt(req.params.id), req.user);
    res.json({ success: true, message: 'Facture supprimee' });
  } catch (err) { next(err); }
}
