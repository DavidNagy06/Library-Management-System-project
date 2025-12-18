import Borrow from '../modules/borrow.js';
import Book from '../modules/books.js';

export function registerBorrowRoutes(app) {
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
}
