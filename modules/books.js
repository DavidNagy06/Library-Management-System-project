import db from '../utils/dbconnection.js';

class Book {
  // uj konyv felvetele
  async create(bookData) {
    console.log('Konyv letrehozas, adatok:', bookData);

    // Két query egyben: INSERT + SCOPE_IDENTITY
    const query = `
      INSERT INTO Konyv (ISBN, TulajID, Cim, Szerzo, KiadasiEv, Osszefoglalo, BoritoKep, PeldanyokSzama)
      VALUES (@param0, @param1, @param2, @param3, @param4, @param5, @param6, @param7);
      SELECT SCOPE_IDENTITY() as KID;
    `;

    try {
      const result = await db.query(query, [
        bookData.isbn,
        bookData.tulajFid,
        bookData.cim,
        bookData.szerzo,
        bookData.kiadasiEv,
        bookData.osszefoglalo || '',
        bookData.boritoKep,
        bookData.peldanyokSzama,
      ]);

      console.log('Create eredménye:', result);

      if (result.recordset && result.recordset.length > 0) {
        // SCOPE_IDENTITY miatt van egy második recordset
        return { KID: result.recordset[1] ? result.recordset[1][0]?.KID : null };
      }

      return { KID: null };
    } catch (error) {
      console.error('Hiba a create metódusban:', error);
      throw error;
    }
  }

  // asszinkron fuggveny amely lekerdezessel kivalasztja az osszes elemet
  async findAll() {
    const query = `
            SELECT k.*,
                (SELECT COUNT(*) FROM Kolcsonzes
                WHERE KID = k.KID AND VisszahozasiDatum IS NULL) as KikolcsonzottPeldanyok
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
                WHERE KID = k.KID AND VisszahozasiDatum IS NULL) as KikolcsonzottPeldanyok
            FROM Konyv k
            WHERE k.KID = @param0
        `;

    const result = await db.query(query, [id]);
    return result.recordset[0];
  }

  // asszinkron fuggveny amely isbn szerint kerdez le az adatbazisbol
  async findByISBN(isbn) {
    console.log('findByISBN hivva, ISBN:', isbn);
    const query1 = `SELECT * FROM Konyv WHERE ISBN = @param0`;
    const result = await db.query(query1, [isbn]);

    return result.recordset[0] || null;
  }

  // asszinkron fuggveny ameny egy bizonyos kriterium szerint kerdez le az adatbazisbol
  async search(criteria) {
    let query = `
            SELECT k.*,
                (SELECT COUNT(*) FROM Kolcsonzes
                WHERE KID = k.KID AND VisszahozasiDatum IS NULL) as KikolcsonzottPeldanyok
            FROM Konyv k
            WHERE 1=1
        `;

    const params = [];

    if (criteria.cim) {
      query += `AND k.Cim LIKE '%' + @param${params.length} + '%'`;
      params.push(criteria.cim);
    }

    if (criteria.szerzo) {
      query += `AND k.Szerzo LIKE '%' + @param${params.length} + '%'`;
      params.push(criteria.szerzo);
    }

    if (criteria.minEv) {
      query += `AND k.KiadasiEv >= @param${params.length}`;
      params.push(criteria.minEv);
    }

    if (criteria.maxEv) {
      query += `AND k.KiadasiEv <= @param${params.length}`;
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
            SET PeldanyokSzama = PeldanyokSzama + @param1
            OUTPUT INSERTED.*
            WHERE KID = @param0 AND PeldanyokSzama + @param1 >= 0
        `;

    const result = await db.query(query, [id, change]);
    return result.recordset[0];
  }

  async deleteById(id) {
    const query = `DELETE FROM Konyv WHERE KID = @param0`;
    const result = await db.query(query, [id]);
    return result.rowsAffected?.[0] > 0;
  }
}

export default new Book();
