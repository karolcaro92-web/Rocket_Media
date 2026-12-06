/* =========================================================
   Lógica y scripts de la vista: NOSOTROS
   Rocket Media - Selección de Personajes de Videojuego
   ========================================================= */

(function() {
  // 1. Mobile Navigation Drawer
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

  // 2. Base de Datos del Roster de Videojuego
  const roster = [
    {
      id: "karol",
      name: "KAROL",
      role: "Productora General",
      classType: "EXECUTIVE PRODUCER / TÁCTICO",
      specialSkill: "Sincronización Absoluta",
      functionText: "Coordina equipos de producción y garantiza entregas puntuales y flujos de trabajo óptimos.",
      tools: "ShotGrid, Notion, Frame.io, Google Wks",
      image: "img/Karol.png",
      accent: "#88fb04",
      stats: { creatividad: 9, organizacion: 10, velocidad: 8, equipo: 10 }
    },
    {
      id: "juan",
      name: "JUAN",
      role: "Editor VFX / Postproducción",
      classType: "VFX WARLOCK / ALQUIMISTA",
      specialSkill: "Hechizo de Color & CGI",
      functionText: "Convierte cualquier material rodado en piezas visuales cinematográficas de alta fidelidad.",
      tools: "After Effects, DaVinci Resolve, Blender, Nuke",
      image: "img/juan.png",
      accent: "#1e69e2",
      stats: { creatividad: 10, organizacion: 8, velocidad: 9, equipo: 8 }
    },
    {
      id: "stefania",
      name: "STEFANIA",
      role: "Directora Creativa",
      classType: "VISIONARY ARCHITECT",
      specialSkill: "Impacto Conceptual Disruptivo",
      functionText: "Crea identidades gráficas singulares, universos de marca y dirección de arte memorable.",
      tools: "Cinema 4D, Illustrator, Unreal Engine 5, Figma",
      image: "img/stefania.png",
      accent: "#d12173",
      stats: { creatividad: 10, organizacion: 9, velocidad: 8, equipo: 9 }
    },
    {
      id: "martin",
      name: "MARTIN",
      role: "Director / Realizador",
      classType: "CINEMA BRAWLER / MAESTRO",
      specialSkill: "Enfoque Cinematográfico",
      functionText: "Dirección de cámaras, narrativa cinematográfica y ejecución técnica en rodaje.",
      tools: "RED Digital, ARRI, Ronin 4D, Premiere Pro",
      image: "img/Martin.png",
      accent: "#88fb04",
      stats: { creatividad: 9, organizacion: 9, velocidad: 9, equipo: 9 }
    },
    {
      id: "yullianna",
      name: "YULLIANNA",
      role: "Estratega de Marketing / Foto",
      classType: "SHARPSHOOTER / OPTIC MASTER",
      specialSkill: "Disparo de Cuadro Clave",
      functionText: "Captura la imagen decisiva y diseña estrategias de crecimiento y amplificación en redes.",
      tools: "Sony FX6, Canon C70, Prime Lens, Lightroom",
      image: "img/yullianna.png",
      accent: "#1e69e2",
      stats: { creatividad: 9, organizacion: 8, velocidad: 10, equipo: 9 }
    },
    {
      id: "laura",
      name: "LAURA",
      role: "Directora de Producción / Social",
      classType: "SIGNAL BROADCASTER / SOCIAL MAGE",
      specialSkill: "Resonancia Viral Masiva",
      functionText: "Conecta marcas con audiencias digitales activas mediante narrativas transmedia.",
      tools: "TikTok Suite, Metricool, CapCut, Hootsuite",
      image: "img/laura.png",
      accent: "#d12173",
      stats: { creatividad: 9, organizacion: 8, velocidad: 10, equipo: 10 }
    }
  ];

  let currentIndex = 0;
  const characterGridEl = document.getElementById('characterGrid');
  const detailsPanelEl = document.getElementById('characterDetailsPanel');
  const p1IndicatorEl = document.getElementById('p1-indicator');

  // Pequeño sintetizador de sonido retro (Web Audio API)
  function playSelectBlip() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(640, ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch(e) {}
  }

  // Generador de barra de nivel segmentada de 10 bloques
  function renderStatMeter(value, accentColor) {
    let blocks = '';
    for (let i = 1; i <= 10; i++) {
      const isFilled = i <= value;
      const bg = isFilled 
        ? `background-color: ${accentColor}; border-color: ${accentColor}; box-shadow: 0 0 6px ${accentColor};` 
        : 'background-color: #151a24; border-color: #262e3d;';
      blocks += `<div class="stat-block" style="${bg}"></div>`;
    }
    return `<div class="stat-bars-container">${blocks}</div>`;
  }

  // Renderiza el Grid de Selección de Personajes (Roster de Luchadores / Agentes)
  function renderCharacterGrid() {
    if (!characterGridEl) return;
    characterGridEl.innerHTML = '';

    roster.forEach((char, idx) => {
      const isActive = idx === currentIndex;
      const slot = document.createElement('div');
      slot.className = `char-slot ${isActive ? 'active' : ''}`;
      slot.setAttribute('role', 'tab');
      slot.setAttribute('aria-selected', isActive ? 'true' : 'false');
      slot.setAttribute('data-index', idx);

      slot.innerHTML = `
        ${isActive ? '<span class="p1-tag">P1</span>' : ''}
        <div class="char-slot-img">
          <img src="${char.image}" alt="${char.name}">
        </div>
        <div class="w-full text-center mt-1">
          <span class="char-slot-name">${char.name}</span>
          <span class="char-slot-number">NO. 0${idx + 1}</span>
        </div>
      `;

      slot.addEventListener('click', () => {
        if (currentIndex !== idx) {
          currentIndex = idx;
          playSelectBlip();
          updateView();
        }
      });

      characterGridEl.appendChild(slot);
    });

    if (p1IndicatorEl) {
      p1IndicatorEl.textContent = `P1: ${roster[currentIndex].name} [${currentIndex + 1}/6]`;
    }
  }

  // Renderiza el Panel de Perfil con Características de Videojuego
  function renderDetailsPanel() {
    if (!detailsPanelEl) return;
    const char = roster[currentIndex];
    const accent = char.accent;

    detailsPanelEl.innerHTML = `
      <!-- Cabecera de la ficha del personaje -->
      <div class="details-header">
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 inline-block shadow-[1px_1px_0px_#000000]" style="background-color: ${accent};"></span>
          <span class="font-mono text-label-sm uppercase tracking-wider text-secondary-fixed">
            PERSONAJE SELECCIONADO // NO. 0${currentIndex + 1}
          </span>
        </div>
        <div class="flex items-center gap-2 font-mono text-label-sm">
          <span class="px-2 py-0.5 bg-surface-container-lowest border border-surface-bright text-on-surface">LV.99</span>
          <span class="px-2 py-0.5 bg-secondary-container text-on-secondary-container font-bold shadow-[2px_2px_0px_#000000]">RANK S</span>
        </div>
      </div>

      <!-- Contenido Principal: Retrato de Luchador + Características -->
      <div class="details-body">
        
        <!-- Retrato en Escenario Arcade -->
        <div class="flex flex-col items-center gap-2">
          <div class="fighter-portrait-box">
            <!-- Grid de calibración láser -->
            <div class="absolute inset-0 opacity-15 pointer-events-none" style="background-image: radial-gradient(${accent} 1.5px, transparent 1.5px); background-size: 14px 14px;"></div>
            <img src="${char.image}" alt="${char.name}">
            <span class="absolute bottom-1 right-2 text-[9px] font-mono text-on-surface-variant uppercase">P1 FIGHTER</span>
          </div>
          <div class="w-full py-1 px-2 bg-surface-container-high border border-surface-bright text-center">
            <span class="text-[9px] font-mono text-on-surface-variant uppercase block">CLASE DE COMBATE:</span>
            <span class="text-[11px] font-mono font-bold uppercase truncate block" style="color: ${accent};">${char.classType}</span>
          </div>
        </div>

        <!-- Características Principales -->
        <div class="fighter-info">
          <div>
            <h3 class="fighter-name">
              ${char.name}
            </h3>
            <div class="fighter-role" style="color: ${accent};">
              ROL: ${char.role.toUpperCase()}
            </div>
            <p class="fighter-desc mt-2">
              ${char.functionText}
            </p>
          </div>

          <!-- Bloque de Habilidad Especial y Armas / Herramientas -->
          <div class="skills-box">
            <div>
              <span class="skills-label">⚡ HABILIDAD ESPECIAL:</span>
              <div class="skills-value flex items-center gap-1.5 mt-0.5" style="color: ${accent};">
                <span class="material-symbols-outlined text-[16px]">bolt</span>
                <span>${char.specialSkill.toUpperCase()}</span>
              </div>
            </div>
            <div class="border-t border-surface-bright/60 pt-1.5">
              <span class="skills-label">🛠️ ARMAS / HERRAMIENTAS DE PRODUCCIÓN:</span>
              <div class="text-[11px] text-white font-medium mt-0.5">${char.tools}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Barra de Estadísticas de Combate Creativo (Stats) -->
      <div class="stats-panel">
        <div class="flex items-center justify-between pb-1 mb-1 border-b border-surface-bright/60 font-mono text-label-sm">
          <span class="text-secondary-fixed uppercase tracking-wider font-bold">// ATRIBUTOS &amp; STATS DEL PERSONAJE</span>
          <span class="text-on-surface-variant text-[10px]">ESCALA 1-10</span>
        </div>
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-header">
              <span>CREATIVIDAD</span>
              <span style="color: ${accent};">${char.stats.creatividad}/10</span>
            </div>
            ${renderStatMeter(char.stats.creatividad, accent)}
          </div>
          <div class="stat-item">
            <div class="stat-header">
              <span>ORGANIZACIÓN</span>
              <span style="color: ${accent};">${char.stats.organizacion}/10</span>
            </div>
            ${renderStatMeter(char.stats.organizacion, accent)}
          </div>
          <div class="stat-item">
            <div class="stat-header">
              <span>VELOCIDAD</span>
              <span style="color: ${accent};">${char.stats.velocidad}/10</span>
            </div>
            ${renderStatMeter(char.stats.velocidad, accent)}
          </div>
          <div class="stat-item">
            <div class="stat-header">
              <span>TRABAJO EN EQUIPO</span>
              <span style="color: ${accent};">${char.stats.equipo}/10</span>
            </div>
            ${renderStatMeter(char.stats.equipo, accent)}
          </div>
        </div>
      </div>

      <!-- Barra Inferior de Navegación por Mando / Botones -->
      <div class="details-footer">
        <span class="text-[10px] uppercase">CONTROLES: [◀ / ▶ / ▲ / ▼] O CLIC DIRECTO</span>
        <div class="flex items-center gap-2">
          <button type="button" id="prevCharBtn" class="px-3 py-1 bg-surface-container-high border border-surface-bright text-on-surface hover:text-secondary-fixed hover:border-secondary-fixed active:translate-y-0.5 text-xs transition-colors cursor-pointer" aria-label="Personaje anterior">◀ ANTERIOR</button>
          <button type="button" id="nextCharBtn" class="px-3 py-1 bg-surface-container-high border border-surface-bright text-on-surface hover:text-secondary-fixed hover:border-secondary-fixed active:translate-y-0.5 text-xs transition-colors cursor-pointer" aria-label="Personaje siguiente">SIGUIENTE ▶</button>
        </div>
      </div>
    `;

    // Conectar botones anterior y siguiente
    const prevBtn = document.getElementById('prevCharBtn');
    const nextBtn = document.getElementById('nextCharBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + roster.length) % roster.length;
        playSelectBlip();
        updateView();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % roster.length;
        playSelectBlip();
        updateView();
      });
    }
  }

  function updateView() {
    renderCharacterGrid();
    renderDetailsPanel();
  }

  // Navegación por teclado tipo videojuego (D-Pad en Grid 3x2)
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName.toLowerCase() === 'input' || e.target.tagName.toLowerCase() === 'textarea') return;
    
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      currentIndex = (currentIndex - 1 + roster.length) % roster.length;
      playSelectBlip();
      updateView();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      currentIndex = (currentIndex + 1) % roster.length;
      playSelectBlip();
      updateView();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      currentIndex = (currentIndex - 3 + roster.length) % roster.length;
      playSelectBlip();
      updateView();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      currentIndex = (currentIndex + 3) % roster.length;
      playSelectBlip();
      updateView();
    }
  });

  // Inicializar al cargar
  updateView();
})();
