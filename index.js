import express from 'express';
import multer from 'multer';
import { existsSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(dirname, 'public')));

const books = [];

const uploadDir = path.join(dirname, 'uploads');
if (!existsSync(uploadDir)) mkdirSync(uploadDir);

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
});

app.use('/uploads', express.static(uploadDir));

// Route-ok
app.post('/books', upload.single('borito'), (req, res) => {
  const { isbn, cim, szerzo, kiadEv, osszefoglalo, peldany } = req.body;

  if (books.find((b) => b.isbn === isbn)) {
    return res.status(400).json({
      error: 'Mar letezik konyv ezzel az ISBN-nel',
    });
  }

  const newBook = {
    isbn,
    cim,
    szerzo,
    kiadEv: Number(kiadEv),
    osszefoglalo,
    borito: req.file ? req.file.filename : null,
    peldany: Number(peldany) || 1,
  };

  books.push(newBook);
  return res.json({ message: 'Konyv rogzitve', book: newBook });
});

app.post('/borrow', (req, res) => {
  const { isbn, action } = req.body;
  const book = books.find((b) => b.isbn === isbn);

  if (!book) {
    return res.status(400).json({
      error: 'Nem letezik ilyen konyv az adott ISBN-nel',
    });
  }

  if (action === 'borrow') {
    if (book.peldany < 1) {
      return res.status(400).json({
        error: 'Nincs tobb peldany!',
      });
    }
    book.peldany--;
    return res.json({ message: 'Sikeres kolcsonzes', book });
  }

  if (action === 'return') {
    book.peldany++;
    return res.json({ message: 'Sikeres visszaadas', book });
  }

  return res.status(400).json({ error: 'Ervenytelen akcio' });
});

app.get('/search', (req, res) => {
  const { cim, szerzo, minimev, maxev, inStock } = req.query;
  let result = books;

  if (cim) {
    result = result.filter((b) => b.cim.toLowerCase().includes(cim.toLowerCase()));
  }

  if (szerzo) {
    result = result.filter((b) => b.szerzo.toLowerCase().includes(szerzo.toLowerCase()));
  }

  if (minimev) {
    result = result.filter((b) => b.kiadEv >= Number(minimev));
  }

  if (maxev) {
    result = result.filter((b) => b.kiadEv <= Number(maxev));
  }

  if (inStock) {
    result = result.filter((b) => b.peldany > 0);
  }

  return res.json(result);
});

// Alap route
app.get('/', (req, res) => {
  return res.sendFile(path.join(dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`A szerver fut: http://localhost:${PORT}`);
});
