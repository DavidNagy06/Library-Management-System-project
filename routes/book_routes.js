import Book from '../modules/books.js';
import Borrow from '../modules/borrow.js';
import User from '../modules/user.js';

import { upload } from '../middleware/upload.js';
import { requireLogin, requireOwner } from '../middleware/auth.js';

function registerHomeRoutes(app) {
  app.get('/', async (req, res) => {
    try {
      const books = await Book.findAll();
      console.log(`${books.length} konyv betoltve`);
      res.render('index', {
        title: 'Konyvek',
        books,
        searchQuery: {},
      });
    } catch (error) {
      console.error('Hiba a fooldal betoltesekor: ', error.message);
      res.render('error', {
        title: 'Hiba',
        message: 'Hiba törtent a fooldal betoltesekor.',
      });
    }
  });

  app.get('/search', async (req, res) => {
    try {
      console.log('Kereses: ', req.query);

      const searchCriteria = {
        cim: req.query.cim || '',
        szerzo: req.query.szerzo || '',
        minEv: req.query.minimev ? parseInt(req.query.minimev, 10) : null,
        maxEv: req.query.maxev ? parseInt(req.query.maxev, 10) : null,
        inStock: req.query.inStock === '1',
      };

      const books = await Book.search(searchCriteria);
      console.log(`Kereses eredmenye: ${books.length} talalat`);

      res.render('index', {
        title: 'Kereses eredmenye',
        books,
        searchQuery: searchCriteria,
      });
    } catch (error) {
      console.error('Hiba a keresesnel: ', error.message);
      res.render('error', {
        title: 'Hiba',
        message: 'Hiba tortent a kereses soran.',
      });
    }
  });
}

function registerNewBookRoutes(app) {
  app.get('/books/new', requireLogin, (req, res) => {
    console.log('Uj konyv urlap betoltese');
    res.render('books/new', {
      title: 'Uj konyv hozzaadasa',
      message: 'A keresett konyv nem talalhato',
    });
  });

  app.post('/books', requireLogin, upload.single('borito'), async (req, res) => {
    try {
      console.log('1');
      const bookData = {
        isbn: req.body.isbn,
        tulajFid: req.session.user.FID,
        cim: req.body.cim,
        szerzo: req.body.szerzo,
        kiadasiEv: parseInt(req.body.kiadasiEv, 10),
        osszefoglalo: req.body.osszefoglalo,
        boritoKep: req.file ? req.file.filename : null,
        peldanyokSzama: parseInt(req.body.peldany, 10) || 1,
      };
      console.log('2');
      console.log('ISBN ellenorzese: ', bookData.isbn);
      const existingBook = await Book.findByISBN(bookData.isbn);
      console.log('3 - ISBN ellenőrzés eredménye:', existingBook ? 'Letezik' : 'Nem letezik');
      if (existingBook) {
        console.log('Mar letezik ez a konyv ezzel az ISBN-nel');
        return res.render('books/new', {
          title: 'Uj konyv - Hiba',
          message: 'Mar letezik konyv ezzel az ISBN-nel!',
          book: bookData,
        });
      }
      console.log('4 - Könyv létrehozása...');
      const newBook = await Book.create(bookData);
      console.log('Konyv sikeresen hozzaadva: ', newBook);
      return res.redirect('/');
    } catch (error) {
      console.error('Hiba a konyv hozzaadasanal: ', error.message);
      return res.render('books/new', {
        title: 'Uj konyv - Hiba',
        book: req.body,
      });
    }
  });
}

function registerDetailRoutes(app) {
  app.get('/books/:id', async (req, res) => {
    try {
      const bookId = parseInt(req.params.id, 10);
      console.log(`Konyv reszletek betoltese ID: ${bookId}`);
      const book = await Book.findByID(bookId);

      if (!book) {
        console.log('Konyv nem talalhato ID: ', bookId);
        return res.render('error', {
          title: 'Nem talalhato',
          message: 'A keresett konyv nem talalhato',
        });
      }

      console.log(`Konyv betoltve: ${book.cim}`);
      const borrows = await Borrow.findActiveByBook(bookId);
      const users = await User.findAll();

      console.log(`${borrows.length} aktiv kolcsonzes, ${users.length} felhasznalo`);

      return res.render('books/details', {
        title: book.Cim,
        book,
        borrows,
        users,
      });
    } catch (error) {
      console.error('Hiba a konyv reszletek betoltesenel!:', error.message);
      return res.render('error', {
        title: 'Hiba',
        message: 'Hiba tortent az adatok betoltese kozben',
      });
    }
  });

  app.get('/api/books/:id/details', async (req, res) => {
    try {
      const book = await Book.findByID(req.params.id);
      if (!book) return res.status(404).json({ error: 'Konyv nem talalhato' });

      return res.json({
        osszefoglalo: book.Osszefoglalo,
        peldanyokSzama: book.PeldanyokSzama,
      });
    } catch (err) {
      return res.status(500).json({ error: `Szerverhiba ${err.message}` });
    }
  });

  app.delete(
    '/api/books/:id',
    requireLogin,
    async (req, res, next) => {
      try {
        const book = await Book.findByID(req.params.id);
        if (!book) return res.status(404).json({ success: false, message: 'Nincs ilyen könyv' });

        res.resourceOwnerId = book.TulajID;
        return next();
      } catch {
        return res.status(500).json({ success: false, message: 'Szerverhiba (book lookup)' });
      }
    },
    requireOwner,
    async (req, res) => {
      try {
        const ok = await Book.deleteById(req.params.id);
        return res.json({ success: ok });
      } catch {
        return res.status(500).json({ success: false, message: 'Szerverhiba (delete)' });
      }
    },
  );

  app.get('/my/borrows', requireLogin, async (req, res) => {
    const userId = req.session.user.FID;
    const borrows = await Borrow.findActiveByUser(userId);

    return res.render('borrows/my', {
      title: 'Saját aktív kölcsönzéseim',
      borrows,
    });
  });
}
export function registerBookRoutes(app) {
  registerHomeRoutes(app);
  registerNewBookRoutes(app);
  registerDetailRoutes(app);
}
