document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('delete-book');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const bookId = btn.dataset.bookId;

    if (!confirm('Biztosan torlod ezt a konyvet?')) return;

    try {
      const res = await fetch(`/api/books/${bookId}`, { method: 'DELETE' });
      const data = await res.json();

      if (!res.ok || !data.success) {
        alert(data.message || 'Nem sikerült a törlés!');
        return;
      }

      alert('Konyv torolve.');
      window.location.href = '/';
    } catch (err) {
      alert(`Hiba: ${err.message}`);
    }
  });
});
