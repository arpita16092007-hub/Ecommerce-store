/**
 * ARPIARES — 3D Visual Luxury E-Commerce Engine (Three.js + Spatial CSS)
 * Modules:
 *  1. Ambient 3D Atelier Backdrop (floating gold stardust + geometric monoliths)
 *  2. Hero 3D Interactive Pedestal Stage (drag-to-spin 360° featured product)
 *  3. Full-Screen 3D Virtual Boutique Showroom (spatial 360° gallery + Raycaster)
 *  4. 3D Multi-Angle Product Inspector inside Product Modal
 *  5. 3D Spatial Perspective Tilt & Holographic Glare on Product Cards
 */
(function () {
  "use strict";

  const hasThree = () => typeof window.THREE !== "undefined";
  const isMobileViewport = () => window.innerWidth <= 768;
  const getSafeDPR = () => Math.min(window.devicePixelRatio || 1, isMobileViewport() ? 1.5 : 2);
  const textureCache = new Map();

  function observeVisibility(el, onChange) {
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => onChange(entry.isIntersecting));
    }, { threshold: 0.05 });
    io.observe(el);
  }

  function getStore() {
    return window.ARPIARES_STORE || null;
  }

  function formatMoney(v) {
    const store = getStore();
    if (store && typeof store.money === "function") return store.money(v);
    return "₹" + Number(v || 0).toLocaleString("en-IN");
  }

  function escapeHTML(v) {
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* =========================================================================
     SHARED 3D TEXTURE & GEOMETRY HELPERS
     ========================================================================= */
  function createMonogramTexture(title = "ARPIARES", subtitle = "LUXURY ATELIER") {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 640;
    const ctx = canvas.getContext("2d");

    const grad = ctx.createRadialGradient(256, 260, 30, 256, 320, 420);
    grad.addColorStop(0, "#0e4734");
    grad.addColorStop(0.6, "#06271d");
    grad.addColorStop(1, "#03140e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 640);

    // Gold inner border
    ctx.strokeStyle = "rgba(229, 193, 123, 0.7)";
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 464, 592);

    // Monogram circle
    ctx.beginPath();
    ctx.arc(256, 260, 88, 0, Math.PI * 2);
    ctx.strokeStyle = "#e5c17b";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#e5c17b";
    ctx.font = "700 104px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("A", 256, 268);

    ctx.fillStyle = "#fff4df";
    ctx.font = "600 24px Georgia, serif";
    ctx.fillText(String(title).slice(0, 24), 256, 430);

    ctx.fillStyle = "#d4af6a";
    ctx.font = "600 14px sans-serif";
    ctx.fillText(String(subtitle).slice(0, 32).toUpperCase(), 256, 470);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function loadProductTexture(url, fallbackTitle, onLoad) {
    const fallback = createMonogramTexture(fallbackTitle || "ARPIARES");
    if (!url || !hasThree()) return fallback;

    if (textureCache.has(url)) {
      const cached = textureCache.get(url);
      if (onLoad) setTimeout(() => onLoad(cached), 0);
      return cached;
    }

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        textureCache.set(url, tex);
        if (onLoad) onLoad(tex);
      },
      undefined,
      () => {
        // Keep fallback texture silently on error
      }
    );
    return fallback;
  }

  function createGoldMaterial(overrides = {}) {
    return new THREE.MeshStandardMaterial({
      color: 0xe5c17b,
      metalness: 0.85,
      roughness: 0.22,
      ...overrides
    });
  }

  function createEmeraldGlassMaterial(overrides = {}) {
    return new THREE.MeshStandardMaterial({
      color: 0x093527,
      metalness: 0.35,
      roughness: 0.18,
      ...overrides
    });
  }

  /* =========================================================================
     1. AMBIENT 3D ATELIER BACKDROP
     ========================================================================= */
  let showroomOpen = false;

  function initAmbient3DBackdrop() {
    if (!hasThree() || isMobileViewport()) return;
    if (document.getElementById("arp-3d-backdrop")) return;

    const canvas = document.createElement("canvas");
    canvas.id = "arp-3d-backdrop";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      canvas.remove();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 14);

    // Lighting
    scene.add(new THREE.AmbientLight(0xfff4df, 0.7));
    const dirLight = new THREE.DirectionalLight(0xe5c17b, 1.8);
    dirLight.position.set(6, 10, 8);
    scene.add(dirLight);
    const rimLight = new THREE.PointLight(0x16805c, 2.5, 30);
    rimLight.position.set(-7, -4, 6);
    scene.add(rimLight);

    // Floating golden stardust particles
    const particleCount = 150;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xe5c17b,
      size: 0.08,
      transparent: true,
      opacity: 0.55
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Floating luxury geometric sculptures
    const wireGold = new THREE.MeshStandardMaterial({
      color: 0xd4af6a,
      metalness: 0.9,
      roughness: 0.2,
      wireframe: true,
      transparent: true,
      opacity: 0.22
    });
    const solidEmerald = new THREE.MeshStandardMaterial({
      color: 0x0a3829,
      metalness: 0.4,
      roughness: 0.25,
      transparent: true,
      opacity: 0.35
    });

    const gem1 = new THREE.Mesh(new THREE.IcosahedronGeometry(2.1, 0), wireGold);
    gem1.position.set(-7.2, 3.2, -4);
    scene.add(gem1);

    const gem2 = new THREE.Mesh(new THREE.TorusKnotGeometry(1.4, 0.36, 72, 12), wireGold);
    gem2.position.set(7.5, -2.5, -5);
    scene.add(gem2);

    const gem3 = new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 0), solidEmerald);
    gem3.position.set(5.8, 4.1, -6);
    scene.add(gem3);

    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener("mousemove", (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      if (document.hidden || showroomOpen) return;

      const t = clock.getElapsedTime();
      const scrollRatio = Math.min(1, window.scrollY / (document.body.scrollHeight || 1));

      camera.position.x += (mouseX * 0.9 - camera.position.x) * 0.04;
      camera.position.y += (-mouseY * 0.6 - scrollRatio * 2.5 - camera.position.y) * 0.04;
      camera.lookAt(0, -scrollRatio * 1.5, 0);

      particles.rotation.y = t * 0.025;
      particles.rotation.x = Math.sin(t * 0.08) * 0.05;

      gem1.rotation.x = t * 0.14;
      gem1.rotation.y = t * 0.22;
      gem2.rotation.y = -t * 0.18;
      gem2.rotation.z = t * 0.12;
      gem3.rotation.x = -t * 0.15;
      gem3.rotation.y = t * 0.25;

      renderer.render(scene, camera);
    }
    animate();
  }

  /* =========================================================================
     2. HERO 3D INTERACTIVE PEDESTAL STAGE
     ========================================================================= */
  function initHero3DStage() {
    const showcase = document.getElementById("hero-showcase");
    if (!showcase) return;

    // Inject Enter 3D Showroom CTA + 3D Drag Hint
    if (!document.getElementById("hero-enter-3d-wrap")) {
      const hintBar = document.createElement("div");
      hintBar.id = "hero-enter-3d-wrap";
      hintBar.className = "arp-hero-3d-bar";
      hintBar.innerHTML =
        '<span class="arp-3d-hint">✦ 3D STAGE · DRAG TO ROTATE</span>' +
        '<button type="button" class="arp-showroom-launch-btn" id="hero-open-showroom-btn">✦ ENTER 3D SHOWROOM</button>';
      showcase.appendChild(hintBar);
    }

    if (!hasThree()) return;

    const card = document.getElementById("hero-spotlight-card");
    if (!card) return;

    // Create 3D canvas layer inside hero-showcase behind/around the card meta
    let stageWrap = document.getElementById("arp-hero-3d-stage");
    if (!stageWrap) {
      stageWrap = document.createElement("div");
      stageWrap.id = "arp-hero-3d-stage";
      stageWrap.className = "arp-hero-3d-stage";
      const canvas = document.createElement("canvas");
      canvas.id = "arp-hero-3d-canvas";
      stageWrap.appendChild(canvas);
      showcase.insertBefore(stageWrap, card);
    }

    const canvas = document.getElementById("arp-hero-3d-canvas");
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      stageWrap.remove();
      return;
    }

    const width = stageWrap.clientWidth || 360;
    const height = stageWrap.clientHeight || 320;
    renderer.setPixelRatio(getSafeDPR());
    renderer.setSize(width, height);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 0.9, 6.2);
    camera.lookAt(0, 0.1, 0);

    // Studio lighting
    scene.add(new THREE.AmbientLight(0xfff4df, 0.95));
    const keyLight = new THREE.DirectionalLight(0xffe7b3, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);
    const emeraldRim = new THREE.PointLight(0x1db978, 2.4, 15);
    emeraldRim.position.set(-4, 2, -3);
    scene.add(emeraldRim);
    const goldRim = new THREE.PointLight(0xe5c17b, 2.0, 12);
    goldRim.position.set(4, -1, 3);
    scene.add(goldRim);

    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    const goldMat = createGoldMaterial();
    const emeraldMat = createEmeraldGlassMaterial();

    // Luxury circular pedestal
    const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.85, 0.24, 48), emeraldMat);
    pedBase.position.y = -1.42;
    heroGroup.add(pedBase);

    const pedTrim = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.045, 16, 64), goldMat);
    pedTrim.rotation.x = Math.PI / 2;
    pedTrim.position.y = -1.3;
    heroGroup.add(pedTrim);

    // Orbiting golden halo rings
    const halo1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.022, 12, 80),
      createGoldMaterial({ transparent: true, opacity: 0.75 })
    );
    halo1.rotation.x = Math.PI / 2.4;
    halo1.rotation.y = 0.25;
    heroGroup.add(halo1);

    const halo2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.45, 0.016, 12, 80),
      createGoldMaterial({ transparent: true, opacity: 0.45 })
    );
    halo2.rotation.x = -Math.PI / 2.8;
    halo2.rotation.z = 0.4;
    heroGroup.add(halo2);

    // 3D Product Monolith Plaque
    const plaqueGroup = new THREE.Group();
    plaqueGroup.position.y = 0.15;
    heroGroup.add(plaqueGroup);

    const frameMesh = new THREE.Mesh(new THREE.BoxGeometry(2.18, 2.58, 0.16), goldMat);
    plaqueGroup.add(frameMesh);

    const innerBack = new THREE.Mesh(new THREE.BoxGeometry(2.04, 2.44, 0.19), emeraldMat);
    plaqueGroup.add(innerBack);

    const artMatFront = new THREE.MeshStandardMaterial({
      map: createMonogramTexture("ARPIARES", "CURATED LUXURY"),
      roughness: 0.28,
      metalness: 0.08
    });
    const artMatBack = new THREE.MeshStandardMaterial({
      map: createMonogramTexture("ARPIARES", "SIGNATURE EDITION"),
      roughness: 0.28,
      metalness: 0.08
    });

    const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 2.34), artMatFront);
    frontFace.position.z = 0.102;
    plaqueGroup.add(frontFace);

    const backFace = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 2.34), artMatBack);
    backFace.rotation.y = Math.PI;
    backFace.position.z = -0.102;
    plaqueGroup.add(backFace);

    // Sync texture with current hero spotlight product
    let lastImgSrc = "";
    function syncHeroTexture() {
      const img = card.querySelector(".spotlight-img-wrap img");
      const titleEl = card.querySelector(".spotlight-meta strong");
      const priceEl = card.querySelector(".spotlight-meta span");
      if (titleEl) titleEl.style.setProperty("color", "#fff4df", "important");
      if (priceEl) priceEl.style.setProperty("color", "#edd19a", "important");
      const src = img ? img.getAttribute("src") : "";
      const title = titleEl ? titleEl.textContent : "ARPIARES";
      if (src && src !== lastImgSrc) {
        lastImgSrc = src;
        loadProductTexture(src, title, (tex) => {
          artMatFront.map = tex;
          artMatFront.needsUpdate = true;
          artMatBack.map = tex;
          artMatBack.needsUpdate = true;
        });
      }
    }

    const observer = new MutationObserver(syncHeroTexture);
    observer.observe(card, { childList: true, subtree: true });
    window.addEventListener("arpiares:productsLoaded", () => setTimeout(syncHeroTexture, 80));
    syncHeroTexture();

    // Drag to rotate 360° with inertia
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let rotVelY = 0.006;
    let rotVelX = 0;

    stageWrap.addEventListener("pointerdown", (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      stageWrap.setPointerCapture(e.pointerId);
    });
    stageWrap.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      plaqueGroup.rotation.y += dx * 0.012;
      plaqueGroup.rotation.x = Math.max(-0.45, Math.min(0.45, plaqueGroup.rotation.x + dy * 0.008));
      rotVelY = dx * 0.003;
      rotVelX = dy * 0.002;
    });
    const endDrag = () => { isDragging = false; };
    stageWrap.addEventListener("pointerup", endDrag);
    stageWrap.addEventListener("pointercancel", endDrag);

    window.addEventListener("resize", () => {
      const w = stageWrap.clientWidth || 360;
      const h = stageWrap.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });

    let heroVisible = true;
    observeVisibility(stageWrap, (vis) => { heroVisible = vis; });

    const clock = new THREE.Clock();
    function animateHero() {
      requestAnimationFrame(animateHero);
      if (document.hidden || showroomOpen || !heroVisible) return;

      const t = clock.getElapsedTime();
      if (!isDragging) {
        plaqueGroup.rotation.y += rotVelY;
        rotVelY += (0.0065 - rotVelY) * 0.03;
        plaqueGroup.rotation.x += (0 - plaqueGroup.rotation.x) * 0.04;
      }
      plaqueGroup.position.y = 0.15 + Math.sin(t * 1.8) * 0.09;
      halo1.rotation.z = t * 0.35;
      halo2.rotation.z = -t * 0.25;
      pedBase.rotation.y = t * 0.2;

      renderer.render(scene, camera);
    }
    animateHero();
  }

  /* =========================================================================
     3. FULL-SCREEN 3D VIRTUAL BOUTIQUE SHOWROOM
     ========================================================================= */
  let showroomAPI = null;

  function init3DShowroom() {
    if (document.getElementById("arp-3d-showroom-overlay")) return;

    const overlay = document.createElement("div");
    overlay.id = "arp-3d-showroom-overlay";
    overlay.className = "arp-showroom-overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML =
      '<canvas id="arp-showroom-canvas"></canvas>' +
      '<div class="arp-showroom-top-hud">' +
        '<div class="arp-showroom-brand">' +
          '<span class="brand-mark">A</span>' +
          '<div><strong>ARPIARES 3D BOUTIQUE</strong><small>Drag to Orbit · Click any Pedestal · Scroll to Zoom</small></div>' +
        '</div>' +
        '<div class="arp-showroom-cats" id="arp-showroom-cats"></div>' +
        '<div class="arp-showroom-controls">' +
          '<button type="button" class="arp-sr-cat-pill" id="arp-showroom-tour" title="Auto-glide through boutique">▶ Auto-Tour</button>' +
          '<select id="arp-showroom-mood" aria-label="Lighting mood">' +
            '<option value="emerald">Royal Emerald</option>' +
            '<option value="obsidian">Midnight Obsidian</option>' +
            '<option value="champagne">Champagne Gold</option>' +
          '</select>' +
          '<button type="button" class="arp-showroom-close" id="arp-showroom-close">✕ Exit 3D</button>' +
        '</div>' +
      '</div>' +
      '<div class="arp-showroom-bottom-hud" id="arp-showroom-bottom-hud">' +
        '<button type="button" class="arp-sr-nav" id="arp-sr-prev" aria-label="Previous product">‹</button>' +
        '<div class="arp-sr-card">' +
          '<div class="arp-sr-meta">' +
            '<span class="arp-sr-cat" id="arp-sr-cat">COLLECTION</span>' +
            '<h3 id="arp-sr-title">Select a Piece</h3>' +
            '<p id="arp-sr-desc">Click any illuminated pedestal in the 3D gallery to glide closer.</p>' +
          '</div>' +
          '<div class="arp-sr-actions">' +
            '<strong class="arp-sr-price" id="arp-sr-price">₹0</strong>' +
            '<button type="button" class="arp-sr-btn ghost" id="arp-sr-inspect">✦ Inspect 3D</button>' +
            '<button type="button" class="arp-sr-btn gold" id="arp-sr-add">＋ Add to Bag</button>' +
            '<button type="button" class="arp-sr-btn ghost" id="arp-sr-save">❖</button>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="arp-sr-nav" id="arp-sr-next" aria-label="Next product">›</button>' +
      '</div>';

    document.body.appendChild(overlay);

    let renderer, scene, camera, ringGroup, spotlight, spotCone, floorMesh, ambientLight;
    let pedestals = [];
    let activeProducts = [];
    let focusIndex = 0;
    let selectedCatId = "";
    let initialized = false;
    let autoTour = false;
    let autoTourTimer = null;

    function createMarbleFloorTexture() {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext("2d");
      const g = ctx.createRadialGradient(256, 256, 20, 256, 256, 360);
      g.addColorStop(0, "#0b3828");
      g.addColorStop(1, "#03150e");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = "rgba(229, 193, 123, 0.14)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 18; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * 512, 0);
        ctx.bezierCurveTo(Math.random() * 512, 170, Math.random() * 512, 340, Math.random() * 512, 512);
        ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(4, 4);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function createPriceTagTexture(name, priceText) {
      const c = document.createElement("canvas");
      c.width = 384;
      c.height = 96;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "rgba(4, 24, 17, 0.92)";
      ctx.fillRect(0, 0, 384, 96);
      ctx.strokeStyle = "#e5c17b";
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, 376, 88);
      ctx.fillStyle = "#fff4df";
      ctx.font = "600 22px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(String(name || "ARPIARES").slice(0, 24), 192, 40);
      ctx.fillStyle = "#edd19a";
      ctx.font = "700 24px sans-serif";
      ctx.fillText(String(priceText || ""), 192, 74);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    // Camera orbit state
    let camYawOffset = 0;
    let camPitch = 0.24;
    let camDist = 6.2;
    let targetLookAt = new THREE.Vector3(0, 1.2, 0);
    let targetCamPos = new THREE.Vector3(0, 2.5, 9);

    function setupScene() {
      if (initialized || !hasThree()) return;
      initialized = true;

      const canvas = document.getElementById("arp-showroom-canvas");
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x03160f);
      scene.fog = new THREE.FogExp2(0x03160f, 0.032);

      camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 120);
      camera.position.set(0, 3, 12);

      ambientLight = new THREE.AmbientLight(0xfff4df, 0.85);
      scene.add(ambientLight);

      const topLight = new THREE.DirectionalLight(0xffe7b3, 1.5);
      topLight.position.set(6, 18, 8);
      scene.add(topLight);

      spotlight = new THREE.PointLight(0xe5c17b, 4.5, 24);
      spotlight.position.set(0, 5.8, 0);
      scene.add(spotlight);

      // Volumetric spotlight beam cone over focused pedestal
      spotCone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 2.2, 6.2, 32, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xe5c17b,
          transparent: true,
          opacity: 0.09,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      spotCone.position.set(0, 3.1, 0);
      scene.add(spotCone);

      // Architectural luxury marble floor
      const floorGeo = new THREE.CircleGeometry(28, 64);
      const floorMat = new THREE.MeshStandardMaterial({
        map: createMarbleFloorTexture(),
        color: 0xffffff,
        metalness: 0.65,
        roughness: 0.24
      });
      floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.position.y = -0.02;
      scene.add(floorMesh);

      // Architectural Boutique Columns around the perimeter
      const colMat = createEmeraldGlassMaterial();
      const capMat = createGoldMaterial();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const cx = Math.sin(a) * 21.5;
        const cz = Math.cos(a) * 21.5;
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 9.5, 20), colMat);
        pillar.position.set(cx, 4.75, cz);
        scene.add(pillar);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.45, 0.35, 20), capMat);
        cap.position.set(cx, 9.5, cz);
        scene.add(cap);
      }
      const crownRing = new THREE.Mesh(new THREE.TorusGeometry(21.5, 0.08, 12, 96), capMat);
      crownRing.rotation.x = Math.PI / 2;
      crownRing.position.y = 9.65;
      scene.add(crownRing);

      // Concentric gold floor inlay rings
      [4.5, 9.5, 14.5, 19.5].forEach((r) => {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(r - 0.03, r + 0.03, 96),
          new THREE.MeshBasicMaterial({ color: 0xd4af6a, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.01;
        scene.add(ring);
      });

      // Centerpiece floating monolith
      const centerCore = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.9, 0),
        createGoldMaterial({ wireframe: true, transparent: true, opacity: 0.55 })
      );
      centerCore.position.set(0, 2.4, 0);
      scene.add(centerCore);

      // Floating gold dust
      const dustPos = new Float32Array(260 * 3);
      for (let i = 0; i < 260; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * 38;
        dustPos[i * 3 + 1] = Math.random() * 11 + 0.5;
        dustPos[i * 3 + 2] = (Math.random() - 0.5) * 38;
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
      const dust = new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({ color: 0xe5c17b, size: 0.07, transparent: true, opacity: 0.6 })
      );
      scene.add(dust);

      ringGroup = new THREE.Group();
      scene.add(ringGroup);

      // Pointer drag & click raycasting
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let dragging = false;
      let movedDist = 0;
      let lastX = 0;
      let lastY = 0;

      canvas.addEventListener("pointerdown", (e) => {
        dragging = true;
        movedDist = 0;
        lastX = e.clientX;
        lastY = e.clientY;
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        movedDist += Math.abs(dx) + Math.abs(dy);
        lastX = e.clientX;
        lastY = e.clientY;
        camYawOffset -= dx * 0.006;
        camPitch = Math.max(0.05, Math.min(0.65, camPitch + dy * 0.004));
      });
      canvas.addEventListener("pointerup", (e) => {
        if (!dragging) return;
        dragging = false;
        if (movedDist < 8 && pedestals.length) {
          pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
          pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
          raycaster.setFromCamera(pointer, camera);
          const hits = raycaster.intersectObjects(ringGroup.children, true);
          if (hits.length) {
            let obj = hits[0].object;
            while (obj && obj.userData.pedestalIndex === undefined && obj.parent) {
              obj = obj.parent;
            }
            if (obj && obj.userData.pedestalIndex !== undefined) {
              focusPedestal(obj.userData.pedestalIndex);
            }
          }
        }
      });

      canvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        camDist = Math.max(3.6, Math.min(11.5, camDist + e.deltaY * 0.005));
      }, { passive: false });

      window.addEventListener("resize", () => {
        if (!renderer) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      const clock = new THREE.Clock();
      function renderShowroom() {
        requestAnimationFrame(renderShowroom);
        if (!showroomOpen || document.hidden) return;

        const t = clock.getElapsedTime();
        centerCore.rotation.y = t * 0.45;
        centerCore.rotation.x = Math.sin(t * 0.5) * 0.25;
        dust.rotation.y = t * 0.015;

        pedestals.forEach((ped, idx) => {
          const isFocus = idx === focusIndex;
          ped.plaque.position.y = 2.05 + Math.sin(t * 1.8 + idx) * 0.08 + (isFocus ? 0.14 : 0);
          if (isFocus) {
            ped.plaque.rotation.y = ped.baseFacing + Math.sin(t * 0.8) * 0.18;
            ped.halo.scale.setScalar(1 + Math.sin(t * 3) * 0.04);
          } else {
            ped.plaque.rotation.y = ped.baseFacing;
          }
        });

        // Smooth camera fly-to focused pedestal
        if (pedestals[focusIndex]) {
          const p = pedestals[focusIndex];
          const angle = p.angle + camYawOffset;
          const desiredX = p.pos.x + Math.sin(angle) * camDist;
          const desiredZ = p.pos.z + Math.cos(angle) * camDist;
          const desiredY = 1.65 + camPitch * 4.5;

          targetCamPos.set(desiredX, desiredY, desiredZ);
          targetLookAt.set(p.pos.x, 1.85, p.pos.z);
        }

        camera.position.lerp(targetCamPos, 0.075);
        camera.lookAt(targetLookAt);
        if (pedestals[focusIndex]) {
          const targetSpot = new THREE.Vector3(pedestals[focusIndex].pos.x, 5.5, pedestals[focusIndex].pos.z);
          spotlight.position.lerp(targetSpot, 0.08);
          if (spotCone) {
            spotCone.position.lerp(new THREE.Vector3(pedestals[focusIndex].pos.x, 3.1, pedestals[focusIndex].pos.z), 0.08);
          }
        }

        renderer.render(scene, camera);
      }
      renderShowroom();
    }

    function buildPedestals(products) {
      if (!ringGroup) return;
      while (ringGroup.children.length) {
        ringGroup.remove(ringGroup.children[0]);
      }
      pedestals = [];
      activeProducts = products.slice(0, 16);
      if (!activeProducts.length) return;

      const count = activeProducts.length;
      const radius = Math.max(6.5, count * 0.88);
      const goldMat = createGoldMaterial();
      const emeraldMat = createEmeraldGlassMaterial();

      activeProducts.forEach((p, idx) => {
        const angle = (idx / count) * Math.PI * 2;
        const x = Math.sin(angle) * radius;
        const z = Math.cos(angle) * radius;

        const group = new THREE.Group();
        group.position.set(x, 0, z);
        group.userData.pedestalIndex = idx;

        // Pedestal column
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.95, 32), emeraldMat);
        col.position.y = 0.475;
        group.add(col);

        const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.04, 12, 48), goldMat);
        topRing.rotation.x = Math.PI / 2;
        topRing.position.y = 0.96;
        group.add(topRing);

        const halo = new THREE.Mesh(
          new THREE.RingGeometry(1.18, 1.26, 48),
          new THREE.MeshBasicMaterial({ color: 0xe5c17b, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
        );
        halo.rotation.x = -Math.PI / 2;
        halo.position.y = 0.03;
        group.add(halo);

        // Product 3D plaque
        const plaque = new THREE.Group();
        plaque.position.y = 2.05;
        const baseFacing = angle;
        plaque.rotation.y = baseFacing;

        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.66, 2.04, 0.12), goldMat);
        plaque.add(frame);

        const imgSrc = (Array.isArray(p.images) && p.images.at(0)) || p.imageUrl || "";
        const tex = loadProductTexture(imgSrc, p.name, (loaded) => {
          frontMat.map = loaded;
          frontMat.needsUpdate = true;
          backMat.map = loaded;
          backMat.needsUpdate = true;
        });

        const frontMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25, metalness: 0.08 });
        const backMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.25, metalness: 0.08 });

        const front = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.88), frontMat);
        front.position.z = 0.068;
        plaque.add(front);

        const back = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.88), backMat);
        back.rotation.y = Math.PI;
        back.position.z = -0.068;
        plaque.add(back);

        // Floating 3D Price & Title Tag above the plaque
        const tagPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(1.55, 0.39),
          new THREE.MeshBasicMaterial({ map: createPriceTagTexture(p.name, formatMoney(p.price)), transparent: true, side: THREE.DoubleSide })
        );
        tagPlane.position.y = 1.32;
        plaque.add(tagPlane);

        group.add(plaque);
        ringGroup.add(group);

        pedestals.push({
          group,
          plaque,
          halo,
          angle,
          baseFacing,
          pos: new THREE.Vector3(x, 0, z),
          product: p
        });
      });

      focusIndex = 0;
      updateShowroomHUD();
    }

    function focusPedestal(idx) {
      if (!pedestals.length) return;
      focusIndex = ((idx % pedestals.length) + pedestals.length) % pedestals.length;
      camYawOffset = 0;
      updateShowroomHUD();
    }

    function updateShowroomHUD() {
      const p = activeProducts[focusIndex];
      if (!p) return;
      const catEl = document.getElementById("arp-sr-cat");
      const titleEl = document.getElementById("arp-sr-title");
      const descEl = document.getElementById("arp-sr-desc");
      const priceEl = document.getElementById("arp-sr-price");
      const addBtn = document.getElementById("arp-sr-add");
      const saveBtn = document.getElementById("arp-sr-save");

      if (catEl) catEl.textContent = (p.categoryId?.name || "ARPIARES COLLECTION").toUpperCase();
      if (titleEl) titleEl.textContent = p.name;
      if (descEl) descEl.textContent = (p.description || "").slice(0, 110) + ((p.description || "").length > 110 ? "…" : "");
      if (priceEl) priceEl.textContent = formatMoney(p.price);

      if (addBtn) {
        addBtn.disabled = p.stock < 1;
        addBtn.textContent = p.stock < 1 ? "Out of Stock" : "＋ Add to Bag";
      }
      if (saveBtn) {
        const saved = getStore()?.getSavedIds?.().includes(String(p._id));
        saveBtn.classList.toggle("saved", Boolean(saved));
      }
    }

    function renderShowroomCategories() {
      const box = document.getElementById("arp-showroom-cats");
      if (!box) return;
      const cats = getStore()?.getCategories?.() || [];
      box.innerHTML =
        '<button type="button" class="arp-sr-cat-pill ' + (!selectedCatId ? "active" : "") + '" data-sr-cat="">All</button>' +
        cats.map(c =>
          '<button type="button" class="arp-sr-cat-pill ' + (String(c._id) === selectedCatId ? "active" : "") + '" data-sr-cat="' + escapeHTML(c._id) + '">' + escapeHTML(c.name) + '</button>'
        ).join("");
    }

    function openShowroom(targetProductId = null) {
      if (!hasThree()) {
        alert("3D Showroom requires WebGL/Three.js.");
        return;
      }
      setupScene();
      showroomOpen = true;
      overlay.classList.add("open");
      overlay.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";

      renderShowroomCategories();
      const all = getStore()?.getProducts?.() || [];
      const filtered = selectedCatId
        ? all.filter(p => String(p.categoryId?._id || p.categoryId || "") === selectedCatId)
        : all;
      buildPedestals(filtered.length ? filtered : all);

      if (targetProductId) {
        const idx = activeProducts.findIndex(p => String(p._id) === String(targetProductId));
        if (idx >= 0) focusPedestal(idx);
      }
    }

    function closeShowroom() {
      showroomOpen = false;
      overlay.classList.remove("open");
      overlay.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    // Lighting mood switcher
    document.getElementById("arp-showroom-mood")?.addEventListener("change", (e) => {
      if (!scene) return;
      const mood = e.target.value;
      if (mood === "emerald") {
        scene.background.setHex(0x03160f);
        scene.fog.color.setHex(0x03160f);
        floorMesh.material.color.setHex(0x052117);
        spotlight.color.setHex(0xe5c17b);
      } else if (mood === "obsidian") {
        scene.background.setHex(0x07080c);
        scene.fog.color.setHex(0x07080c);
        floorMesh.material.color.setHex(0x10131a);
        spotlight.color.setHex(0x9be7ff);
      } else {
        scene.background.setHex(0x1f1910);
        scene.fog.color.setHex(0x1f1910);
        floorMesh.material.color.setHex(0x2b2215);
        spotlight.color.setHex(0xfff0c8);
      }
    });

    document.getElementById("arp-showroom-close")?.addEventListener("click", () => {
      autoTour = false;
      if (autoTourTimer) clearInterval(autoTourTimer);
      closeShowroom();
    });
    document.getElementById("arp-showroom-tour")?.addEventListener("click", (e) => {
      autoTour = !autoTour;
      e.currentTarget.classList.toggle("active", autoTour);
      e.currentTarget.textContent = autoTour ? "⏸ Pause Tour" : "▶ Auto-Tour";
      if (autoTourTimer) clearInterval(autoTourTimer);
      if (autoTour) {
        autoTourTimer = setInterval(() => {
          if (showroomOpen && pedestals.length > 1) focusPedestal(focusIndex + 1);
        }, 3400);
      }
    });
    document.getElementById("arp-sr-prev")?.addEventListener("click", () => focusPedestal(focusIndex - 1));
    document.getElementById("arp-sr-next")?.addEventListener("click", () => focusPedestal(focusIndex + 1));

    document.getElementById("arp-sr-add")?.addEventListener("click", async () => {
      const p = activeProducts[focusIndex];
      if (p && getStore()?.addToCart) await getStore().addToCart(p._id);
    });
    document.getElementById("arp-sr-save")?.addEventListener("click", () => {
      const p = activeProducts[focusIndex];
      if (p && getStore()?.toggleSavedProduct) {
        getStore().toggleSavedProduct(p._id);
        updateShowroomHUD();
      }
    });
    document.getElementById("arp-sr-inspect")?.addEventListener("click", () => {
      const p = activeProducts[focusIndex];
      if (p && getStore()?.showProduct) {
        closeShowroom();
        getStore().showProduct(p._id);
      }
    });

    overlay.addEventListener("click", (e) => {
      const catBtn = e.target.closest("[data-sr-cat]");
      if (catBtn) {
        selectedCatId = catBtn.dataset.srCat || "";
        renderShowroomCategories();
        const all = getStore()?.getProducts?.() || [];
        const filtered = selectedCatId
          ? all.filter(p => String(p.categoryId?._id || p.categoryId || "") === selectedCatId)
          : all;
        buildPedestals(filtered);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (!showroomOpen) return;
      if (e.key === "Escape") closeShowroom();
      if (e.key === "ArrowLeft") focusPedestal(focusIndex - 1);
      if (e.key === "ArrowRight") focusPedestal(focusIndex + 1);
    });

    showroomAPI = { openShowroom, closeShowroom };

    // Wire all launch buttons
    document.addEventListener("click", (e) => {
      if (e.target.closest("#hero-open-showroom-btn") || e.target.closest("#header-open-showroom-btn")) {
        openShowroom();
      }
      const card3d = e.target.closest("[data-open-3d]");
      if (card3d) {
        e.stopPropagation();
        openShowroom(card3d.dataset.open3d);
      }
    });
  }

  /* =========================================================================
     4. 3D MULTI-ANGLE PRODUCT INSPECTOR IN PRODUCT MODAL
     ========================================================================= */
  let activeInspectorCleanup = null;

  function init3DModalInspector() {
    window.addEventListener("arpiares:productOpened", (e) => {
      if (activeInspectorCleanup) {
        activeInspectorCleanup();
        activeInspectorCleanup = null;
      }

      const detail = document.getElementById("product-detail");
      if (!detail || !hasThree()) return;

      const { product, gallery } = e.detail || {};
      const mediaCol = detail.querySelector(".detail-layout > div:first-child");
      if (!mediaCol) return;

      // Add mode switcher bar
      const switcher = document.createElement("div");
      switcher.className = "arp-modal-3d-tabs";
      switcher.innerHTML =
        '<button type="button" class="arp-m3d-tab active" data-m3d-mode="photo">◫ Photo Gallery</button>' +
        '<button type="button" class="arp-m3d-tab" data-m3d-mode="3d">✦ 3D Turntable</button>';
      mediaCol.prepend(switcher);

      const stage = document.createElement("div");
      stage.className = "arp-modal-3d-stage hidden";
      stage.innerHTML =
        '<canvas id="arp-modal-3d-canvas"></canvas>' +
        '<div class="arp-modal-3d-bar">' +
          '<span>Drag to rotate 360°</span>' +
          '<button type="button" id="arp-m3d-spin-toggle" class="active">Auto-Spin</button>' +
        '</div>';
      mediaCol.insertBefore(stage, switcher.nextSibling);

      const detailImgBox = mediaCol.querySelector(".detail-image");
      const thumbsBox = mediaCol.querySelector(".detail-thumbs");

      let animId = null;
      let renderer = null;
      let inspectorStarted = false;

      function startModal3D() {
        if (inspectorStarted) return;
        inspectorStarted = true;

        const canvas = document.getElementById("arp-modal-3d-canvas");
        const w = stage.clientWidth || 360;
        const h = stage.clientHeight || 340;
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 50);
        camera.position.set(0, 0.7, 5.1);
        camera.lookAt(0, 0, 0);

        scene.add(new THREE.AmbientLight(0xfff4df, 1.0));
        const dir = new THREE.DirectionalLight(0xffe7b3, 2.0);
        dir.position.set(4, 6, 5);
        scene.add(dir);
        const rim = new THREE.PointLight(0x16805c, 2.2, 12);
        rim.position.set(-4, 1, -3);
        scene.add(rim);

        const goldMat = createGoldMaterial();
        const emeraldMat = createEmeraldGlassMaterial();

        // Turntable base
        const turntable = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.65, 0.18, 48), emeraldMat);
        turntable.position.y = -1.35;
        scene.add(turntable);
        const trim = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.035, 12, 64), goldMat);
        trim.rotation.x = Math.PI / 2;
        trim.position.y = -1.26;
        scene.add(trim);

        // Multi-angle 3D showcase prism/cube
        const imgs = Array.isArray(gallery) && gallery.length ? gallery : [];
        const faceMats = [0, 1, 2, 3, 4, 5].map((i) => {
          const url = imgs.length ? imgs[i % imgs.length] : "";
          const mat = new THREE.MeshStandardMaterial({
            map: createMonogramTexture(product?.name || "ARPIARES", "ANGLE " + (i + 1)),
            roughness: 0.25,
            metalness: 0.1
          });
          if (url) {
            loadProductTexture(url, product?.name, (tex) => {
              mat.map = tex;
              mat.needsUpdate = true;
            });
          }
          return mat;
        });
        // Top & bottom metallic gold caps
        faceMats[2] = goldMat;
        faceMats[3] = goldMat;

        const cube = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.05, 1.85), faceMats);
        cube.position.y = 0.05;
        scene.add(cube);

        // Drag interaction
        let dragging = false;
        let autoSpin = true;
        let px = 0;
        let py = 0;

        const spinBtn = document.getElementById("arp-m3d-spin-toggle");
        spinBtn?.addEventListener("click", () => {
          autoSpin = !autoSpin;
          spinBtn.classList.toggle("active", autoSpin);
        });

        canvas.addEventListener("pointerdown", (ev) => {
          dragging = true;
          px = ev.clientX;
          py = ev.clientY;
        });
        window.addEventListener("pointermove", (ev) => {
          if (!dragging) return;
          const dx = ev.clientX - px;
          const dy = ev.clientY - py;
          px = ev.clientX;
          py = ev.clientY;
          cube.rotation.y += dx * 0.012;
          cube.rotation.x = Math.max(-0.8, Math.min(0.8, cube.rotation.x + dy * 0.01));
        });
        window.addEventListener("pointerup", () => { dragging = false; });

        const clock = new THREE.Clock();
        function loop() {
          animId = requestAnimationFrame(loop);
          const t = clock.getElapsedTime();
          if (autoSpin && !dragging) {
            cube.rotation.y += 0.01;
          }
          cube.position.y = 0.05 + Math.sin(t * 2) * 0.06;
          turntable.rotation.y = t * 0.25;
          renderer.render(scene, camera);
        }
        loop();
      }

      switcher.addEventListener("click", (ev) => {
        const btn = ev.target.closest("[data-m3d-mode]");
        if (!btn) return;
        const mode = btn.dataset.m3dMode;
        switcher.querySelectorAll(".arp-m3d-tab").forEach(b => b.classList.toggle("active", b === btn));
        if (mode === "3d") {
          detailImgBox?.classList.add("hidden");
          thumbsBox?.classList.add("hidden");
          stage.classList.remove("hidden");
          startModal3D();
        } else {
          detailImgBox?.classList.remove("hidden");
          thumbsBox?.classList.remove("hidden");
          stage.classList.add("hidden");
        }
      });

      activeInspectorCleanup = () => {
        if (animId) cancelAnimationFrame(animId);
        if (renderer) renderer.dispose();
      };
    });
  }

  /* =========================================================================
     5. 3D SPATIAL PRODUCT CARDS (CURSOR TILT + HOLOGRAPHIC GLARE + 3D BADGE)
     ========================================================================= */
  function enhanceProductCards() {
    document.querySelectorAll("#product-grid .product-card").forEach((card) => {
      if (card.dataset.arp3dBound) return;
      card.dataset.arp3dBound = "1";
      card.classList.add("arp-spatial-card");

      // Add quick 3D Showroom button on card image
      const imgWrap = card.querySelector(".product-image");
      const viewId = imgWrap?.dataset?.view;
      if (imgWrap && viewId && !imgWrap.querySelector("[data-open-3d]")) {
        const btn3d = document.createElement("button");
        btn3d.type = "button";
        btn3d.className = "arp-card-3d-btn";
        btn3d.dataset.open3d = viewId;
        btn3d.title = "View in 3D Showroom";
        btn3d.textContent = "✦ 3D";
        imgWrap.appendChild(btn3d);
      }

      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - y) * 11;
        const ry = (x - 0.5) * 13;
        card.style.setProperty("--rx", rx.toFixed(2) + "deg");
        card.style.setProperty("--ry", ry.toFixed(2) + "deg");
        card.style.setProperty("--glare-x", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--glare-y", (y * 100).toFixed(1) + "%");
      });

      card.addEventListener("mouseleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  function init3DProductCards() {
    enhanceProductCards();
    window.addEventListener("arpiares:productsRendered", enhanceProductCards);
  }

  /* =========================================================================
     6. REAL CIRCULAR GOLD-RIMMED FAVICON & 3D 360° WELCOME CREST MEDALLION
     ========================================================================= */
  function updateRealCircularFavicon() {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const size = 128;
        const c = document.createElement("canvas");
        c.width = size;
        c.height = size;
        const ctx = c.getContext("2d");

        // Circular clip
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        // Zoom 1.32x so the ornate gold crest fills the browser tab icon cleanly
        const zoom = 1.32;
        const drawSize = size * zoom;
        const offset = (size - drawSize) / 2;
        ctx.drawImage(img, offset, offset, drawSize, drawSize);

        // Metallic 3D gold bevel ring
        const grad = ctx.createLinearGradient(0, 0, size, size);
        grad.addColorStop(0, "#fff2c6");
        grad.addColorStop(0.5, "#d4af6a");
        grad.addColorStop(1, "#8f6520");
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
        ctx.lineWidth = 7;
        ctx.strokeStyle = grad;
        ctx.stroke();

        const pngUrl = c.toDataURL("image/png");
        let link = document.querySelector('link[rel="icon"]');
        if (!link) {
          link = document.createElement("link");
          link.rel = "icon";
          document.head.appendChild(link);
        }
        link.type = "image/png";
        link.href = pngUrl;
      } catch {}
    };
    img.src = "images/arpiares-logo.jpg?v=3";
  }

  function initWelcome3DCrest() {
    if (!hasThree()) return;
    const splash = document.getElementById("arp-welcome-splash");
    const wrap = splash?.querySelector(".arp-crest-orbit-wrap");
    if (!splash || !wrap || document.getElementById("arp-welcome-3d-canvas")) return;

    const oldMono = wrap.querySelector(".arp-welcome-monogram");
    const oldRing = wrap.querySelector(".arp-crest-ring");
    if (oldMono) oldMono.style.display = "none";
    if (oldRing) oldRing.style.display = "none";

    const canvas = document.createElement("canvas");
    canvas.id = "arp-welcome-3d-canvas";
    wrap.appendChild(canvas);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      if (oldMono) oldMono.style.display = "";
      if (oldRing) oldRing.style.display = "";
      canvas.remove();
      return;
    }

    const size = 170;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
    camera.position.set(0, 0.35, 5.2);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xfff4df, 1.1));
    const key = new THREE.DirectionalLight(0xffe7b3, 2.6);
    key.position.set(3, 5, 5);
    scene.add(key);
    const rim1 = new THREE.PointLight(0xe5c17b, 2.8, 12);
    rim1.position.set(-4, 2, 3);
    scene.add(rim1);
    const rim2 = new THREE.PointLight(0x1db978, 2.2, 12);
    rim2.position.set(4, -2, -2);
    scene.add(rim2);

    const goldMat = createGoldMaterial({ metalness: 0.92, roughness: 0.16 });
    const medallionGroup = new THREE.Group();
    scene.add(medallionGroup);

    const faceTex = loadProductTexture("images/arpiares-logo.jpg?v=3", "ARPIARES", (tex) => {
      tex.center.set(0.5, 0.5);
      tex.repeat.set(0.84, 0.84);
      frontMat.map = tex;
      frontMat.needsUpdate = true;
      backMat.map = tex;
      backMat.needsUpdate = true;
    });
    const frontMat = new THREE.MeshStandardMaterial({ map: faceTex, metalness: 0.28, roughness: 0.22 });
    const backMat = new THREE.MeshStandardMaterial({ map: faceTex, metalness: 0.28, roughness: 0.22 });

    // 3D Gold Medallion Coin (metallic rim + upright front/back faces)
    const coinRim = new THREE.Mesh(
      new THREE.CylinderGeometry(1.22, 1.22, 0.2, 64, 1, true),
      goldMat
    );
    coinRim.rotation.x = Math.PI / 2;
    medallionGroup.add(coinRim);

    const frontFace = new THREE.Mesh(new THREE.CircleGeometry(1.22, 64), frontMat);
    frontFace.position.z = 0.102;
    medallionGroup.add(frontFace);

    const backFace = new THREE.Mesh(new THREE.CircleGeometry(1.22, 64), backMat);
    backFace.rotation.y = Math.PI;
    backFace.position.z = -0.102;
    medallionGroup.add(backFace);

    // Beveled outer gold torus rim
    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.06, 16, 72), goldMat);
    medallionGroup.add(outerRim);

    // Dual counter-rotating orbital 3D rings
    const orbit1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.56, 0.024, 12, 80),
      createGoldMaterial({ transparent: true, opacity: 0.82 })
    );
    orbit1.rotation.x = Math.PI / 3;
    orbit1.rotation.y = 0.4;
    scene.add(orbit1);

    const orbit2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.72, 0.018, 12, 80),
      createGoldMaterial({ transparent: true, opacity: 0.48 })
    );
    orbit2.rotation.x = -Math.PI / 3.2;
    orbit2.rotation.z = 0.5;
    scene.add(orbit2);

    let dragging = false;
    let px = 0;
    let velY = 0.022;
    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      px = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - px;
      px = e.clientX;
      medallionGroup.rotation.y += dx * 0.02;
      velY = dx * 0.005;
    });
    const stopDrag = () => { dragging = false; };
    canvas.addEventListener("pointerup", stopDrag);
    canvas.addEventListener("pointercancel", stopDrag);

    const clock = new THREE.Clock();
    function loop() {
      if (!document.body.contains(splash) || splash.classList.contains("fade-out")) {
        renderer.dispose();
        return;
      }
      requestAnimationFrame(loop);
      const t = clock.getElapsedTime();
      if (!dragging) {
        medallionGroup.rotation.y += velY;
        velY += (0.022 - velY) * 0.03;
      }
      medallionGroup.rotation.x = Math.sin(t * 1.4) * 0.14;
      medallionGroup.position.y = Math.sin(t * 2.1) * 0.06;
      orbit1.rotation.z = t * 0.65;
      orbit2.rotation.z = -t * 0.45;
      renderer.render(scene, camera);
    }
    loop();
  }

  /* =========================================================================
     7. FULL-SCREEN 3D GOD OF WAR BATTLE REALM (ARES CONQUERS EVERY BATTLE)
     ========================================================================= */
  function initAresWarRealm() {
    if (document.getElementById("arp-3d-war-overlay")) return;

    const CHAPTERS = [
      {
        num: "I. Olympus Storm",
        title: "Chapter I · Bane of the Giants",
        quote: "When the earth-born Giants stormed Mount Olympus, the heavens trembled under the fury of Mimas—a monster forged of stone and fire.",
        defeated: 0,
        atSec: 0
      },
      {
        num: "II. Scarred Field",
        title: "Chapter II · The Scarred Battlefield",
        quote: "No mortal blade could pierce his hide. Even the gods faltered before his wrath.",
        defeated: 2,
        atSec: 9.5
      },
      {
        num: "III. Ares Arrives",
        title: "Chapter III · Ares Steps Forward",
        quote: "Until Ares stepped onto the front lines—not with strategy, not with mercy, but with pure, unbridled bloodlust.",
        defeated: 4,
        atSec: 17
      },
      {
        num: "IV. Fatal Charge",
        title: "Chapter IV · Through Roaring Flames",
        quote: "Through roaring flames and shattering earth, the God of War charged headfirst into the titan's path, driving his bronze spear straight through the giant's heart.",
        defeated: 6,
        atSec: 26
      },
      {
        num: "V. Victory",
        title: "Chapter V · Sovereign Victory",
        quote: "Mimas fell. Olympus stood. And the battlefield remembered why all fear the name of Ares.",
        defeated: 8,
        atSec: 36
      }
    ];

    const overlay = document.createElement("div");
    overlay.id = "arp-3d-war-overlay";
    overlay.className = "arp-war-overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML =
      '<canvas id="arp-war-canvas"></canvas>' +
      '<audio id="arp-war-audio" src="audio/ares-narration.mp3" preload="auto"></audio>' +
      '<div class="arp-war-top-hud">' +
        '<div class="arp-showroom-brand">' +
          '<span class="brand-mark" style="padding:0;overflow:hidden;"><img src="images/arpiares-logo.jpg" alt="ARPIARES" style="width:100%;height:100%;object-fit:cover;display:block;"></span>' +
          '<div><strong>ARES 3D WAR REALM · BANE OF THE GIANTS</strong><small>ARPIARES Emerald &amp; Gold Edition · Drag to Orbit · Scroll to Zoom</small></div>' +
        '</div>' +
        '<div class="arp-showroom-controls">' +
          '<button type="button" class="arp-sr-cat-pill" id="arp-war-voice">🔊 Play Story w/ Voice</button>' +
          '<button type="button" class="arp-sr-cat-pill" id="arp-war-auto">▶ Auto-Conquer</button>' +
          '<button type="button" class="arp-showroom-close" id="arp-war-close">✕ Exit War Realm</button>' +
        '</div>' +
      '</div>' +
      '<div class="arp-war-bottom-hud">' +
        '<div style="flex:1;min-width:240px;">' +
          '<span class="arp-sr-cat" id="arp-war-ch-label" style="color:#f59e0b;">CHAPTER I · THE AWAKENING</span>' +
          '<h3 id="arp-war-ch-title" style="margin:4px 0;font:700 20px/1.2 \'Playfair Display\',serif;color:#fff4df;">Chapter I · The Awakening</h3>' +
          '<p id="arp-war-ch-quote" style="margin:0;font:400 13px/1.45 \'DM Sans\',sans-serif;color:rgba(255,244,223,0.82);"></p>' +
          '<div class="arp-war-chapters" id="arp-war-chapters">' +
            CHAPTERS.map((c, idx) =>
              '<button type="button" class="arp-war-ch-pill ' + (idx === 0 ? "active" : "") + '" data-war-ch="' + idx + '">' + c.num + '</button>'
            ).join("") +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">' +
          '<button type="button" class="arp-war-launch-btn" id="arp-war-strike">⚔️ STRIKE / NEXT BATTLE</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);

    let warOpen = false;
    let initialized = false;
    let renderer, scene, camera, aresGroup, bladeL, bladeR, shockwave, fireLight, embers;
    let enemies = [];
    let currentChapter = 0;
    let strikeAnim = 0;
    let camShake = 0;
    let autoConquer = false;
    let autoTimer = null;
    let yaw = 0.35;
    let pitch = 0.28;
    let dist = 13.5;

    function updateWarHUD() {
      const ch = CHAPTERS[currentChapter];
      const lbl = document.getElementById("arp-war-ch-label");
      const ttl = document.getElementById("arp-war-ch-title");
      const qt = document.getElementById("arp-war-ch-quote");
      if (lbl) lbl.textContent = "BATTLE PROGRESS · " + ch.defeated + " / 8 TITANS CONQUERED";
      if (ttl) ttl.textContent = ch.title;
      if (qt) qt.textContent = "“" + ch.quote + "”";
      document.querySelectorAll("[data-war-ch]").forEach((b) => {
        b.classList.toggle("active", Number(b.dataset.warCh) === currentChapter);
      });
    }

    function setChapter(idx) {
      currentChapter = ((idx % CHAPTERS.length) + CHAPTERS.length) % CHAPTERS.length;
      strikeAnim = 1.0;
      camShake = 0.45;
      if (shockwave) {
        shockwave.scale.set(0.2, 0.2, 0.2);
        shockwave.material.opacity = 0.95;
      }
      updateWarHUD();
    }

    function setupWarScene() {
      if (initialized || !hasThree()) return;
      initialized = true;

      const canvas = document.getElementById("arp-war-canvas");
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x03140e);
      scene.fog = new THREE.FogExp2(0x03140e, 0.022);

      camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 140);

      scene.add(new THREE.AmbientLight(0xffe7c2, 0.65));
      const sun = new THREE.DirectionalLight(0xffb454, 1.8);
      sun.position.set(8, 16, 10);
      scene.add(sun);

      fireLight = new THREE.PointLight(0xff4d1a, 5.0, 26);
      fireLight.position.set(0, 4.5, 0);
      scene.add(fireLight);

      const emeraldRim = new THREE.PointLight(0x16805c, 2.2, 24);
      emeraldRim.position.set(-8, 3, -8);
      scene.add(emeraldRim);

      const goldMat = createGoldMaterial({ metalness: 0.9, roughness: 0.18 });
      const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x151518, metalness: 0.75, roughness: 0.3 });
      const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, emissive: 0x7f1d1d, emissiveIntensity: 0.8, metalness: 0.5, roughness: 0.25 });

      // Cracked Basalt & Emerald Arena Floor
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(26, 64),
        new THREE.MeshStandardMaterial({ color: 0x052117, metalness: 0.62, roughness: 0.34 })
      );
      floor.rotation.x = -Math.PI / 2;
      scene.add(floor);

      // Molten Gold & Crimson Rune Rings
      [3.5, 6.8, 10.5, 16].forEach((r, idx) => {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(r - 0.05, r + 0.05, 96),
          new THREE.MeshBasicMaterial({
            color: idx % 2 === 0 ? 0xe5a93b : 0xdc2626,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.5
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.02;
        scene.add(ring);
      });

      // Expanding Shockwave Ring
      shockwave = new THREE.Mesh(
        new THREE.RingGeometry(0.8, 1.25, 64),
        new THREE.MeshBasicMaterial({ color: 0xffb74d, side: THREE.DoubleSide, transparent: true, opacity: 0 })
      );
      shockwave.rotation.x = -Math.PI / 2;
      shockwave.position.y = 0.06;
      scene.add(shockwave);

      // 10 Colosseum Monolith Pillars with Flaming Braziers
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const px = Math.sin(a) * 16.5;
        const pz = Math.cos(a) * 16.5;
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 8.5, 1.1), obsidianMat);
        pillar.position.set(px, 4.25, pz);
        pillar.lookAt(0, 4.25, 0);
        scene.add(pillar);

        const brazier = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), crimsonMat);
        brazier.position.set(px, 8.95, pz);
        scene.add(brazier);
      }

      // Central War Dais
      const dais = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.7, 0.45, 48), obsidianMat);
      dais.position.y = 0.22;
      scene.add(dais);
      const daisRim = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.06, 12, 64), goldMat);
      daisRim.rotation.x = Math.PI / 2;
      daisRim.position.y = 0.46;
      scene.add(daisRim);

      // ARES CHAMPION 3D FIGURE
      aresGroup = new THREE.Group();
      aresGroup.position.y = 0.45;
      scene.add(aresGroup);

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.48, 1.9, 8), obsidianMat);
      torso.position.y = 1.65;
      aresGroup.add(torso);

      const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), crimsonMat);
      chestCore.position.set(0, 1.85, 0.55);
      aresGroup.add(chestCore);

      // Armored Pauldrons
      [-0.85, 0.85].forEach((x) => {
        const pauldron = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.7, 6), goldMat);
        pauldron.position.set(x, 2.45, 0);
        pauldron.rotation.z = x < 0 ? 0.5 : -0.5;
        aresGroup.add(pauldron);
      });

      // Horned Spartan War Helm
      const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.65, 16), goldMat);
      helm.position.y = 3.0;
      aresGroup.add(helm);

      const crestPlume = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.75), crimsonMat);
      crestPlume.position.set(0, 3.45, -0.05);
      aresGroup.add(crestPlume);

      // Raised Aegis Shield with ARPIARES Crest
      const shieldTex = loadProductTexture("images/arpiares-logo.jpg?v=3", "ARES", (tex) => {
        shieldFaceMat.map = tex;
        shieldFaceMat.needsUpdate = true;
      });
      const shieldFaceMat = new THREE.MeshStandardMaterial({ map: shieldTex, metalness: 0.4, roughness: 0.25 });
      const shieldRim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 12, 48), goldMat);
      shieldRim.position.set(-0.95, 1.9, 0.65);
      shieldRim.rotation.y = 0.38;
      aresGroup.add(shieldRim);

      const shieldFace = new THREE.Mesh(new THREE.CircleGeometry(0.92, 48), shieldFaceMat);
      shieldFace.position.set(-0.95, 1.9, 0.67);
      shieldFace.rotation.y = 0.38;
      aresGroup.add(shieldFace);

      // Twin Glowing War Blades
      function createWarBlade() {
        const g = new THREE.Group();
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, 0.05), crimsonMat);
        blade.position.y = 1.15;
        g.add(blade);
        const edge = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 4), goldMat);
        edge.position.y = 2.45;
        g.add(edge);
        const guard = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.14), goldMat);
        g.add(guard);
        return g;
      }

      bladeL = createWarBlade();
      bladeL.position.set(-1.35, 1.6, 0.2);
      bladeL.rotation.z = 0.65;
      aresGroup.add(bladeL);

      bladeR = createWarBlade();
      bladeR.position.set(1.25, 1.6, 0.35);
      bladeR.rotation.z = -0.55;
      aresGroup.add(bladeR);

      // 8 Enemy Shadow Titan Monoliths
      const enemyMat = new THREE.MeshStandardMaterial({ color: 0x261224, emissive: 0x4c0519, emissiveIntensity: 0.6, metalness: 0.7, roughness: 0.25 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        const ex = Math.sin(a) * 7.2;
        const ez = Math.cos(a) * 7.2;
        const titan = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), enemyMat.clone());
        titan.scale.set(0.85, 1.9, 0.85);
        titan.position.set(ex, 1.85, ez);
        scene.add(titan);
        enemies.push({ mesh: titan, baseX: ex, baseY: 1.85, baseZ: ez, index: i });
      }

      // 380 Rising Fiery Embers
      const emberCount = 380;
      const emberPos = new Float32Array(emberCount * 3);
      for (let i = 0; i < emberCount; i++) {
        emberPos[i * 3] = (Math.random() - 0.5) * 32;
        emberPos[i * 3 + 1] = Math.random() * 14;
        emberPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
      }
      const emberGeo = new THREE.BufferGeometry();
      emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));
      embers = new THREE.Points(
        emberGeo,
        new THREE.PointsMaterial({ color: 0xff8c24, size: 0.11, transparent: true, opacity: 0.82 })
      );
      scene.add(embers);

      // Orbit & Zoom Interaction
      let dragging = false;
      let lx = 0;
      let ly = 0;
      canvas.addEventListener("pointerdown", (e) => {
        dragging = true;
        lx = e.clientX;
        ly = e.clientY;
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        yaw -= (e.clientX - lx) * 0.007;
        pitch = Math.max(0.08, Math.min(0.85, pitch + (e.clientY - ly) * 0.005));
        lx = e.clientX;
        ly = e.clientY;
      });
      window.addEventListener("pointerup", () => { dragging = false; });
      canvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        dist = Math.max(6.5, Math.min(20, dist + e.deltaY * 0.008));
      }, { passive: false });

      window.addEventListener("resize", () => {
        if (!renderer) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      const clock = new THREE.Clock();
      function renderWar() {
        requestAnimationFrame(renderWar);
        if (!warOpen || document.hidden) return;

        const t = clock.getElapsedTime();
        if (!dragging) yaw += 0.0022;

        // Flickering war fire light
        fireLight.intensity = 4.5 + Math.sin(t * 14) * 0.9 + strikeAnim * 4;

        // Ares battle animation
        aresGroup.position.y = 0.45 + Math.sin(t * 2.4) * 0.08 + strikeAnim * 0.35;
        aresGroup.rotation.y = Math.sin(t * 0.9) * 0.22 + strikeAnim * Math.PI * 2;
        bladeL.rotation.x = Math.sin(t * 4) * 0.25 + strikeAnim * 1.4;
        bladeR.rotation.x = -Math.sin(t * 4) * 0.25 + strikeAnim * 1.4;

        if (strikeAnim > 0) strikeAnim = Math.max(0, strikeAnim - 0.025);
        if (camShake > 0) camShake = Math.max(0, camShake - 0.02);

        // Shockwave expansion
        if (shockwave.material.opacity > 0.01) {
          shockwave.scale.addScalar(0.32);
          shockwave.material.opacity *= 0.93;
        }

        // Enemy titans react to defeated count
        const defeatedCount = CHAPTERS[currentChapter].defeated;
        enemies.forEach((en) => {
          const isDefeated = en.index < defeatedCount;
          if (isDefeated) {
            en.mesh.position.y += (8.5 - en.mesh.position.y) * 0.05;
            en.mesh.scale.lerp(new THREE.Vector3(0.01, 0.01, 0.01), 0.08);
            en.mesh.rotation.y += 0.15;
          } else {
            en.mesh.position.y += (en.baseY + Math.sin(t * 2 + en.index) * 0.2 - en.mesh.position.y) * 0.1;
            en.mesh.scale.lerp(new THREE.Vector3(0.85, 1.9, 0.85), 0.1);
            en.mesh.rotation.y = t * 0.6 + en.index;
          }
        });

        // Rising embers
        const pos = embers.geometry.attributes.position.array;
        for (let i = 0; i < emberCount; i++) {
          pos[i * 3 + 1] += 0.035;
          if (pos[i * 3 + 1] > 14) pos[i * 3 + 1] = 0.2;
        }
        embers.geometry.attributes.position.needsUpdate = true;

        const shakeX = (Math.random() - 0.5) * camShake;
        const shakeY = (Math.random() - 0.5) * camShake;
        camera.position.set(
          Math.sin(yaw) * dist + shakeX,
          2.2 + pitch * dist * 0.55 + shakeY,
          Math.cos(yaw) * dist
        );
        camera.lookAt(0, 2.0, 0);
        renderer.render(scene, camera);
      }
      renderWar();
    }

    function openWarRealm() {
      if (!hasThree()) return;
      setupWarScene();
      warOpen = true;
      showroomOpen = true;
      overlay.classList.add("open");
      overlay.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      setChapter(0);
    }

    function closeWarRealm() {
      warOpen = false;
      showroomOpen = false;
      autoConquer = false;
      if (autoTimer) clearInterval(autoTimer);
      const audio = document.getElementById("arp-war-audio");
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      const voiceBtn = document.getElementById("arp-war-voice");
      if (voiceBtn) {
        voiceBtn.classList.remove("active");
        voiceBtn.textContent = "🔊 Play Story w/ Voice";
      }
      const autoBtn = document.getElementById("arp-war-auto");
      if (autoBtn) {
        autoBtn.classList.remove("active");
        autoBtn.textContent = "▶ Auto-Conquer";
      }
      overlay.classList.remove("open");
      overlay.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    const warAudio = document.getElementById("arp-war-audio");
    const voiceBtn = document.getElementById("arp-war-voice");
    voiceBtn?.addEventListener("click", () => {
      if (!warAudio) return;
      if (warAudio.paused) {
        warAudio.currentTime = 0;
        setChapter(0);
        warAudio.play().catch(() => {});
        voiceBtn.classList.add("active");
        voiceBtn.textContent = "⏸ Pause Voice";
      } else {
        warAudio.pause();
        voiceBtn.classList.remove("active");
        voiceBtn.textContent = "🔊 Play Story w/ Voice";
      }
    });
    warAudio?.addEventListener("timeupdate", () => {
      const t = warAudio.currentTime;
      let target = 0;
      for (let i = 0; i < CHAPTERS.length; i++) {
        if (t >= CHAPTERS[i].atSec) target = i;
      }
      if (target !== currentChapter) setChapter(target);
    });
    warAudio?.addEventListener("ended", () => {
      if (voiceBtn) {
        voiceBtn.classList.remove("active");
        voiceBtn.textContent = "🔊 Play Story w/ Voice";
      }
    });

    document.getElementById("arp-war-close")?.addEventListener("click", closeWarRealm);
    document.getElementById("arp-war-strike")?.addEventListener("click", () => setChapter(currentChapter + 1));
    document.getElementById("arp-war-auto")?.addEventListener("click", (e) => {
      autoConquer = !autoConquer;
      e.currentTarget.classList.toggle("active", autoConquer);
      e.currentTarget.textContent = autoConquer ? "⏸ Pause Battle" : "▶ Auto-Conquer";
      if (autoTimer) clearInterval(autoTimer);
      if (autoConquer) {
        autoTimer = setInterval(() => {
          if (warOpen) setChapter(currentChapter + 1);
        }, 3200);
      }
    });

    overlay.addEventListener("click", (e) => {
      const chBtn = e.target.closest("[data-war-ch]");
      if (chBtn) setChapter(Number(chBtn.dataset.warCh));
    });

    document.addEventListener("keydown", (e) => {
      if (warOpen && e.key === "Escape") closeWarRealm();
    });

    document.addEventListener("click", (e) => {
      if (e.target.closest("#open-war-realm-btn")) openWarRealm();
    });
  }

  /* =========================================================================
     8. 360° ROTATABLE 3D ARES CREST MEDALLION & INTERACTIVE BRAND LOGOS
     ========================================================================= */
  function initAresCrest3D() {
    if (!hasThree()) return;
    const stage = document.querySelector(".arp-ares-crest-stage");
    const oldMedallion = stage?.querySelector(".arp-ares-medallion");
    if (!stage || !oldMedallion || document.getElementById("arp-ares-3d-canvas")) return;

    oldMedallion.style.display = "none";
    const o1 = stage.querySelector(".arp-ares-orbit-outer");
    const o2 = stage.querySelector(".arp-ares-orbit-inner");
    if (o1) o1.style.display = "none";
    if (o2) o2.style.display = "none";

    const canvas = document.createElement("canvas");
    canvas.id = "arp-ares-3d-canvas";
    canvas.style.cssText = "width:230px;height:230px;display:block;cursor:grab;touch-action:none;position:relative;z-index:2;";
    stage.insertBefore(canvas, stage.querySelector(".arp-ares-badge"));

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      oldMedallion.style.display = "";
      canvas.remove();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(230, 230);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
    camera.position.set(0, 0.25, 5.2);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xfff4df, 1.1));
    const key = new THREE.DirectionalLight(0xffe7b3, 2.5);
    key.position.set(3, 5, 5);
    scene.add(key);
    const rim = new THREE.PointLight(0xe5c17b, 2.8, 12);
    rim.position.set(-4, 2, 3);
    scene.add(rim);

    const goldMat = createGoldMaterial({ metalness: 0.92, roughness: 0.16 });
    const group = new THREE.Group();
    scene.add(group);

    const faceTex = loadProductTexture("images/arpiares-logo.jpg?v=3", "ARPIARES", (tex) => {
      tex.center.set(0.5, 0.5);
      tex.repeat.set(0.84, 0.84);
      fMat.map = tex;
      fMat.needsUpdate = true;
      bMat.map = tex;
      bMat.needsUpdate = true;
    });
    const fMat = new THREE.MeshStandardMaterial({ map: faceTex, metalness: 0.28, roughness: 0.22 });
    const bMat = new THREE.MeshStandardMaterial({ map: faceTex, metalness: 0.28, roughness: 0.22 });

    const coinRim = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.24, 0.22, 64, 1, true), goldMat);
    coinRim.rotation.x = Math.PI / 2;
    group.add(coinRim);

    const frontFace = new THREE.Mesh(new THREE.CircleGeometry(1.24, 64), fMat);
    frontFace.position.z = 0.112;
    group.add(frontFace);

    const backFace = new THREE.Mesh(new THREE.CircleGeometry(1.24, 64), bMat);
    backFace.rotation.y = Math.PI;
    backFace.position.z = -0.112;
    group.add(backFace);

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.024, 12, 80), createGoldMaterial({ transparent: true, opacity: 0.8 }));
    outerRing.rotation.x = Math.PI / 3;
    scene.add(outerRing);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.018, 12, 80), createGoldMaterial({ transparent: true, opacity: 0.48 }));
    innerRing.rotation.x = -Math.PI / 3.2;
    scene.add(innerRing);

    let dragging = false;
    let px = 0;
    let py = 0;
    let velY = 0.024;
    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      px = e.clientX;
      py = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      px = e.clientX;
      py = e.clientY;
      group.rotation.y += dx * 0.025;
      group.rotation.x += dy * 0.02;
      velY = dx * 0.006;
    });
    const stop = () => { dragging = false; };
    canvas.addEventListener("pointerup", stop);
    canvas.addEventListener("pointercancel", stop);

    let aresVisible = true;
    observeVisibility(canvas, (vis) => { aresVisible = vis; });

    const clock = new THREE.Clock();
    function loop() {
      requestAnimationFrame(loop);
      if (document.hidden || showroomOpen || !aresVisible) return;
      const t = clock.getElapsedTime();
      if (!dragging) {
        group.rotation.y += velY;
        velY += (0.024 - velY) * 0.03;
        group.rotation.x += (Math.sin(t * 1.4) * 0.14 - group.rotation.x) * 0.04;
      }
      outerRing.rotation.z = t * 0.65;
      innerRing.rotation.z = -t * 0.48;
      renderer.render(scene, camera);
    }
    loop();
  }

  function initInteractiveLogoSpin() {
    document.querySelectorAll(".brand-mark, .modal-brand").forEach((el) => {
      if (el.dataset.spinBound) return;
      el.dataset.spinBound = "1";
      el.style.cursor = "grab";
      el.style.touchAction = "none";
      let dragging = false;
      let startX = 0;
      let angle = 0;
      el.addEventListener("pointerdown", (e) => {
        dragging = true;
        startX = e.clientX;
        el.style.animation = "none";
        el.setPointerCapture(e.pointerId);
      });
      el.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        angle += (e.clientX - startX) * 1.8;
        startX = e.clientX;
        el.style.transform = "perspective(500px) rotateY(" + angle + "deg)";
      });
      const release = () => {
        if (!dragging) return;
        dragging = false;
        el.style.animation = "";
        el.style.transform = "";
      };
      el.addEventListener("pointerup", release);
      el.addEventListener("pointercancel", release);
    });
  }

  /* =========================================================================
     BOOT
     ========================================================================= */
  let webglBooted = false;
  function bootWebGL() {
    if (webglBooted || !hasThree()) return;
    webglBooted = true;
    initWelcome3DCrest();
    initAresCrest3D();
    initAmbient3DBackdrop();
    initHero3DStage();
    init3DShowroom();
    init3DModalInspector();
    initAresWarRealm();
  }

  function boot() {
    initInteractiveLogoSpin();
    init3DProductCards();
    if (hasThree()) {
      bootWebGL();
    } else {
      window.addEventListener("arpiares:threeReady", bootWebGL, { once: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
