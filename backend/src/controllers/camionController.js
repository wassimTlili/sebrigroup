import * as camionService from '../services/camionService.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

export async function getCamions(req, res, next) {
  try {
    const { skip, take, page, limit } = getPagination(req.query);
    const { data, total } = await camionService.getCamions({ skip, take, statut: req.query.statut });
    res.json({ success: true, ...paginatedResponse(data, total, page, limit) });
  } catch (err) { next(err); }
}

export async function getCamion(req, res, next) {
  try {
    const camion = await camionService.getCamion(parseInt(req.params.id));
    res.json({ success: true, data: camion });
  } catch (err) { next(err); }
}

export async function createCamion(req, res, next) {
  try {
    const { immatriculation, capacite, chauffeur, statut } = req.body;
    if (!immatriculation || !capacite || !chauffeur) {
      return res.status(400).json({ success: false, message: 'Immatriculation, capacite et chauffeur requis' });
    }
    const camion = await camionService.createCamion({
      immatriculation, capacite: parseFloat(capacite), chauffeur, statut,
    });
    res.status(201).json({ success: true, data: camion });
  } catch (err) { next(err); }
}

export async function updateCamion(req, res, next) {
  try {
    const data = { ...req.body };
    if (data.capacite) data.capacite = parseFloat(data.capacite);
    const camion = await camionService.updateCamion(parseInt(req.params.id), data);
    res.json({ success: true, data: camion });
  } catch (err) { next(err); }
}

export async function deleteCamion(req, res, next) {
  try {
    await camionService.deleteCamion(parseInt(req.params.id));
    res.json({ success: true, message: 'Camion supprime' });
  } catch (err) { next(err); }
}
