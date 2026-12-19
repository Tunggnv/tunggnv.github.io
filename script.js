(() => {
  const printBtn = document.getElementById('printBtn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  // Copy to clipboard + toast
  const toast = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`[OK] Đã sao chép: ${value}`);
      } catch {
        showToast(`[ERR] Không thể sao chép tự động`);
      }
    });
  });

  // Certificate modal
  const modal = document.getElementById('certModal');
  const modalImg = document.getElementById('certModalImg');
  const modalTitle = document.getElementById('certModalTitle');
  const modalMeta = document.getElementById('certModalMeta');
  const modalClose = document.getElementById('certModalClose');

  function openCert(el) {
    if (!modal || !el.dataset.cert) return;
    modalImg.src = el.dataset.cert;
    modalImg.alt = el.dataset.certTitle || '';
    modalTitle.textContent = el.dataset.certTitle || '';
    modalMeta.textContent = el.dataset.certMeta || '';
    modal.hidden = false;
  }

  function closeCert() {
    if (!modal) return;
    modal.hidden = true;
    modalImg.src = '';
  }

  document.querySelectorAll('.cert-row.has-preview').forEach(item => {
    item.addEventListener('click', () => openCert(item));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCert(item);
      }
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeCert);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeCert();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hidden) closeCert();
  });
})();
