import Borrow from '../modules/borrow.js';
import Book from '../modules/books.js';

import { requireLogin } from '../middleware/auth.js';

export function registerBorrowRoutes(app) {
  app.post('/borrow', requireLogin, async (req, res) => {
    try {
      const { bookId } = req.body;
      const userId = req.session.user.FID;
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
        console.log('Ez a felhasznalo mar kolcsonozte ezt a konyvet!');
        return res.redirect(`/books/${bookId}`);
      }
      console.log('Kolcsonzes letrehozasa');
      await Borrow.create({ fid: userId, kid: bookId });
      await Book.updatePeldanyok(bookId, -1);

      console.log(`Kolcsonzes sikeres: ${book.cim}`);
      return res.redirect(`/books/${bookId}`);
    } catch (error) {
      console.error('Hiba a kolcsonzesnel:', error.message);
      return res.render('error', {
        title: 'Kolcsonzesi hiba',
        message: `Hiba történt a kölcsönzés során: ${error.message}`,
      });
    }
  });

  app.delete('/api/borrows/:borrowId', requireLogin, async (req, res) => {
    const borrowId = parseInt(req.params.borrowId, 10);
    const userId = req.session.user.FID;

    const returned = await Borrow.returnBookByUser(borrowId, userId);

    if (!returned) {
      return res.status(403).json({ success: false, message: 'Nincs jogosultsagod vagy mar vissza lett hozva' });
    }

    await Book.updatePeldanyok(returned.KID, 1);

    return res.json({ success: true, message: 'Sikeres visszahozas', borrowId });
  });
}
