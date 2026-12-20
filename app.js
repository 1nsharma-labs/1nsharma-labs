const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const architectures = {
  security: [
    { step: "LAYER 01 · EDGE GUARD", title: "PromptArmor (<2ms)", desc: "Local prompt injection, DAN jailbreak, and system-prompt leak firewall before any LLM call." },
    { step: "LAYER 02 · FINOPS PROXY", title: "TokenArmor Gateway", desc: "Sub-5ms caching, PII masking, Prometheus metrics, and hard token budgets across Gemini/OpenAI/Anthropic." },
    { step: "LAYER 03 · SECRET HYGIENE", title: "SecretArmor CI", desc: "Pre-commit and GitHub Actions key leak prevention blocking API keys before commits land." },
    { step: "LAYER 04 · CLOUD AUDIT", title: "CloudPrune & KubePrune", desc: "Automated AWS/GCP/EKS zombie resource, DriftArmor Terraform checks, and CompliGuard SOC 2 evidence." }
  ],
  mcp: [
    { step: "LAYER 01 · MOBILE AGENT", title: "DroidArmor (ADB + MCP)", desc: "Natural-language Android device control and zero-latency ADB automation exposed as MCP tools." },
    { step: "LAYER 02 · CODE GRAPH", title: "SlashGraph + SLASH", desc: "AST route, schema, and URL intelligence graphs giving Cursor & Claude Desktop ground-truth context." },
    { step: "LAYER 03 · HUB & MESH", title: "OmniMCP + HiveMesh", desc: "Unified desktop/mobile/CLI MCP router paired with multi-agent blackboard coordination." },
    { step: "LAYER 04 · SELF-HEALING", title: "DevDaemon + mcp-forge", desc: "Terminal error interceptor, zombie port killer, and 1-command OpenAPI-to-MCP generator." }
  ],
  mitra: [
    { step: "LAYER 01 · INGRESS", title: "WhatsApp-First (Hindi/Hinglish)", desc: "Voice notes, text, and receipt photos parsed into structured retail intent without app friction." },
    { step: "LAYER 02 · ORCHESTRATION", title: "Node.js + TypeScript + Prisma", desc: "Deterministic billing, udhaar ledger, and GST calculation invariants with automated verification." },
    { step: "LAYER 03 · STATE", title: "PostgreSQL + Redis", desc: "Multi-tenant shop ledger storage, instant cache, and idempotent payment reconciliation." },
    { step: "LAYER 04 · PUBLIC GOODS", title: "Bharat GST & UPI QR", desc: "Open-source offline GST invoicing (bharat-gst-billing) and NPCI UPI QR tools for Indian MSMEs." }
  ]
};

const zones = {
  ai: { index: "01", kicker: "GUARD / AI SECURITY", title: "Deterministic guardrails at sub-2ms.", description: "PromptArmor, SecretArmor, and TokenArmor protect LLM pipelines from prompt injections, secret leaks, and runaway spend.", href: "https://1nsharma-labs.github.io/promptarmor/", label: "Launch PromptArmor" },
  labs: { index: "02", kicker: "AUTOMATE / MCP & AGENTS", title: "Make every codebase & device agent-ready.", description: "DroidArmor, OmniMCP, SlashGraph, HiveMesh, and DevDaemon give coding agents AST maps, ADB mobile control, and self-healing shells.", href: "https://1nsharma-labs.github.io/droidarmor/", label: "Launch DroidArmor" },
  products: { index: "03", kicker: "SHIP / BHARAT SYSTEMS", title: "Zero-bloat software for Indian SMBs.", description: "DukaanMitra (MitraOS), TapSolar / SolarHub, HireSaathi, and client web platforms built for real Bharat workflows.", href: "https://dukaanmitra.vercel.app/", label: "Open DukaanMitra" },
  research: { index: "04", kicker: "OPTIMIZE / CLOUD FINOPS", title: "Kill zombie cloud & GPU waste automatically.", description: "CloudPrune, KubePrune, DriftArmor, CompliGuard, and VramArmor cut AWS, GCP, Kubernetes, and local VRAM overhead.", href: "https://1nsharma-labs.github.io/tokenarmor/", label: "Launch TokenArmor" }
};

let allProjects = [];
let allClientSystems = [];
let knowledgeBase = [];
let activeFilter = "all";
let activeClientGroup = "all";
let searchQuery = "";
let vectorSearchReady = false;
let embedder = null;
let projectEmbeddings = [];
let currentZone = "ai";

function createEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderArchitecture(key) {
  const host = document.getElementById("k-layers");
  if (!host) return;
  const items = architectures[key] || architectures.security;
  const nodes = items.map((it) => {
    const card = createEl("div", "k-layer");
    card.append(createEl("span", "", it.step), createEl("h4", "", it.title), createEl("p", "", it.desc));
    return card;
  });
  host.replaceChildren(...nodes);
}

document.querySelectorAll(".ktab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".ktab").forEach((b) => {
      const act = b === btn;
      b.classList.toggle("active", act);
      b.setAttribute("aria-selected", String(act));
    });
    renderArchitecture(btn.dataset.arch);
  });
});

function renderOverviewItem(id) {
  const item = knowledgeBase.find((k) => k.id === id);
  if (!item) return;
  document.getElementById("overview-title").textContent = item.title;
  document.getElementById("overview-body").textContent = item.summary;
  const linksEl = document.getElementById("overview-links");
  const anchors = (item.links || []).map((l) => {
    const a = createEl("a", "", `${l.label} ↗`);
    a.href = l.url; a.target = "_blank"; a.rel = "noreferrer";
    return a;
  });
  linksEl.replaceChildren(...anchors);
}

document.querySelectorAll(".prompt-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".prompt-chip").forEach((c) => c.classList.toggle("active", c === chip));
    renderOverviewItem(chip.dataset.kb);
  });
});

function renderClientSystems(items) {
  const grid = document.getElementById("client-grid");
  if (!grid) return;
  const frag = document.createDocumentFragment();
  items.forEach((sys, i) => {
    const card = createEl("article", "project-card" + (sys.liveUrl ? " featured" : ""));
    card.dataset.group = sys.group;
    const top = createEl("div", "card-top");
    top.append(createEl("span", "", `${String(sys.scope).toUpperCase()} / ${String(i + 1).padStart(2, "0")}`));
    top.append(createEl("span", "card-symbol", sys.liveUrl ? "✳" : "◇"));
    card.append(top);
    card.append(createEl("h3", "", sys.name));
    card.append(createEl("p", "", sys.description));

    const tags = createEl("div", "tag-row");
    (sys.stack || []).slice(0, 4).forEach((t) => tags.append(createEl("span", "", String(t).toUpperCase())));
    card.append(tags);

    const links = createEl("div", "card-links");
    if (sys.liveUrl) {
      const liveA = createEl("a", "live-pill", "Visit Live Site ↗");
      liveA.href = sys.liveUrl; liveA.target = "_blank"; liveA.rel = "noreferrer";
      links.append(liveA);
      links.append(createEl("span", "priv-pill", sys.visibility === "private" ? "Client / Private Repo" : "Public Platform"));
    } else {
      links.append(createEl("span", "priv-pill", "Private System · Verified Build"));
      links.append(createEl("span", "priv-pill", sys.scope));
    }
    card.append(links);
    frag.append(card);
  });
  grid.replaceChildren(frag);
  applyClientFilter();
}

function applyClientFilter() {
  document.querySelectorAll("#client-grid .project-card").forEach((card) => {
    card.hidden = activeClientGroup !== "all" && card.dataset.group !== activeClientGroup;
  });
}

document.querySelectorAll(".cfilter").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeClientGroup = btn.dataset.group;
    document.querySelectorAll(".cfilter").forEach((b) => {
      const act = b === btn;
      b.classList.toggle("active", act);
      b.setAttribute("aria-pressed", String(act));
    });
    applyClientFilter();
  });
});

const zoneButtons = [...document.querySelectorAll(".zone")];
const player = document.querySelector(".player");
const positions = { ai: "18%", labs: "43%", products: "78%", research: "62%" };

function selectZone(key) {
  const data = zones[key];
  if (!data) return;
  currentZone = key;
  zoneButtons.forEach((button) => {
    const active = button.dataset.zone === key;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  document.getElementById("zone-index").textContent = data.index;
  document.getElementById("zone-kicker").textContent = data.kicker;
  document.getElementById("zone-title").textContent = data.title;
  document.getElementById("zone-description").textContent = data.description;
  const link = document.getElementById("zone-link");
  link.href = data.href;
  link.target = data.href.startsWith("http") ? "_blank" : "_self";
  link.rel = data.href.startsWith("http") ? "noreferrer" : "";
  link.textContent = data.label + " ↗";

  if (window.anime && !reducedMotion) {
    window.anime({ targets: player, left: positions[key], translateY: [0, -14, 0], duration: 420, easing: "easeOutQuad" });
  } else if (player) {
    player.style.left = positions[key];
  }
}

zoneButtons.forEach((button) => button.addEventListener("click", () => selectZone(button.dataset.zone)));

document.addEventListener("keydown", (event) => {
  const target = event.target;
  if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
  if (!["ArrowLeft", "ArrowRight", "a", "d", "A", "D"].includes(event.key)) return;
  const order = ["ai", "labs", "products", "research"];
  const index = order.indexOf(currentZone);
  const next = event.key === "ArrowLeft" || event.key.toLowerCase() === "a" ? (index + order.length - 1) % order.length : (index + 1) % order.length;
  event.preventDefault();
  selectZone(order[next]);
});

function renderProjects(items) {
  const grid = document.getElementById("project-grid");
  const fragment = document.createDocumentFragment();
  items.forEach((project, index) => {
    const category = ["product", "research", "engineering"].includes(project.category) ? project.category : "engineering";
    const card = createEl("article", "project-card" + (project.featured ? " featured" : ""));
    card.dataset.category = category;
    card.dataset.search = `${project.name} ${project.fullName} ${project.pillar || ""} ${project.description} ${project.language} ${project.scope} ${(project.topics || []).join(" ")}`.toLowerCase();

    const top = createEl("div", "card-top");
    top.append(createEl("span", "", (project.featured ? "FLAGSHIP" : project.isFork ? "OSS FORK" : "PUBLIC REPO") + " / " + String(index + 1).padStart(2, "0")));
    top.append(createEl("span", "card-symbol", category === "research" ? "⌬" : category === "product" ? "✳" : "◈"));
    card.append(top);
    card.append(createEl("h3", "", project.name || project.fullName));
    card.append(createEl("p", "", project.description));

    const tags = createEl("div", "tag-row");
    [project.pillar, project.license, project.language, project.scope].filter(Boolean).slice(0, 4).forEach((t) => tags.append(createEl("span", "", String(t).toUpperCase())));
    card.append(tags);

    const links = createEl("div", "card-links");
    const repoA = createEl("a", "", "Explore Repo ↗");
    repoA.href = project.url; repoA.target = "_blank"; repoA.rel = "noreferrer";
    links.append(repoA);
    if (project.liveUrl) {
      const liveA = createEl("a", "live-pill", "Live Demo ↗");
      liveA.href = project.liveUrl; liveA.target = "_blank"; liveA.rel = "noreferrer";
      links.append(liveA);
    }
    card.append(links);
    fragment.append(card);
  });
  grid.replaceChildren(fragment);
  applyFilter();
}

function applyFilter() {
  const q = searchQuery.trim().toLowerCase();
  document.querySelectorAll("#project-grid .project-card").forEach((card) => {
    const catOk = activeFilter === "all" || card.dataset.category === activeFilter;
    const textOk = !q || (card.dataset.search || card.textContent.toLowerCase()).includes(q);
    card.hidden = !(catOk && textOk);
  });
}

document.querySelectorAll(".filter").forEach((button) =>
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    applyFilter();
  }),
);

const searchInput = document.getElementById("repo-search");
const searchStatus = document.getElementById("ai-search-status");
const vectorBtn = document.getElementById("ai-vector-btn");

function cosineSim(a, b) {
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return dot;
}

let searchTimer = null;
searchInput?.addEventListener("input", (e) => {
  searchQuery = e.target.value || "";
  if (!vectorSearchReady || !searchQuery.trim()) {
    if (!searchQuery.trim() && allProjects.length) renderProjects(allProjects);
    else applyFilter();
    return;
  }
  clearTimeout(searchTimer);
  searchTimer = setTimeout(async () => {
    if (!embedder || !projectEmbeddings.length) return;
    const out = await embedder(searchQuery, { pooling: "mean", normalize: true });
    const qVec = out.data;
    const ranked = allProjects.map((p, idx) => ({ p, score: cosineSim(qVec, projectEmbeddings[idx]) })).sort((a, b) => b.score - a.score).slice(0, 9).map((x) => x.p);
    searchQuery = "";
    renderProjects(ranked);
    searchQuery = e.target.value || "";
    document.querySelectorAll("#project-grid .project-card").forEach((c) => {
      c.hidden = activeFilter !== "all" && c.dataset.category !== activeFilter;
    });
    searchStatus.textContent = `Transformers.js semantic top matches for "${e.target.value}"`;
  }, 220);
});

vectorBtn?.addEventListener("click", async () => {
  if (vectorSearchReady) return;
  vectorBtn.disabled = true;
  vectorBtn.textContent = "Loading MiniLM WebAssembly...";
  searchStatus.textContent = "Loading Xenova/all-MiniLM-L6-v2 in your browser via Transformers.js...";
  try {
    const { pipeline } = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.1.2");
    embedder = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
    const texts = allProjects.map((p) => `${p.name} ${p.pillar} ${p.category} ${p.description} ${p.language}`);
    const embeddings = [];
    for (const t of texts) {
      const res = await embedder(t, { pooling: "mean", normalize: true });
      embeddings.push(res.data);
    }
    projectEmbeddings = embeddings;
    vectorSearchReady = true;
    vectorBtn.textContent = "Transformers.js Active ✓";
    searchStatus.textContent = `Neural vector search ready across ${allProjects.length} repositories (100% client-side).`;
  } catch {
    vectorBtn.disabled = false;
    vectorBtn.textContent = "Retry Vector Search ⚡";
    searchStatus.textContent = "Could not load WebAssembly model; instant keyword search remains active.";
  }
});

async function initThreeHero() {
  const canvas = document.getElementById("hero-3d");
  if (!canvas || reducedMotion) return;
  try {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js");
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const rect = canvas.parentElement.getBoundingClientRect();
    renderer.setSize(rect.width, rect.height);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, rect.width / rect.height, 0.1, 100);
    camera.position.z = 5;
    const line = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.55, 1)),
      new THREE.LineBasicMaterial({ color: 0xc5f36b, transparent: true, opacity: 0.24 }),
    );
    scene.add(line);
    const count = 150;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 7.5;
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const points = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x83e6e2, size: 0.04, transparent: true, opacity: 0.65 }));
    scene.add(points);
    let mx = 0, my = 0;
    window.addEventListener("pointermove", (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 0.4;
      my = (e.clientY / window.innerHeight - 0.5) * 0.4;
    });
    const animate = () => {
      requestAnimationFrame(animate);
      line.rotation.y += 0.0028; line.rotation.x += 0.0014;
      points.rotation.y -= 0.0012;
      camera.position.x += (mx - camera.position.x) * 0.04;
      camera.position.y += (-my - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    animate();
    window.addEventListener("resize", () => {
      const r = canvas.parentElement.getBoundingClientRect();
      if (!r.width || !r.height) return;
      camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); renderer.setSize(r.width, r.height);
    });
  } catch {}
}

function initP5Signal() {
  const host = document.getElementById("p5-signal");
  if (!host || !window.p5) return;
  let visible = true;
  const nodes = [];
  new window.p5((p) => {
    p.setup = () => {
      p.createCanvas(host.clientWidth || 900, host.clientHeight || 220);
      for (let i = 0; i < 36; i++) nodes.push({ x: p.random(p.width), y: p.random(p.height), vx: p.random(-0.55, 0.55), vy: p.random(-0.45, 0.45) });
      if (reducedMotion) p.noLoop();
    };
    p.windowResized = () => p.resizeCanvas(host.clientWidth || 900, host.clientHeight || 220);
    p.draw = () => {
      if (!visible) return;
      p.background(12, 16, 27);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < 0 || a.x > p.width) a.vx *= -1;
        if (a.y < 0 || a.y > p.height) a.vy *= -1;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = p.dist(a.x, a.y, b.x, b.y);
          if (d < 130) { p.stroke(197, 243, 107, p.map(d, 0, 130, 140, 0)); p.line(a.x, a.y, b.x, b.y); }
        }
        const md = p.dist(a.x, a.y, p.mouseX, p.mouseY);
        if (md < 140) { p.stroke(131, 230, 226, p.map(md, 0, 140, 180, 0)); p.line(a.x, a.y, p.mouseX, p.mouseY); }
        p.noStroke(); p.fill(md < 140 ? "#83e6e2" : "#c5f36b"); p.circle(a.x, a.y, md < 140 ? 6 : 4);
      }
    };
  }, host);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }).observe(host);
  }
}

function initMotion() {
  if (reducedMotion) return;
  if (window.gsap) {
    if (window.ScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);
    window.gsap.from(".hero-copy > *", { y: 20, opacity: 0, duration: 0.65, stagger: 0.08, ease: "power3.out" });
    if (window.ScrollTrigger) {
      window.gsap.from(".impact-card, .udyam-card", { y: 18, opacity: 0, duration: 0.55, stagger: 0.08, scrollTrigger: { trigger: ".impact-grid", start: "top 85%", once: true } });
    }
  }
  if (window.anime) {
    window.anime({ targets: ".pixel", translateY: [-6, 6], direction: "alternate", loop: true, easing: "easeInOutSine", duration: 2400, delay: window.anime.stagger(300) });
  }
}

fetch("projects.json", { cache: "no-store" })
  .then((r) => { if (!r.ok) throw new Error("Project registry unavailable"); return r.json(); })
  .then((registry) => {
    if (Array.isArray(registry.knowledgeBase)) knowledgeBase = registry.knowledgeBase;
    if (Array.isArray(registry.clientAndSelfSystems)) {
      allClientSystems = registry.clientAndSelfSystems;
      const cAllBtn = document.querySelector('.cfilter[data-group="all"]');
      if (cAllBtn) cAllBtn.textContent = `All (${allClientSystems.length})`;
      renderClientSystems(allClientSystems);
    }
    if (Array.isArray(registry.projects) && registry.projects.length) {
      allProjects = registry.projects;
      const totalEl = document.getElementById("stat-total");
      const reposEl = document.getElementById("stat-repos");
      const demosEl = document.getElementById("stat-demos");
      const allBtn = document.querySelector('.filter[data-filter="all"]');
      const liveDemosCount = allProjects.filter((p) => p.liveUrl).length + allClientSystems.filter((c) => c.liveUrl).length;
      if (totalEl) totalEl.textContent = String(allProjects.length + allClientSystems.length);
      if (reposEl) reposEl.textContent = String(allProjects.length);
      if (demosEl) demosEl.textContent = String(liveDemosCount);
      if (allBtn) allBtn.textContent = `All (${allProjects.length})`;
      renderProjects(allProjects);
    }
  })
  .catch(() => {});

renderArchitecture("security");
selectZone("ai");
initThreeHero();
window.addEventListener("DOMContentLoaded", () => {
  initP5Signal();
  initMotion();
});
