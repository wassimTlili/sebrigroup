import * as dashboardService from '../services/dashboardService.js';

export async function getKpis(req, res, next) {
  try {
    const kpis = await dashboardService.getKpis();
    res.json({ success: true, data: kpis });
  } catch (err) { next(err); }
}

export async function getRecentActivity(req, res, next) {
  try {
    const activity = await dashboardService.getRecentActivity();
    res.json({ success: true, data: activity });
  } catch (err) { next(err); }
}
