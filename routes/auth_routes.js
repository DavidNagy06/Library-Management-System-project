import bcrypt from 'bcrypt';
import User from '../modules/user.js';

export function registerAuthRoutes(app) {
  app.get('/login', (req, res) => {
    return res.render('auth/login', { error: null });
  });

  app.post('/login', async (req, res) => {
    try {
      const { name, password } = req.body;

      if (!name || !password) {
        return res.status(400).render('auth/login', { error: 'Adj meg egy nevet es jelszot!' });
      }

      const user = await User.findByName(name);

      if (!user) {
        return res.status(401).render('auth/login', { error: 'Hibas nev' });
      }
      const ok = await bcrypt.compare(password, user.Jelszo);
      if (!ok) {
        return res.status(401).render('auth/login', { error: 'Hibas jelszo' });
      }

      // eslint-disable-next-line consistent-return
      req.session.regenerate((err) => {
        if (err) {
          console.error('Session regenerate error:', err);
          return res.status(500).render('auth/login', { error: 'Szerverhiba (session)' });
        }

        req.session.user = { FID: user.FID, Nev: user.Nev, Email: user.Email };

        req.session.save((err2) => {
          if (err2) {
            console.error('Session save error:', err2);
            return res.status(500).render('auth/login', { error: 'Szerverhiba (session mentes)' });
          }
          return res.redirect('/');
        });
      });
      return null;
    } catch (err) {
      console.error('Login hiba:', err);
      return res.status(500).render('auth/login', { error: 'Szerverhiba (login)' });
    }
  });

  app.post('/logout', (req, res) => {
    req.session.destroy(() => res.redirect('/'));
  });
}
