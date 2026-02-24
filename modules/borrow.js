import db from '../utils/dbconnection.js';

class Borrow {
  // asszinkron fuggveny amellyel uj Kolcsonzest kozunk letre
  async create(borrowData) {
    const query = `
                    INSERT INTO Kolcsonzes (FID, KID, KolcsonzesDatum, Allapot)
                    OUTPUT INSERTED.*
                    VALUES (@param0, @param1, GETDATE(), 'kolcsonozve')
                `;

    const result = await db.query(query, [borrowData.fid, borrowData.kid]);

    return result.recordset[0];
  }

  // asszinkron fuggveny amely segitsegevel egy konyvet visszaszolgaltatunk
  async returnBook(borrowId) {
    const query = `
            UPDATE Kolcsonzes
            SET VisszahozasiDatum = GETDATE(),
                Allapot = 'visszahozva'
            OUTPUT INSERTED.*
            WHERE KolcsID = @param0 AND VisszahozasiDatum IS NULL
        `;

    const result = await db.query(query, [borrowId]);
    return result.recordset[0];
  }

  async returnBookByUser(borrowId, userId) {
    const query = `
            UPDATE Kolcsonzes
            SET VisszahozasiDatum = GETDATE(),
                Allapot = 'visszahozva'
            OUTPUT INSERTED.*
            WHERE KolcsID = @param0
              AND FID = @param1
              AND VisszahozasiDatum IS NULL
        `;
    const result = await db.query(query, [borrowId, userId]);
    return result.recordset[0];
  }

  // asszinkron fuggveny amely segitsegevel lekerheztjuk azon felhasznalokat amelyek kikolcsonoztek konyveket
  async findActiveByBook(bookId) {
    const query = `
            SELECT k.*, f.Nev as FelhasznaloNev
            FROM Kolcsonzes k
            JOIN Felhasznalo f ON k.FID = f.FID 
            WHERE k.KID = @param0 AND k.VisszahozasiDatum IS NULL
            ORDER BY k.KolcsonzesDatum DESC
        `;

    const result = await db.query(query, [bookId]);
    return result.recordset;
  }

  // asszinkron fuggveny amely segitsegevel lekerhetjuk hogy ha egy felhasznalo kikolcsonozte-e azt a konyvet
  async findActiveByUserAndBook(userId, bookId) {
    const query = `
            SELECT * FROM Kolcsonzes
            WHERE FID = @param0 AND KID = @param1 AND VisszahozasiDatum IS NULL
        `;

    const result = await db.query(query, [userId, bookId]);
    return result.recordset[0] || null;
  }

  async findActiveByUser(userId) {
    const query = `
      SELECT k.KolcsID, k.KolcsonzesDatum,
            b.KID, b.Cim, b.Szerzo, b.ISBN
      FROM Kolcsonzes k
      JOIN Konyv b ON b.KID = k.KID
      WHERE k.FID = @param0
        AND k.VisszahozasiDatum IS NULL
      ORDER BY k.KolcsonzesDatum DESC
    `;
    const result = await db.query(query, [userId]);
    return result.recordset;
  }
}

export default new Borrow();
