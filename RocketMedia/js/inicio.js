/* =========================================================
   Lógica y scripts de la vista: INDEX
   Rocket Media - Agencia Multimedia Retrofuturista
   ========================================================= */

(function() {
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
    })();

    