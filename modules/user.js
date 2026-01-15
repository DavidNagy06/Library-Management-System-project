import db from '../utils/dbconnection.js';

class User {
  // asszinkron fuggveny amellyel lekerhetjuk az osszes felhasznalot
  async findAll() {
    const query = `SELECT FID, Nev FROM Felhasznalo ORDER BY Nev`;
    const result = await db.query(query);
    return result.recordset;
  }

  // asszinkron fuggveny amely segitsegevel megkapjuk egy adott felhasznalo adatait
  async findByID(id) {
    const query = `SELECT * FROM Felhasznalo WHERE FID = @param0`;
    const result = await db.query(query, [id]);
    return result.recordset[0];
  }

  async findByEmail(email) {
    const query = `SELECT TOP 1 FID, Nev, Email, Jelszo FROM Felhasznalo WHERE Email = @param0`;
    const result = await db.query(query, [email]);
    return result.recordset[0] || null;
  }

  async findByName(name) {
    const query = `SELECT TOP 1 FID, Nev, Email, Jelszo FROM Felhasznalo WHERE Nev = @param0`;
    const result = await db.query(query, [name]);
    return result.recordset[0] || null;
  }
}

export default new User();
