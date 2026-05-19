import * as authService from '../services/authService.js';

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email et mot de passe requis' });
    const result = await authService.login(email, password);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
}

export async function register(req, res, next) {
  try {
    const { nom, email, password, role, clientId } = req.body;
    if (!nom || !email || !password) return res.status(400).json({ success: false, message: 'Nom, email et mot de passe requis' });
    const user = await authService.register({ nom, email, password, role, clientId });
    res.status(201).json({ success: true, data: user });
  } catch (err) { next(err); }
}

export async function getMe(req, res, next) {
  try {
    const user = await authService.getMe(req.user.id);
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
}

export async function getUsers(req, res, next) {
  try {
    const users = await authService.getAllUsers();
    res.json({ success: true, data: users });
  } catch (err) { next(err); }
}

export async function deleteUser(req, res, next) {
  try {
    await authService.deleteUser(parseInt(req.params.id));
    res.json({ success: true, message: 'Utilisateur supprime' });
  } catch (err) { next(err); }
}
