export function requireLogin(req, res, next) {
  if (req.session?.user) return next();

  const isApi = req.originalUrl.startsWith('/api/');
  if (isApi) {
    return res.status(401).json({ success: false, message: 'Bejelentkezes szukseges' });
  }

  return res.redirect('/login');
}

export function requireOwner(req, res, next) {
  const userId = req.session?.user?.FID;
  if (!userId) return res.status(401).json({ success: false, message: 'Nincs bejelentkezve!' });

  if (String(req.resourceOwnerId) !== String(userId)) {
    return res.status(403).json({ success: false, message: 'Nincs jogosultsagod ehhez' });
  }

  return next();
}
