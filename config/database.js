import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  user: process.env.DB_USER || 'webprog1',
  password: process.env.DB_PASSWORD || 'asd1234',
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'OnlineKonyvtar',
  port: parseInt(process.env.DB_PORT, 10) || 1433,
  options: {
    trustServerCertificate: true,
    encrypt: false,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

export default dbConfig;
