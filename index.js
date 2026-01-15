import express from 'express';
import { existsSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import session from 'express-session';

import registerRoutes from './routes/routes.js';

dotenv.config();

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const app = express();
const PORT = 3000;

app.use(
  session({
    secret: 'titkos_jelszo',
    resave: false,
    saveUninitialized: false,
  }),
);

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

app.set('view engine', 'ejs');
app.set('views', path.join(dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(dirname, 'public')));

const uploadDir = path.join(dirname, 'uploads');
if (!existsSync(uploadDir)) mkdirSync(uploadDir);
app.use('/uploads', express.static(uploadDir));

app.use((req, res, next) => {
  res.locals.formatDate = (date) => {
    if (!date) return '';
    try {
      return new Date(date).toLocaleDateString('hu-HU');
    } catch {
      return date;
    }
  };

  res.locals.truncate = (text, length = 100) => {
    if (!text) return '';
    if (text.length <= length) return text;
    return `${text.substring(0, length)}...`;
  };

  next();
});

registerRoutes(app);

app.listen(PORT, () => {
  console.log(`Szerver elindult a ${PORT} porton`);
  console.log(`A szerver fut: http://localhost:${PORT}`);
});
