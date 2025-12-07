// import sql from 'mssql';

const config = {
  user: 'webprog1',
  password: 'asd1234',
  server: 'localhost',
  database: 'OnlineKonyvtar',
  options: {
    encrypt: true,
    trustServerCertificate: true,
  },
};

// const poolPromise = new sql.ConnectionPool(config)
//   .connect()
//   .then((pool) => {
//     console.log(' Sikeres csatlakozás az SQL Szerverhez!');
//     return pool;
//   })
//   .catch((err) => {
//     console.log(' Adatbázis hiba: ', err);
//     process.exit(1);
//   });

export default config;
