document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.delete-borrow-btn').forEach((button) => {
    button.addEventListener('click', async () => {
      const borrowId = button.dataset.borrowId;

      if (!confirm('Biztosan torlod?')) return;

      try {
        const res = await fetch(`/api/borrows/${borrowId}`, { method: 'DELETE' });
        const data = await res.json();

        alert(data.message);

        if (data.success) {
          const row = document.getElementById(`borrow-row-${borrowId}`);
          if (row) row.remove();
        }
      } catch (err) {
        alert(`Hiba a torles soran!: ' ${err.message}`);
      }
    });
  });
});
