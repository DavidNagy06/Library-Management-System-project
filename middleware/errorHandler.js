import multer from 'multer';

export const errorHandler = (err, req, res) => {
  console.error(err.stack);

  if (err instanceof multer.MulterError) {
    return res.status(400).render('error', {
      title: 'Hiba',
      message: `Feltoltesi hiba: ${err.message}`,
    });
  }

  return res.status(500).render('error', {
    title: 'Szerverhiba',
    message: 'Valami hiba tortent a keres feldolgozasa kozben.',
  });
};

export const notFoundHandler = (req, res) => {
  return res.status(404).render('error', {
    title: '404 - Nem talalhato',
    message: 'A keresett oldal nem talalhato.',
  });
};
