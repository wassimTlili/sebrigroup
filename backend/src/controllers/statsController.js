import * as statsService from '../services/statsService.js';

export async function getSalesOverTime(req, res, next) {
  try {
    const { startDate, endDate, groupBy } = req.query;
    const data = await statsService.getSalesOverTime({ startDate, endDate, groupBy });
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

export async function getSalesByClient(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const data = await statsService.getSalesByClient({ startDate, endDate });
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

export async function getTopClients(req, res, next) {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const { startDate, endDate } = req.query;
    const data = await statsService.getTopClients(limit, { startDate, endDate });
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

export async function getTruckPerformance(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const data = await statsService.getTruckPerformance({ startDate, endDate });
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

export async function getPaymentBreakdown(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const data = await statsService.getPaymentBreakdown({ startDate, endDate });
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

export async function getDeliveryStats(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const data = await statsService.getDeliveryStats({ startDate, endDate });
    res.json({ success: true, data });
  } catch (err) { next(err); }
}
