import db from '../utils/dbconnection.js';

class Book {
  // uj konyv felvetele
  async create(bookData) {
    const query = `
            INSERT INTO Konyv (ISBN, Cim, Szerzo, KiadasiEv, Osszefoglalo, BoritoKep, PeldanyokSzama)
            OUTPUT INSERTED.*
            VALUES (@ISBN, @Cim, @Szerzo, @KiadasiEv, @Osszefoglalo, @BoritoKep, @PeldanyokSzama)
        `;

    const result = await db.query(query, [
      bookData.isbn,
      bookData.cim,
      bookData.szerzo,
      bookData.kiadasiEv,
      bookData.osszefoglalo,
      bookData.boritokep,
      bookData.peldanyokszama,
    ]);

    return result.recordset[0];
  }

  // asszinkron fuggveny amely lekerdezessel kivalasztja az osszes elemet
  async findAll() {
    const query = `
            SELECT k.*,
                (SELECT COUNT(*) FROM Kolcsonzes
                WHERE KID = k.KID AND VissahozasiDatum IS NULL) as KikolcsonzottPeldanyok
            FROM Konyv k
            ORDER BY k.Cim
        `;

    const result = await db.query(query);
    return result.recordset;
  }

  // asszinkron fuggveny amely id szerint kerdez le az adatbazisbol
  async findByID(id) {
    const query = `
            SELECT k.*,
                (SELECT COUNT(*) FROM Kolcsonzes
                WHERE KID = k.KID AND VissahozasiDatum IS NULL) as KikolcsonzottPeldanyok
            FROM Konyv k
            WHERE k.KID = @KID
        `;

    const result = await db.query(query, [id]);
    return result.recordset[0];
  }

  // asszinkron fuggveny amely isbn szerint kerdez le az adatbazisbol
  async findByISBN(isbn) {
    const query = `SELECT * FROM Konyv WHERE ISBN = @ISBN`;
    const result = await db.query(query, [isbn]);
    return result.recordset[0];
  }

  // asszinkron fuggveny ameny egy bizonyos kriterium szerint kerdez le az adatbazisbol
  async search(criteria) {
    let query = `
            SELECT k.*,
                (SELECT COUNT(*) FROM Kolcsonzes
                WHERE KID = k.KID AND VissahozasiDatum IS NULL) as KikolcsonzottPeldanyok
            FROM Konyv k
        `;

    const params = [];

    if (criteria.cim) {
      query += `AND k.Cim LIKE '%' + @cim + '%'`;
      params.push(criteria.cim);
    }

    if (criteria.szerzo) {
      query += `AND k.Szerzo LIKE '%' + @szerzo + '%'`;
      params.push(criteria.szerzo);
    }

    if (criteria.minEv) {
      query += `AND k.KiadasiEv >= @minEv`;
      params.push(criteria.minEv);
    }

    if (criteria.maxEv) {
      query += `AND k.KiadasiEv <= @maxEv`;
      params.push(criteria.maxEv);
    }

    if (criteria.inStock) {
      query += `AND k.PeldanyokSzama > 0`;
    }

    query += `ORDER BY k.Cim`;

    const result = await db.query(query, params);
    return result.recordset;
  }

  // asszinkron fuggveny amely updatolja a Konyv tablat
  async updatePeldanyok(id, change) {
    const query = `
            UPDATE Konyv
            SET PeldanyokSzama = PeldanyokSzama + @change
            WHERE KID = @KID AND PeldanyokSzama + @change >= 0
            RETURNING *
        `;

    const result = await db.query(query, [id, change]);
    return result.recordset[0];
  }
}

export default new Book();
