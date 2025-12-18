export function registerErrorRoutes(app) {
  app.use((req, res) => {
    res.status(404).render('error', {
      title: '404 - Nem található',
      message: 'A keresett oldal nem találhato.',
    });
  });

  // 500 - Internal Server Error
  app.use((error, req, res) => {
    console.error('Szerverhiba:', error);

    // Multer error
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).render('error', {
        title: 'Feltoltesi hiba',
        message: 'A fajl tul nagy. Maximalis meret: 2MB.',
      });
    }

    // File type error
    if (error.message && error.message.includes('Csak kepek')) {
      return res.status(400).render('error', {
        title: 'Feltoltesi hiba',
        message: 'Csak JPEG, JPG, PNG fajlokat tolthetsz fel.',
      });
    }

    return res.status(500).render('error', {
      title: 'Szerverhiba',
      message: 'Valami hiba tortent a keres feldolgozasa kozben.',
    });
  });
}
