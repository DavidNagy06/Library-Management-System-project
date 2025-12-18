import Book from '../modules/books.js';
import Borrow from '../modules/borrow.js';
import User from '../modules/user.js';

import { upload } from '../middleware/upload.js';

export default function registerRoutes(app) {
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

  app.get('/books/new', (req, res) => {
    console.log('Uj konyv urlap betoltese');
    res.render('books/new', {
      title: 'Uj konyv hozzaadasa',
      message: 'A keresett konyv nem talalhato',
    });
  });

  app.post('/books', upload.single('borito'), async (req, res) => {
    try {
      console.log('1');
      const bookData = {
        isbn: req.body.isbn,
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
      console.error('Hiba a konyv reszletek betoltesenel:', error.message);
      return res.render('error', {
        title: 'Hiba',
        message: 'Hiba tortent az adatok betoltese kozben',
      });
    }
  });

  app.get('/api/books/:id/details', async (req, res) => {
    try {
      const bookId = parseInt(req.params.id, 10);
      const book = await Book.findByID(bookId);

      if (!book) {
        return res.status(404).json({ error: 'Konyv nem talalhato' });
      }

      return res.json({
        osszefoglalo: book.Osszefoglalo,
        peldanyokSzama: book.PeldanyokSzama,
      });
    } catch (err) {
      return res.status(500).json({ error: `Szerverhiba: ${err.message}` });
    }
  });

  app.post('/borrow', async (req, res) => {
    try {
      const { bookId, userId } = req.body;
      console.log(`Kolcsonzes kezdese - BookID: ${bookId}, UserID: ${userId}`);
      if (!bookId || !userId) {
        console.log('Konyv es felhasznalo megadasa kotelezo');
        return res.redirect(`/books/${bookId}`);
      }

      const book = await Book.findByID(bookId);
      if (!book) {
        console.log(`Konyv nem talalhato ID: ${bookId}`);
        return res.redirect(`/books/${bookId}`);
      }

      if (book.peldanyokSzama <= 0) {
        console.log(`Nincs elerheto peldany : ${book.cim}`);
        return res.redirect(`/books/${bookId}`);
      }

      const existingBorrow = await Borrow.findActiveByUserAndBook(userId, bookId);
      if (existingBorrow) {
        console.log('Ez a felhasznalo mar kolcsonozte ezt a konyvet');
        return res.redirect(`/books/${bookId}`);
      }
      console.log('Kolcsonzes letrehozasa');
      await Borrow.create({ fid: userId, kid: bookId });
      await Book.updatePeldanyok(bookId, -1);

      console.log(`Kolcsonzes sikeres: ${book.cim}`);
      return res.redirect(`/books/${bookId}`);
    } catch (error) {
      console.error('Hiba a kolcsonzesnel:', error.message);
      console.error('Teljes hiba:', error);
      return res.render('error', {
        title: 'Kolcsonzesi hiba',
        message: `Hiba történt a kölcsönzés során: ${error.message}`,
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

  app.post('/api/borrows/:borrowId', async (req, res) => {
    try {
      const borrowId = parseInt(req.params.borrowId, 10);
      console.log(`Visszahozas BorrowID: ${borrowId}`);

      const returned = await Borrow.returnBook(borrowId);

      if (!returned) {
        console.log('A kolcsonzes nem talalhato vagy mar visszahoztak!');
        return res.status(404).json({ success: false, message: 'A kolcsonzes nem talalhato vagy mar visszahoztak' });
      }

      await Book.updatePeldanyok(returned.KID, 1);

      console.log(`Visszahozas sikeres, konyv ID: ${returned.KID}`);
      return res.json({
        success: true,
        message: 'Kolcsonzes sikeresen torolve',
        borrowId,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: `Hiba tortent a torles soran: ${error.message}`,
      });
    }
  });

  app.use((req, res) => {
    res.status(404).render('error', {
      title: '404 - Nem található',
      message: 'A keresett oldal nem találhato.',
    });
  });

  // 500 - Internal Server Error
  app.use((error, req, res) => {
    console.error('Szerverhiba:', error);

    // Multer error
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).render('error', {
        title: 'Feltoltesi hiba',
        message: 'A fajl tul nagy. Maximalis meret: 2MB.',
      });
    }

    // File type error
    if (error.message && error.message.includes('Csak kepek')) {
      return res.status(400).render('error', {
        title: 'Feltoltesi hiba',
        message: 'Csak JPEG, JPG, PNG fajlokat tolthetsz fel.',
      });
    }

    return res.status(500).render('error', {
      title: 'Szerverhiba',
      message: 'Valami hiba tortent a keres feldolgozasa kozben.',
    });
  });
}
