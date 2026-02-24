document.querySelectorAll('.isbn-link').forEach((link) => {
  link.addEventListener('click', async (e) => {
    console.log('books.js betoltodott');
    e.preventDefault();
    const bookId = link.dataset.bookId;
    const container = document.getElementById(`extra-${bookId}`);
    container.innerHTML = '';

    try {
      const res = await fetch(`/api/books/${bookId}/details`);
      if (!res.ok) throw new Error(`HTTP hiba!: ${res.status}`);
      const data = await res.json();

      const osszefoglaloP = document.createElement('p');
      osszefoglaloP.innerHTML = `<strong>Osszefoglalo:</strong> `;
      const osszefoglaloSpan = document.createElement('span');
      osszefoglaloSpan.textContent = data.osszefoglalo || 'Nincs adat';
      osszefoglaloP.appendChild(osszefoglaloSpan);

      const peldanyokP = document.createElement('p');
      peldanyokP.innerHTML = `<strong>Elerheto peldanyok:</strong> `;
      const peldanyokSpan = document.createElement('span');
      peldanyokSpan.textContent = data.peldanyokSzama;
      peldanyokP.appendChild(peldanyokSpan);

      container.appendChild(osszefoglaloP);
      container.appendChild(peldanyokP);
    } catch (err) {
      const hibaP = document.createElement('p');
      hibaP.textContent = `Hiba az adatok betoltesekor: ${err.message}`;
      container.appendChild(hibaP);
    }
  });
});
