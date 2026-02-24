const bookForm = document.querySelector('.admin form');
const bookMsg = document.getElementById('message');

bookForm.addEventListener('submit', async (e) => {
  e.preventDefault(); // oldaltöltés megakadályozása

  const formData = new FormData(bookForm);

  try {
    const response = await fetch('/books', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();

    if (response.ok) {
      bookMsg.textContent = `Siker! ISBN: ${result.book.isbn}`;
      bookMsg.style.color = 'green';
      bookForm.reset();
    } else {
      bookMsg.textContent = `Hiba!: ${result.error}`;
      bookMsg.style.color = 'red';
    }
  } catch (err) {
    console.error(err);
    bookMsg.textContent = 'Hálózati hiba';
    bookMsg.style.color = 'red';
  }
});

// Kölcsönzés / visszaadás
const borrowForm = document.querySelector('.kolcsonzes form');
const borrowMsg = document.getElementById('message2');

borrowForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = new URLSearchParams(new FormData(borrowForm));

  try {
    const response = await fetch('/borrow', {
      method: 'POST',
      body: data,
    });

    const result = await response.json();

    if (response.ok) {
      borrowMsg.textContent = result.message;
      borrowMsg.style.color = 'green';
      borrowForm.reset();
    } else {
      borrowMsg.textContent = `Hiba: ${result.error}`;
      borrowMsg.style.color = 'red';
    }
  } catch (err) {
    console.error(err);
    borrowMsg.textContent = 'Hálózati hiba';
    borrowMsg.style.color = 'red';
  }
});

// Keresés
const searchForm = document.querySelector('.kereses form');
const searchResults = document.getElementById('message3');

searchForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const params = new URLSearchParams(new FormData(searchForm));

  try {
    const response = await fetch(`/search?${params.toString()}`);
    const results = await response.json();

    searchResults.textContent = JSON.stringify(results, null, 2);
  } catch (err) {
    console.error(err);
    searchResults.textContent = 'Hiba a keresés során!';
  }
});
