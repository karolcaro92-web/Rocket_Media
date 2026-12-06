/* =========================================================
   Lógica y scripts de la vista: CONTACTANOS
   Rocket Media - Agencia Multimedia Retrofuturista
   ========================================================= */

// 1. Mobile Menu Toggle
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

    // 2. Interactive Feedback on Submit
    function triggerSuccessHUD() {
      const status = document.getElementById('formStatusMsg');
      if (status) {
        status.classList.remove('hidden');
        status.classList.add('flex');
        setTimeout(() => {
          status.classList.add('hidden');
          status.classList.remove('flex');
          document.getElementById('contactForm').reset();
        }, 4000);
      }
    }

/* =========================================================
   3. MOTOR DE JUEGO: ROCKET MEDIA RUNNER (16-BIT PLATFORMER)
   ========================================================= */
(function initRocketRunnerGame() {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    if (!CanvasRenderingContext2D.prototype.roundRect) {
        CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, radii) {
            this.rect(x, y, w, h);
        };
    }

    // Resolución interna fija para mantener el aspecto y las físicas constantes
    const GAME_WIDTH = 800;
    const GAME_HEIGHT = 400;
    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;

    // Elementos del DOM
    const modal = document.getElementById('retroGameModal');
    const openBtn = document.getElementById('openGameModalBtn');
    const closeBtn = document.getElementById('closeGameModalBtn');
    const overlay = document.getElementById('gameOverlay');
    const overlayTitle = document.getElementById('overlayTitle');
    const overlaySubtitle = document.getElementById('overlaySubtitle');
    const startBtn = document.getElementById('startBtn');
    const currentScoreEl = document.getElementById('current-score');
    const playerLivesEl = document.getElementById('player-lives');
    
    let starsCountEl = document.getElementById('stars-count');
    let starsTargetEl = document.getElementById('stars-target');
    const starsContainerEl = document.getElementById('stars-container');
    const headerLevelEl = document.getElementById('header-level');

    // Estado del Modal y Control de Scroll
    let isModalOpen = false;

    function renderInitialScene() {
        ctx.fillStyle = '#111622';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        ctx.fillStyle = '#1D1E1C';
        ctx.fillRect(0, 350, 800, 50);
        ctx.strokeStyle = '#87FA01';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 350, 800, 50);
        player.draw();
    }

    function openModal() {
        if (!modal) return;
        modal.classList.remove('hidden');
        void modal.offsetWidth; // Forzar reflujo para animación
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        isModalOpen = true;
        renderInitialScene();
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.remove('active');
        document.body.style.overflow = '';
        isModalOpen = false;
        setTimeout(() => {
            if (!isModalOpen) {
                modal.classList.add('hidden');
            }
        }, 200);

        // Si el juego estaba en marcha, pausar/cancelar animación
        if (gameState === 'PLAYING' || gameState === 'BOSS_FIGHT') {
            cancelAnimationFrame(animationFrameId);
            gameState = 'START';
            showOverlay();
            if (overlayTitle) {
                overlayTitle.className = "arcade-font text-base sm:text-xl text-[#87FA01] mb-2 drop-shadow-[0_4px_4px_rgba(0,0,0,0.9)]";
                overlayTitle.innerText = 'ROCKET MEDIA RUNNER';
            }
            if (startBtn) startBtn.innerText = 'INICIAR MISIÓN';
        }
    }

    if (openBtn) openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
    }

    // Estado Global
    let gameState = 'START'; // START, PLAYING, LEVEL_WIN, BOSS_FIGHT, GAMEOVER, VICTORY
    let score = 0;
    let lives = 3;
    let currentLevel = 1;
    let starsCollected = 0;
    let starsNeeded = 4;
    let animationFrameId;

    // Entradas del jugador
    const keys = { left: false, right: false, up: false, down: false, shoot: false };

    const isTyping = (el) => {
        return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
    };

    window.addEventListener('keydown', (e) => {
        if (e.code === 'Escape' && isModalOpen) {
            e.preventDefault();
            closeModal();
            return;
        }

        if (!isModalOpen) return;
        if (isTyping(document.activeElement)) return;

        // PREVENCIÓN TOTAL DEL SCROLL DE LA PÁGINA AL AGACHARSE (ArrowDown, KeyS, Space, etc.)
        const gameKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'Space', 'KeyF'];
        if (gameKeys.includes(e.code)) {
            e.preventDefault();
        }

        if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
        if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
            if (gameState === 'PLAYING' || gameState === 'BOSS_FIGHT') player.jump();
            else handleOverlayAction();
        }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = true;
        if (e.code === 'KeyF') { keys.shoot = true; if (gameState === 'PLAYING' || gameState === 'BOSS_FIGHT') player.shoot(); }
    });

    window.addEventListener('keyup', (e) => {
        if (!isModalOpen) return;
        if (isTyping(document.activeElement)) return;
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
        if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = false;
        if (e.code === 'KeyF') keys.shoot = false;
    });

    // Eventos táctiles
    const btnLeft = document.getElementById('btnLeft');
    const btnRight = document.getElementById('btnRight');
    const btnJump = document.getElementById('btnJump');
    const btnDown = document.getElementById('btnDown');
    const btnShoot = document.getElementById('btnShoot');

    const addTouch = (elem, key, action) => {
        if(!elem) return;
        elem.addEventListener('touchstart', (e) => { e.preventDefault(); keys[key] = true; if(action) action(); }, { passive: false });
        elem.addEventListener('touchend', (e) => { e.preventDefault(); keys[key] = false; }, { passive: false });
        elem.addEventListener('mousedown', (e) => { keys[key] = true; if(action) action(); });
        elem.addEventListener('mouseup', (e) => { keys[key] = false; });
        elem.addEventListener('mouseleave', (e) => { keys[key] = false; });
    };
    addTouch(btnLeft, 'left');
    addTouch(btnRight, 'right');
    addTouch(btnJump, 'up', () => { if (gameState === 'PLAYING' || gameState === 'BOSS_FIGHT') player.jump(); else handleOverlayAction(); });
    addTouch(btnDown, 'down');
    addTouch(btnShoot, 'shoot', () => { if (gameState === 'PLAYING' || gameState === 'BOSS_FIGHT') player.shoot(); });

    // ==========================================
    // OBJETOS DEL JUEGO
    // ==========================================
    let platforms = [];
    let stars = [];
    let enemies = [];
    let lasers = []; // Rayos láser para forzar el agache
    let projectiles = [];
    let backgroundStars = [];
    let portal = { x: 0, y: 0, width: 40, height: 60, active: false };
    let boss = null;
    
    // Vidas extra y Arma del nivel 5
    let extraLives = [];
    let playerProjectiles = [];
    let weaponItem = null;
    let hasWeapon = false;

    // Inicializar estrellas de fondo estáticas
    for (let i = 0; i < 80; i++) {
        backgroundStars.push({
            x: Math.random() * GAME_WIDTH,
            y: Math.random() * GAME_HEIGHT,
            size: Math.random() > 0.6 ? 2 : 3,
            alpha: Math.random(),
            speed: Math.random() * 0.03 + 0.01
        });
    }

    // ==========================================
    // CLASE DEL JUGADOR
    // ==========================================
    const player = {
        x: 50, y: 200,
        width: 40, height: 40, // Altura base
        baseHeight: 40, crouchHeight: 22, // Diferencia notable para agacharse
        vx: 0, vy: 0,
        speed: 5, gravity: 0.65,
        jumpForce: -12, doubleJumpForce: -10,
        grounded: false, canDoubleJump: false,
        crouching: false, facingRight: true,
        invulnerableTimer: 0,
        shootCooldown: 0,

        update() {
            if (this.invulnerableTimer > 0) this.invulnerableTimer--;
            if (this.shootCooldown > 0) this.shootCooldown--;

            // Movimiento horizontal
            if (keys.left) { this.vx = -this.speed; this.facingRight = false; }
            else if (keys.right) { this.vx = this.speed; this.facingRight = true; }
            else { this.vx *= 0.8; } // Fricción

            // Lógica de agacharse
            if (keys.down && this.grounded) {
                if (!this.crouching) {
                    this.crouching = true;
                    this.y += (this.baseHeight - this.crouchHeight); // Ajustar para mantener los pies en el suelo
                    this.height = this.crouchHeight;
                }
                this.vx *= 0.5; // Moverse más lento al estar agachado
            } else {
                if (this.crouching) {
                    this.crouching = false;
                    this.y -= (this.baseHeight - this.crouchHeight);
                    this.height = this.baseHeight;
                }
            }

            // Aplicar movimiento X
            this.x += this.vx;
            if (this.x < 0) this.x = 0;
            if (this.x > GAME_WIDTH - this.width) this.x = GAME_WIDTH - this.width;

            // Aplicar gravedad Y
            this.vy += this.gravity;
            this.y += this.vy;
            this.grounded = false;

            // Colisiones con Plataformas
            platforms.forEach(plat => {
                if (
                    this.x + this.width - 5 > plat.x &&
                    this.x + 5 < plat.x + plat.width &&
                    this.y + this.height >= plat.y &&
                    this.y + this.height - this.vy <= plat.y + 12 &&
                    this.vy >= 0
                ) {
                    this.y = plat.y - this.height;
                    this.vy = 0;
                    this.grounded = true;
                    this.canDoubleJump = true;
                }
            });

            // Game Over por caída al vacío
            if (this.y > GAME_HEIGHT + 100) {
                loseLife(true);
            }
        },

        jump() {
            if (this.grounded && !this.crouching) {
                this.vy = this.jumpForce;
                this.grounded = false;
            } else if (this.canDoubleJump) {
                this.vy = this.doubleJumpForce;
                this.canDoubleJump = false;
            }
        },
        
        shoot() {
            if (hasWeapon && this.shootCooldown <= 0) {
                const dirX = this.facingRight ? 8 : -8;
                const px = this.facingRight ? this.x + this.width : this.x - 10;
                playerProjectiles.push({ x: px, y: this.y + 15, vx: dirX, width: 12, height: 6 });
                this.shootCooldown = 20;
            }
        },

        draw() {
            if (this.invulnerableTimer > 0 && Math.floor(Date.now() / 100) % 2 === 0) return;

            const px = Math.floor(this.x);
            const py = Math.floor(this.y);
            const h = this.height;
            
            ctx.save();
            
            // Cuerpo Principal Rosa (#D92979)
            ctx.fillStyle = '#D92979';
            ctx.beginPath();
            ctx.roundRect(px, py, this.width, h, [8, 8, 4, 4]);
            ctx.fill();

            // Antenas
            if (!this.crouching) {
                ctx.fillRect(px + 8, py - 10, 4, 12);
                ctx.fillRect(px + 28, py - 10, 4, 12);
                ctx.beginPath();
                ctx.arc(px + 10, py - 12, 4, 0, Math.PI * 2);
                ctx.arc(px + 30, py - 12, 4, 0, Math.PI * 2);
                ctx.fill();
            }

            // Mancha negra
            ctx.fillStyle = '#1D1E1C';
            ctx.fillRect(px + 12, py + 4, 16, this.crouching ? 4 : 8);

            // Camiseta
            ctx.fillStyle = '#1D1E1C';
            ctx.fillRect(px + 4, py + h - 14, 32, 10);
            
            // Ojos
            const eyeOffset = this.facingRight ? 3 : -2;
            const eyeY = this.crouching ? py + 10 : py + 16;
            ctx.fillStyle = '#87FA01';
            ctx.beginPath();
            ctx.arc(px + 12 + eyeOffset, eyeY, 5, 0, Math.PI * 2);
            ctx.arc(px + 28 + eyeOffset, eyeY, 5, 0, Math.PI * 2);
            ctx.fill();
            
            // Pupilas
            ctx.fillStyle = '#1D1E1C';
            ctx.fillRect(px + 9 + eyeOffset, eyeY - 1, 6, 2);
            ctx.fillRect(px + 25 + eyeOffset, eyeY - 1, 6, 2);

            // Arma Equipada
            if (hasWeapon) {
                ctx.fillStyle = '#FACC15';
                if (this.facingRight) {
                    ctx.fillRect(px + this.width - 5, py + 15, 20, 8);
                    ctx.fillStyle = '#1E69E2';
                    ctx.fillRect(px + this.width + 10, py + 16, 8, 4);
                } else {
                    ctx.fillRect(px - 15, py + 15, 20, 8);
                    ctx.fillStyle = '#1E69E2';
                    ctx.fillRect(px - 18, py + 16, 8, 4);
                }
            }

            ctx.restore();
        }
    };

    // ==========================================
    // DISEÑO DE NIVELES Y CARGA
    // ==========================================
    function loadLevel(level) {
        currentLevel = level;
        if (headerLevelEl) headerLevelEl.innerText = `NIVEL ${level}/5`;
        starsCollected = 0;
        portal.active = false;
        boss = null;
        
        platforms = []; stars = []; enemies = []; lasers = []; projectiles = [];
        extraLives = []; playerProjectiles = []; weaponItem = null; hasWeapon = false;
        
        player.crouching = false;
        player.height = player.baseHeight;
        player.x = 50; player.y = 150;
        player.vx = 0; player.vy = 0;

        if (level === 1) {
            starsNeeded = 3;
            platforms.push({ x: 0, y: 350, width: 300, height: 50 });
            platforms.push({ x: 400, y: 350, width: 400, height: 50 });
            platforms.push({ x: 200, y: 250, width: 120, height: 20 });
            platforms.push({ x: 450, y: 220, width: 150, height: 20 });
            
            stars.push({ x: 250, y: 200, collected: false });
            stars.push({ x: 500, y: 170, collected: false });
            stars.push({ x: 650, y: 300, collected: false });

            enemies.push({ x: 550, y: 326, width: 30, height: 24, vx: 1.5, minX: 400, maxX: 750 });
            extraLives.push({ x: 300, y: 320, collected: false });
            
            portal.x = 730; portal.y = 290;

        } else if (level === 2) {
            starsNeeded = 4;
            platforms.push({ x: 0, y: 350, width: 800, height: 50 });
            platforms.push({ x: 150, y: 250, width: 100, height: 20 });
            platforms.push({ x: 350, y: 180, width: 120, height: 20 });

            lasers.push({ x: 400, y: 315, length: 100 });
            lasers.push({ x: 200, y: 315, length: 100 });

            stars.push({ x: 180, y: 200, collected: false });
            stars.push({ x: 400, y: 130, collected: false });
            stars.push({ x: 480, y: 310, collected: false });
            stars.push({ x: 700, y: 300, collected: false });

            enemies.push({ x: 600, y: 326, width: 30, height: 24, vx: -2, minX: 580, maxX: 780 });
            extraLives.push({ x: 380, y: 150, collected: false });

            portal.x = 720; portal.y = 290;

        } else if (level === 3) {
            starsNeeded = 5;
            platforms.push({ x: 0, y: 350, width: 200, height: 50 });
            platforms.push({ x: 280, y: 350, width: 250, height: 50 });
            platforms.push({ x: 600, y: 350, width: 200, height: 50 });
            
            platforms.push({ x: 100, y: 260, width: 120, height: 20 });
            platforms.push({ x: 350, y: 210, width: 100, height: 20 });
            platforms.push({ x: 550, y: 160, width: 120, height: 20 });

            lasers.push({ x: 350, y: 315, length: 130 });

            stars.push({ x: 130, y: 210, collected: false });
            stars.push({ x: 380, y: 160, collected: false });
            stars.push({ x: 600, y: 110, collected: false });
            stars.push({ x: 390, y: 320, collected: false });
            stars.push({ x: 700, y: 300, collected: false });

            enemies.push({ x: 120, y: 236, width: 30, height: 24, vx: 1.5, minX: 100, maxX: 200 });
            enemies.push({ x: 450, y: 326, width: 30, height: 24, vx: 2, minX: 280, maxX: 500 });
            
            extraLives.push({ x: 610, y: 320, collected: false });

            portal.x = 730; portal.y = 290;

        } else if (level === 4) {
            starsNeeded = 6;
            platforms.push({ x: 0, y: 350, width: 120, height: 50 });
            platforms.push({ x: 200, y: 350, width: 100, height: 50 });
            platforms.push({ x: 380, y: 350, width: 120, height: 50 });
            platforms.push({ x: 580, y: 350, width: 220, height: 50 });

            platforms.push({ x: 150, y: 260, width: 80, height: 20 });
            platforms.push({ x: 300, y: 200, width: 80, height: 20 });
            platforms.push({ x: 450, y: 160, width: 80, height: 20 });
            platforms.push({ x: 620, y: 240, width: 100, height: 20 });

            stars.push({ x: 180, y: 210, collected: false });
            stars.push({ x: 320, y: 150, collected: false });
            stars.push({ x: 480, y: 110, collected: false });
            stars.push({ x: 650, y: 190, collected: false });
            stars.push({ x: 630, y: 320, collected: false });
            stars.push({ x: 730, y: 320, collected: false });

            enemies.push({ x: 220, y: 326, width: 30, height: 24, vx: 1.5, minX: 200, maxX: 270 });
            enemies.push({ x: 400, y: 326, width: 30, height: 24, vx: -1.5, minX: 380, maxX: 470 });
            enemies.push({ x: 630, y: 216, width: 30, height: 24, vx: 2, minX: 620, maxX: 700 });

            extraLives.push({ x: 160, y: 230, collected: false });

            portal.x = 730; portal.y = 180;

        } else if (level === 5) {
            starsNeeded = 1;
            if (starsContainerEl) {
                starsContainerEl.innerHTML = `★ <span id="stars-count" class="text-[#D92979]">JEFE</span>`;
                starsCountEl = document.getElementById('stars-count');
            }

            platforms.push({ x: 0, y: 350, width: 800, height: 50 });
            platforms.push({ x: 100, y: 250, width: 150, height: 20 });
            platforms.push({ x: 550, y: 250, width: 150, height: 20 });
            
            lasers.push({ x: 280, y: 315, length: 240 });

            boss = {
                x: 600, y: 220,
                width: 70, height: 70,
                hp: 5, maxHp: 5,
                vx: 2.5, vy: 0,
                attackTimer: 0, state: 'move',
                invulnerable: 0
            };
            
            weaponItem = { x: 200, y: 330, width: 30, height: 12, collected: false };
            portal.x = -100;
        }

        if(level !== 5) {
            if (starsCountEl) starsCountEl.innerText = starsCollected;
            if (starsTargetEl) starsTargetEl.innerText = starsNeeded;
        }
    }

    // ==========================================
    // DIBUJADO DE ESTRELLAS VECTORIALES (Smooth)
    // ==========================================
    function drawVectorStar(cx, cy, spikes, outerRadius, innerRadius) {
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        let step = Math.PI / spikes;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);
        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;
            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }
        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
        
        ctx.shadowColor = '#FACC15';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#FACC15';
        ctx.fill();
        
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(cx, cy, 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }

    // ==========================================
    // BUCLE PRINCIPAL DE JUEGO (GAME LOOP)
    // ==========================================
    function gameLoop() {
        if (gameState !== 'PLAYING' && gameState !== 'BOSS_FIGHT') return;

        // 1. Limpiar y dibujar Fondo
        ctx.fillStyle = '#111622';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        // Estrellas parpadeantes del fondo
        backgroundStars.forEach(star => {
            star.alpha += star.speed;
            let brightness = Math.abs(Math.sin(star.alpha));
            ctx.fillStyle = brightness > 0.5 ? '#87FA01' : '#1E69E2';
            ctx.fillRect(star.x, star.y, star.size, star.size);
        });

        // 2. Dibujar Plataformas
        platforms.forEach(plat => {
            ctx.fillStyle = '#1D1E1C';
            ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
            ctx.strokeStyle = '#87FA01';
            ctx.lineWidth = 2;
            ctx.strokeRect(plat.x, plat.y, plat.width, plat.height);
            ctx.fillStyle = '#1E69E2';
            ctx.fillRect(plat.x + 4, plat.y + 4, plat.width - 8, 4);
        });

        // 3. Lógica y Dibujado de Láseres
        lasers.forEach(laser => {
            ctx.save();
            ctx.shadowColor = '#D92979';
            ctx.shadowBlur = 15;
            ctx.fillStyle = '#D92979';
            const h = 4 + Math.sin(Date.now() / 50) * 2; 
            ctx.fillRect(laser.x, laser.y - h/2, laser.length, h);
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(laser.x, laser.y - 1, laser.length, 2);
            ctx.restore();

            if (
                player.x < laser.x + laser.length &&
                player.x + player.width > laser.x &&
                player.y < laser.y + h &&
                player.y + player.height > laser.y - h
            ) {
                takeDamage();
            }
        });

        // 4. Portal de Salida
        if (portal.active) {
            ctx.save();
            ctx.shadowColor = '#1E69E2';
            ctx.shadowBlur = 15;
            ctx.fillStyle = '#87FA01';
            ctx.fillRect(portal.x, portal.y, portal.width, portal.height);
            ctx.fillStyle = '#111622';
            ctx.fillRect(portal.x + 4, portal.y + 4, portal.width - 8, portal.height - 8);
            
            const t = Date.now() / 200;
            ctx.fillStyle = t % 2 > 1 ? '#1E69E2' : '#D92979';
            ctx.fillRect(portal.x + 10, portal.y + 10, portal.width - 20, portal.height - 20);
            ctx.restore();

            if (
                player.x < portal.x + portal.width &&
                player.x + player.width > portal.x &&
                player.y < portal.y + portal.height &&
                player.y + player.height > portal.y
            ) {
                levelComplete();
                return;
            }
        }

        // 5. Estrellas Coleccionables
        const time = Date.now() / 300;
        stars.forEach(star => {
            if (!star.collected) {
                const yOffset = Math.sin(time + star.x) * 4;
                drawVectorStar(star.x + 15, star.y + 15 + yOffset, 5, 12, 5);

                if (
                    player.x < star.x + 30 &&
                    player.x + player.width > star.x &&
                    player.y < star.y + 30 + yOffset &&
                    player.y + player.height > star.y + yOffset
                ) {
                    star.collected = true;
                    starsCollected++;
                    score += 500;
                    if(currentLevel !== 5) {
                        if (starsCountEl) starsCountEl.innerText = starsCollected;
                        if (starsCollected >= starsNeeded) {
                            portal.active = true;
                        }
                    }
                }
            }
        });

        // 5.5 Vidas Extra de Emergencia
        if (lives <= 1) {
            extraLives.forEach(life => {
                if (!life.collected) {
                    const yOffset = Math.sin(time * 2 + life.x) * 3;
                    ctx.save();
                    ctx.fillStyle = '#D92979';
                    ctx.shadowColor = '#D92979';
                    ctx.shadowBlur = 10;
                    ctx.font = '22px Arial';
                    ctx.fillText('♥', life.x, life.y + yOffset);
                    ctx.restore();

                    if (
                        player.x < life.x + 20 &&
                        player.x + player.width > life.x &&
                        player.y < life.y + 10 + yOffset &&
                        player.y + player.height > life.y - 15 + yOffset
                    ) {
                        life.collected = true;
                        lives++;
                        updateHearts();
                        score += 1000;
                    }
                }
            });
        }

        // 5.6 Arma Espacial (Nivel 5)
        if (weaponItem && !weaponItem.collected) {
            const yOffset = Math.sin(time * 3) * 5;
            ctx.save();
            ctx.fillStyle = '#FACC15';
            ctx.shadowColor = '#FACC15';
            ctx.shadowBlur = 15;
            ctx.fillRect(weaponItem.x, weaponItem.y + yOffset, weaponItem.width, weaponItem.height);
            ctx.fillStyle = '#1E69E2';
            ctx.fillRect(weaponItem.x + 20, weaponItem.y + 4 + yOffset, 15, 4);
            ctx.restore();

            if (
                player.x < weaponItem.x + weaponItem.width + 10 &&
                player.x + player.width > weaponItem.x &&
                player.y < weaponItem.y + weaponItem.height + yOffset &&
                player.y + player.height > weaponItem.y + yOffset
            ) {
                weaponItem.collected = true;
                hasWeapon = true;
            }
        }

        // 5.7 Proyectiles del Jugador
        playerProjectiles.forEach((p, idx) => {
            p.x += p.vx;
            
            ctx.fillStyle = '#87FA01';
            ctx.shadowColor = '#87FA01';
            ctx.shadowBlur = 8;
            ctx.fillRect(p.x, p.y, p.width, p.height);
            ctx.shadowBlur = 0;

            if (boss && p.x < boss.x + boss.width && p.x + p.width > boss.x && p.y < boss.y + boss.height && p.y + p.height > boss.y) {
                playerProjectiles.splice(idx, 1);
                if(boss.invulnerable <= 0) {
                    boss.hp--;
                    boss.invulnerable = 40;
                    score += 500;
                    if (boss.hp <= 0) {
                        score += 10000;
                        boss = null;
                        victory();
                        return;
                    }
                }
            }
            
            enemies.forEach((enemy, eIdx) => {
                if (p.x < enemy.x + enemy.width && p.x + p.width > enemy.x && p.y < enemy.y + enemy.height && p.y + p.height > enemy.y) {
                    enemies.splice(eIdx, 1);
                    playerProjectiles.splice(idx, 1);
                    score += 400;
                }
            });

            if (p.x > GAME_WIDTH || p.x < 0) playerProjectiles.splice(idx, 1);
        });

        // 6. Enemigos Comunes
        enemies.forEach((enemy, index) => {
            enemy.x += enemy.vx;
            if (enemy.x > enemy.maxX || enemy.x < enemy.minX) {
                enemy.vx *= -1;
            }

            ctx.fillStyle = '#1D1E1C';
            ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
            ctx.strokeStyle = '#3224ad';
            ctx.lineWidth = 2;
            ctx.strokeRect(enemy.x, enemy.y, enemy.width, enemy.height);
            
            ctx.fillStyle = enemy.vx > 0 ? '#1E69E2' : '#87FA01';
            const eyeX = enemy.vx > 0 ? 18 : 6;
            ctx.fillRect(enemy.x + eyeX, enemy.y + 6, 6, 6);

            if (
                player.x < enemy.x + enemy.width - 2 &&
                player.x + player.width > enemy.x + 2 &&
                player.y < enemy.y + enemy.height &&
                player.y + player.height > enemy.y
            ) {
                if (player.vy > 0 && player.y + player.height - player.vy <= enemy.y + 12) {
                    enemies.splice(index, 1);
                    player.vy = -10.5;
                    player.canDoubleJump = true;
                    score += 800;
                } else {
                    takeDamage();
                }
            }
        });

        // 7. Jefe Final (Nivel 5)
        if (currentLevel === 5 && boss) {
            if (boss.invulnerable > 0) boss.invulnerable--;

            boss.x += boss.vx;
            if (boss.x > 680 || boss.x < 320) boss.vx *= -1;

            boss.attackTimer++;
            if (boss.attackTimer > 100) {
                boss.attackTimer = 0;
                const dirX = (player.x < boss.x) ? -4 : 4;
                projectiles.push({ x: boss.x + boss.width/2, y: boss.y + boss.height/2, vx: dirX, vy: Math.random() * -3 - 1 });
            }

            ctx.save();
            if (boss.invulnerable > 0 && Math.floor(Date.now()/50)%2===0) {
                ctx.fillStyle = '#FFFFFF';
            } else {
                ctx.fillStyle = '#D92979';
            }
            ctx.beginPath();
            ctx.roundRect(boss.x, boss.y, boss.width, boss.height, [15, 15, 5, 5]);
            ctx.fill();
            
            ctx.strokeStyle = '#87FA01';
            ctx.lineWidth = 3;
            ctx.strokeRect(boss.x, boss.y, boss.width, boss.height);
            
            ctx.fillStyle = '#111622';
            ctx.fillRect(boss.x + 15, boss.y + 20, 40, 20);
            ctx.fillStyle = '#87FA01';
            ctx.fillRect(boss.x + (boss.vx > 0 ? 30 : 20), boss.y + 25, 10, 10);
            ctx.restore();

            ctx.fillStyle = '#1D1E1C';
            ctx.fillRect(boss.x - 15, boss.y - 20, 100, 10);
            ctx.fillStyle = '#87FA01';
            ctx.fillRect(boss.x - 15, boss.y - 20, (boss.hp / boss.maxHp) * 100, 10);
            ctx.strokeStyle = '#FFFFFF';
            ctx.strokeRect(boss.x - 15, boss.y - 20, 100, 10);

            if (
                player.x < boss.x + boss.width &&
                player.x + player.width > boss.x &&
                player.y < boss.y + boss.height &&
                player.y + player.height > boss.y
            ) {
                if (player.vy > 0 && player.y + player.height - player.vy <= boss.y + 20) {
                    if(boss.invulnerable <= 0) {
                        boss.hp--;
                        boss.invulnerable = 40;
                        player.vy = -12;
                        player.canDoubleJump = true;
                        score += 2000;
                        
                        if (boss.hp <= 0) {
                            score += 10000;
                            boss = null;
                            victory();
                            return;
                        }
                    } else {
                        player.vy = -8;
                    }
                } else {
                    takeDamage();
                }
            }
        }

        projectiles.forEach((p, idx) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.15;

            ctx.fillStyle = '#FACC15';
            ctx.shadowColor = '#D92979';
            ctx.shadowBlur = 5;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 6, 0, Math.PI*2);
            ctx.fill();
            ctx.shadowBlur = 0;

            if (
                player.x < p.x + 6 &&
                player.x + player.width > p.x - 6 &&
                player.y < p.y + 6 &&
                player.y + player.height > p.y - 6
            ) {
                projectiles.splice(idx, 1);
                takeDamage();
            }
            
            if(p.y > GAME_HEIGHT) projectiles.splice(idx, 1);
        });

        // 8. Actualizar y dibujar al Jugador
        player.update();
        player.draw();

        if (currentScoreEl) currentScoreEl.innerText = String(score).padStart(5, '0');

        animationFrameId = requestAnimationFrame(gameLoop);
    }

    // ==========================================
    // GESTIÓN DE DAÑO Y ESTADOS
    // ==========================================
    function takeDamage() {
        if (player.invulnerableTimer > 0) return;
        loseLife(false);
    }

    function loseLife(fallDeath) {
        lives--;
        player.invulnerableTimer = 80;
        updateHearts();
        
        player.vy = -8;
        player.vx = player.facingRight ? -5 : 5;
        
        if (player.crouching) {
            player.crouching = false;
            player.height = player.baseHeight;
        }

        if (lives <= 0) {
            gameOver();
        } else if (fallDeath) {
            player.x = 50;
            player.y = 150;
            player.vx = 0;
        }
    }

    function updateHearts() {
        if (!playerLivesEl) return;
        let hearts = '';
        for(let i=0; i<3; i++) hearts += (i < lives) ? '♥' : '♡';
        playerLivesEl.innerText = hearts;
    }

    // ==========================================
    // CONTROL DE PANTALLAS SUPERPUESTAS
    // ==========================================
    function startGame() {
        gameState = 'PLAYING';
        score = 0;
        lives = 3;
        updateHearts();
        
        if (starsContainerEl) {
            starsContainerEl.innerHTML = `★ <span id="stars-count">0</span>/<span id="stars-target">4</span>`;
            starsCountEl = document.getElementById('stars-count');
            starsTargetEl = document.getElementById('stars-target');
        }
        
        loadLevel(1);
        hideOverlay();
        gameLoop();
    }

    function levelComplete() {
        gameState = 'LEVEL_WIN';
        cancelAnimationFrame(animationFrameId);
        showOverlay();
        
        if (currentLevel < 5) {
            if (overlayTitle) overlayTitle.innerText = `¡NIVEL ${currentLevel} COMPLETADO!`;
            if (overlaySubtitle) overlaySubtitle.innerHTML = `Excelente trabajo corporativo.<br>El siguiente reto será más complejo.`;
            if (startBtn) startBtn.innerText = `AVANZAR AL NIVEL ${currentLevel + 1}`;
            if (currentLevel === 4) gameState = 'BOSS_FIGHT_READY';
        }
    }

    function victory() {
        gameState = 'VICTORY';
        cancelAnimationFrame(animationFrameId);
        showOverlay();
        
        if (overlayTitle) {
            overlayTitle.className = "arcade-font text-2xl sm:text-3xl text-[#FACC15] mb-4 drop-shadow-[0_0_15px_#FACC15]";
            overlayTitle.innerText = '¡MISIÓN CUMPLIDA!';
        }
        if (overlaySubtitle) {
            overlaySubtitle.innerHTML = `¡Has derrotado la amenaza y salvado el universo Rocket Media!<br><br>PUNTUACIÓN FINAL:<br><span class="text-3xl text-[#87FA01] font-bold">${score}</span>`;
        }
        if (startBtn) startBtn.innerText = 'JUGAR NUEVAMENTE';
    }

    function gameOver() {
        gameState = 'GAMEOVER';
        cancelAnimationFrame(animationFrameId);
        showOverlay();
        
        if (overlayTitle) {
            overlayTitle.className = "arcade-font text-xl sm:text-2xl text-[#D92979] mb-3 drop-shadow-[0_4px_4px_rgba(0,0,0,0.9)]";
            overlayTitle.innerText = 'SISTEMA CAÍDO (GAME OVER)';
        }
        if (overlaySubtitle) {
            overlaySubtitle.innerHTML = `Te has quedado sin vidas en el Nivel ${currentLevel}.<br>Puntos totales: <strong class="text-[#87FA01]">${score}</strong>`;
        }
        if (startBtn) startBtn.innerText = 'REINICIAR SISTEMA';
    }

    function showOverlay() {
        if (!overlay) return;
        overlay.classList.remove('opacity-0', 'pointer-events-none');
        overlay.style.display = 'flex';
    }

    function hideOverlay() {
        if (!overlay) return;
        overlay.classList.add('opacity-0', 'pointer-events-none');
        setTimeout(() => { overlay.style.display = 'none'; }, 300);
        if (overlayTitle) {
            overlayTitle.className = "arcade-font text-lg sm:text-2xl text-[#87FA01] mb-3 drop-shadow-[0_4px_4px_rgba(0,0,0,0.9)]";
        }
    }

    function handleOverlayAction() {
        if (gameState === 'START' || gameState === 'GAMEOVER' || gameState === 'VICTORY') {
            startGame();
        } else if (gameState === 'LEVEL_WIN' || gameState === 'BOSS_FIGHT_READY') {
            loadLevel(currentLevel + 1);
            gameState = currentLevel === 5 ? 'BOSS_FIGHT' : 'PLAYING';
            hideOverlay();
            gameLoop();
        }
    }

    if (startBtn) startBtn.addEventListener('click', handleOverlayAction);

    // ==========================================
    // RENDERIZADO INICIAL ESTÁTICO (Fondo)
    // ==========================================
    ctx.fillStyle = '#111622';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = '#1D1E1C';
    ctx.fillRect(0, 350, 800, 50);
    ctx.strokeStyle = '#87FA01';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 350, 800, 50);
    player.draw();
})();


