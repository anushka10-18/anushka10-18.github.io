/* Classy Dark 3D Portfolio — Three.js Latent-Space Scene + Smooth Interactions */

(function () {
  // 1. Mobile nav & scrolled header state
  const nav = document.getElementById("nav");
  const menuBtn = document.getElementById("menu-btn");
  const navLinks = document.getElementById("nav-links");

  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => navLinks.classList.remove("open"));
    });
  }

  window.addEventListener("scroll", () => {
    if (nav) nav.classList.toggle("scrolled", window.scrollY > 40);
  });

  // 2. Scroll reveal
  const revealEls = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => observer.observe(el));

  // 3. Project category filtering
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("hidden", !match);
      });
    });
  });

  // 4. Subtle 3D perspective tilt on portrait and cards
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReduced) {
    document.querySelectorAll(".tilt-card, .portrait-card").forEach((card) => {
      const maxTilt = card.classList.contains("portrait-card") ? 8 : 5;
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * maxTilt * 2;
        const rotateX = (0.5 - y) * maxTilt * 2;
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)";
      });
    });
  }

  // 5. Three.js Refined 3D Latent-Space Scene (obsidian + champagne gold, zero neon)
  const canvas = document.getElementById("scene-3d");
  if (!canvas || typeof THREE === "undefined" || prefersReduced) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.2, 11.5);

  // Subtle group positioned to frame the hero elegantly
  const heroGroup = new THREE.Group();
  heroGroup.position.set(2.2, 0.1, -1.5);
  scene.add(heroGroup);

  // Outer geodesic wireframe manifold (muted champagne gold)
  const outerGeo = new THREE.IcosahedronGeometry(3.2, 1);
  const outerEdges = new THREE.EdgesGeometry(outerGeo);
  const outerMat = new THREE.LineBasicMaterial({
    color: 0xd4af7a,
    transparent: true,
    opacity: 0.16,
  });
  const outerMesh = new THREE.LineSegments(outerEdges, outerMat);
  heroGroup.add(outerMesh);

  // Inner smooth knot (soft slate bronze)
  const knotGeo = new THREE.TorusKnotGeometry(1.55, 0.04, 140, 12, 2, 3);
  const knotMat = new THREE.MeshBasicMaterial({
    color: 0xb89664,
    wireframe: true,
    transparent: true,
    opacity: 0.11,
  });
  const knotMesh = new THREE.Mesh(knotGeo, knotMat);
  heroGroup.add(knotMesh);

  // Two delicate orbital rings
  const ringGeo1 = new THREE.TorusGeometry(4.2, 0.012, 8, 120);
  const ringMat1 = new THREE.MeshBasicMaterial({ color: 0xe6cca2, transparent: true, opacity: 0.14 });
  const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
  ring1.rotation.x = Math.PI * 0.36;
  ring1.rotation.y = Math.PI * 0.14;
  heroGroup.add(ring1);

  const ringGeo2 = new THREE.TorusGeometry(4.8, 0.01, 8, 120);
  const ringMat2 = new THREE.MeshBasicMaterial({ color: 0x8f96a3, transparent: true, opacity: 0.12 });
  const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
  ring2.rotation.x = -Math.PI * 0.28;
  ring2.rotation.z = Math.PI * 0.18;
  heroGroup.add(ring2);

  // Ambient embedding particles (ivory & muted champagne)
  const particleCount = 190;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const cIvory = new THREE.Color(0xf3eee5);
  const cGold = new THREE.Color(0xd4af7a);
  const cSlate = new THREE.Color(0x7c8494);

  for (let i = 0; i < particleCount; i++) {
    const r = 3.2 + Math.random() * 11;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.65;
    positions[i * 3 + 2] = r * Math.cos(phi) - 3;

    const pick = Math.random();
    const col = pick < 0.42 ? cGold : pick < 0.78 ? cIvory : cSlate;
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const pMat = new THREE.PointsMaterial({
    size: 0.055,
    vertexColors: true,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // Smooth mouse & scroll parallax
  let mouseX = 0;
  let mouseY = 0;
  let targetX = 0;
  let targetY = 0;
  let scrollProgress = 0;

  window.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  window.addEventListener("scroll", () => {
    const maxScroll = Math.max(1, document.body.scrollHeight - window.innerHeight);
    scrollProgress = window.scrollY / maxScroll;
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    heroGroup.position.x = window.innerWidth < 980 ? 0 : 2.2;
  });
  if (window.innerWidth < 980) heroGroup.position.x = 0;

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    targetX += (mouseX - targetX) * 0.04;
    targetY += (mouseY - targetY) * 0.04;

    outerMesh.rotation.y = t * 0.08 + targetX * 0.35;
    outerMesh.rotation.x = t * 0.05 + targetY * 0.25;

    knotMesh.rotation.y = -t * 0.14;
    knotMesh.rotation.z = t * 0.09;

    ring1.rotation.z = t * 0.045;
    ring2.rotation.y = -t * 0.04;

    particles.rotation.y = t * 0.015 + targetX * 0.08;
    particles.rotation.x = targetY * 0.05;

    heroGroup.position.y = 0.1 - scrollProgress * 2.4 + Math.sin(t * 0.5) * 0.14;
    camera.position.x = targetX * 0.55;
    camera.position.y = 0.2 - targetY * 0.35;
    camera.lookAt(0, -scrollProgress * 1.1, 0);

    renderer.render(scene, camera);
  }
  animate();
})();
