import sql from 'mssql';
import dbConfig from '../config/database.js';

class Database {
  constructor() {
    this.pool = null;
  }

  async connect() {
    if (this.pool) {
      return this.pool;
    }

    try {
      this.pool = await sql.connect(dbConfig);
      console.log('Sikeres csatlakozas az adatbazishoz');
      return this.pool;
    } catch (err) {
      console.log('Sikertelen csatlakozas:', err);
      throw err;
    }
  }

  async close() {
    if (this.pool) {
      await this.pool.close();
      this.pool = null;
    }
  }

  async query(query, params = []) {
    const pool = await this.connect();
    const request = pool.request();

    params.forEach((param, index) => {
      request.input(`param${index}`, param);
    });

    return request.query(query);
  }

  async execute(procedureName, params = {}) {
    const pool = await this.connect();
    const request = pool.request();

    Object.keys(params).forEach((key) => {
      request.input(key, params[key]);
    });

    return request.execute(procedureName);
  }
}

export default new Database();
