/* =========================================================
   Lógica y scripts de la vista: PORTAFOLIO
   Rocket Media - Agencia Multimedia Retrofuturista
   ========================================================= */

(function() {
  // 1. Mobile Menu Toggle
  const btn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-menu-drawer');
  const icon = document.getElementById('mobile-menu-icon');
  if (btn && drawer) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const isOpen = !drawer.classList.contains('hidden');
      if (isOpen) {
        drawer.classList.add('hidden');
        if (icon) icon.textContent = 'menu';
      } else {
        drawer.classList.remove('hidden');
        if (icon) icon.textContent = 'close';
      }
    });
    document.addEventListener('click', function(e) {
      if (!drawer.contains(e.target) && !btn.contains(e.target)) {
        drawer.classList.add('hidden');
        if (icon) icon.textContent = 'menu';
      }
    });
  }

  // 2. Grid Category Filtering
  const filterButtons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      const filter = button.getAttribute('data-filter');

      filterButtons.forEach(b => {
        b.classList.remove('active-filter', 'bg-surface-container-lowest', 'text-secondary-fixed', 'shadow-[4px_4px_0px_#88fb04]', 'border-secondary-fixed');
        b.classList.add('bg-surface-container-high', 'text-on-surface', 'shadow-[4px_4px_0px_#000000]');
      });

      button.classList.add('active-filter', 'bg-surface-container-lowest', 'text-secondary-fixed', 'shadow-[4px_4px_0px_#88fb04]', 'border-secondary-fixed');
      button.classList.remove('bg-surface-container-high', 'text-on-surface', 'shadow-[4px_4px_0px_#000000]');

      cards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 3. Modal Preview Implementation
  const modal = document.getElementById('project-modal');
  const modalClose = document.getElementById('modal-close');
  const modalTitle = document.getElementById('modal-title');
  const modalClient = document.getElementById('modal-client');
  const modalDesc = document.getElementById('modal-desc');
  const modalCode = document.getElementById('modal-code');
  const modalStatus = document.getElementById('modal-status');
  const modalImg = document.getElementById('modal-img');

  if (modal) {
    document.querySelectorAll('.open-modal-btn').forEach(openBtn => {
      openBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const card = openBtn.closest('.project-card');
        if (!card) return;

        const cardImg = card.querySelector('img');
        const cardTitle = card.querySelector('h2');
        const cardClient = card.querySelector('[data-client-name]');
        const cardCode = card.querySelector('[data-code]');
        const cardStatus = card.querySelector('[data-status]');
        const cardDesc = card.getAttribute('data-desc') || (cardTitle ? cardTitle.textContent.trim() : '');

        if (modalTitle && cardTitle) modalTitle.textContent = cardTitle.textContent.trim();
        if (modalClient && cardClient) modalClient.textContent = cardClient.textContent.trim();
        if (modalDesc) modalDesc.textContent = cardDesc;
        if (modalCode && cardCode) modalCode.textContent = cardCode.textContent.trim();
        if (modalStatus && cardStatus) modalStatus.textContent = cardStatus.textContent.trim();
        if (modalImg && cardImg) modalImg.src = cardImg.getAttribute('src') || '';

        modal.classList.remove('opacity-0', 'pointer-events-none');
      });
    });

    if (modalClose) {
      modalClose.addEventListener('click', () => {
        modal.classList.add('opacity-0', 'pointer-events-none');
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('opacity-0', 'pointer-events-none');
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('pointer-events-none')) {
        modal.classList.add('opacity-0', 'pointer-events-none');
      }
    });
  }
})();
