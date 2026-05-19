export default function errorHandler(err, req, res, next) {
  console.error(err.stack || err);

  if (err.code === 'P2002') {
    return res.status(409).json({ success: false, message: 'Cette valeur existe deja' });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ success: false, message: 'Enregistrement introuvable' });
  }

  const status = err.status || 500;
  const message = err.message || 'Erreur interne du serveur';
  res.status(status).json({ success: false, message });
}
