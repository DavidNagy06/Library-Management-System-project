import db from '../utils/dbconnection.js';

class Borrow {
  // asszinkron fuggveny amelyel uj Kolcsonzest kozunk letre
  async create(borrowData) {
    const query = `
                    INSERT INTO Kolcsonzes (FID, KID, KolcsonzesDatum, Allapot)
                    OUTPUT INSERTED.*
                    VALUES (@FID, @KID, GETDATE(), 'kolcsonozve')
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
            WHERE KolcsID = @KolcsID AND VisszahozasiDatum IS NULL
            RETURNING *
        `;

    const result = await db.query(query, [borrowId]);
    return result.recordset[0];
  }

  // asszinkron fuggveny amely segitsegevel lekerheztjuk azon felhasznalokat amelyek kikolcsonoztek konyveket
  async findActiveByBook(bookId) {
    const query = `
            SELECT k.*, f.Nev as FelhasznaloNev
            FROM Kolcsonzes k
            JOIN Felhasznalo f ON k.FID = f.FID 
            WHERE k.KID = @KID AND k.VisszahozasiDatum IS NULL
            ORDER BY k.KolcsonzesDatum DESC
        `;

    const result = await db.query(query, [bookId]);
    return result.recordset;
  }

  // asszinkron fuggveny amely segitsegevel lekerhetjuk hogy ha egy felhasznalo kikolcsonozte-e azt a konyvet
  async findActiveByUserAndBook(userId, bookId) {
    const query = `
            SELECT * FROM Kolcsonzes
            WHERE FID = @FID AND KID = @KID AND VisszahozasiDatum IS NULL
        `;

    const result = await db.query(query, [userId, bookId]);
    return result.recordset[0];
  }
}

export default new Borrow();
