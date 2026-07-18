/* =========================================================
   Ujala Traders — Shared Data Layer
   Uses localStorage as a lightweight "database" so admin
   changes (prices, products) persist and reflect across
   every page of the site without a backend server.
   ========================================================= */

const BM_KEYS = {
  PRODUCTS: "bm_products",
  ADMIN: "bm_admin_session",
  LEADS: "bm_leads",
  META: "bm_meta",
  SETTINGS: "bm_settings",
  CAT_IMAGES: "bm_category_images"
};

// Videos live in IndexedDB, not localStorage — see bmOpenVideoDB() below.
const BM_IDB_NAME = "ujala_traders_db";
const BM_IDB_STORE = "videos";
function bmOpenVideoDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("This browser doesn't support IndexedDB, so videos can't be saved here."));
      return;
    }
    const req = indexedDB.open(BM_IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(BM_IDB_STORE)) {
        db.createObjectStore(BM_IDB_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Default cover image size (px) for a category circle when the admin
// hasn't set a custom size for it — matches the .cat-icon default in style.css
const BM_DEFAULT_CAT_IMG_SIZE = 58;

const BM_CATEGORIES = [
  { slug: "cement", name: "Cement", icon: "bi-bricks", blurb: "OPC & bag cement" },
  { slug: "bricks", name: "Bricks", icon: "bi-grid-3x3-gap-fill", blurb: "Awwal & Machine-made" },
  { slug: "sand", name: "Sand", icon: "bi-hourglass-split", blurb: "Chenab & local sand" },
  { slug: "crush", name: "Crush & Bajri", icon: "bi-diagram-3-fill", blurb: "Margalla & Sargodha crush" },
  { slug: "steel", name: "Steel", icon: "bi-nut-fill", blurb: "Grade-60 rebar" },
  { slug: "electric-pipes", name: "Electric Pipes", icon: "bi-plug-fill", blurb: "Conduit & fittings" },
  { slug: "plumbing", name: "Plumbing Pipes", icon: "bi-droplet-fill", blurb: "PPRC & UPVC systems" },
  { slug: "chemicals", name: "Chemicals", icon: "bi-flask-fill", blurb: "Waterproofing & admixtures" },
  { slug: "insulation", name: "Insulation", icon: "bi-layers-fill", blurb: "Membrane & thermal sheets" },
  { slug: "other", name: "Other Items", icon: "bi-box-seam-fill", blurb: "Everything else on-site" }
];

const BM_SEED_PRODUCTS = [
  { id: "p1",  name: "Lucky Cement OPC",        category: "cement",        unit: "50kg bag", price: 1780, stock: 4200, featured: true,  image: "", desc: "General purpose Ordinary Portland Cement, ideal for structural concrete and plaster work.", inStock: true },
  { id: "p2",  name: "DG Khan Cement",          category: "cement",        unit: "50kg bag", price: 1750, stock: 3100, featured: false, image: "", desc: "High early-strength cement suited for slabs, columns and beams.", inStock: true },
  { id: "p3",  name: "Bestway Cement",          category: "cement",        unit: "50kg bag", price: 1765, stock: 2600, featured: false, image: "", desc: "Consistent quality cement for residential and commercial pours.", inStock: true },
  { id: "p4",  name: "Awwal Class Bricks",      category: "bricks",        unit: "1000 pcs", price: 21500, stock: 85000, featured: true, image: "", desc: "Hand-moulded first-class bricks, kiln fired for maximum strength.", inStock: true },
  { id: "p5",  name: "Machine-Made Bricks",     category: "bricks",        unit: "1000 pcs", price: 24800, stock: 60000, featured: false, image: "", desc: "Uniform-size pressed bricks for a clean, modern facade finish.", inStock: true },
  { id: "p6",  name: "Chenab River Sand",       category: "sand",          unit: "100 cft",  price: 5200,  stock: 900,   featured: true,  image: "", desc: "Fine washed sand, low silt content, ideal for plaster and mortar.", inStock: true },
  { id: "p7",  name: "Local Ravi Sand",         category: "sand",          unit: "100 cft",  price: 3900,  stock: 1400,  featured: false, image: "", desc: "Economical filling sand for base and levelling work.", inStock: true },
  { id: "p8",  name: "Margalla Crush 3/4\"",    category: "crush",         unit: "100 cft",  price: 8600,  stock: 700,   featured: true,  image: "", desc: "Crushed stone aggregate for RCC slabs, beams and columns.", inStock: true },
  { id: "p9",  name: "Sargodha Crush",          category: "crush",         unit: "100 cft",  price: 7400,  stock: 650,   featured: false, image: "", desc: "Durable aggregate suited for driveways and foundation beds.", inStock: true },
  { id: "p10", name: "Grade-60 Rebar 3/8\"",    category: "steel",         unit: "per ton",  price: 289000, stock: 40,   featured: true,  image: "", desc: "Deformed steel bar for slab and column reinforcement.", inStock: true },
  { id: "p11", name: "Grade-60 Rebar 1/2\"",    category: "steel",         unit: "per ton",  price: 286000, stock: 55,   featured: false, image: "", desc: "Standard reinforcement bar for general RCC structures.", inStock: true },
  { id: "p12", name: "PVC Conduit Pipe 3/4\"",  category: "electric-pipes",unit: "per pc",   price: 210,   stock: 5200,  featured: false, image: "", desc: "Heavy-gauge conduit for concealed electrical wiring.", inStock: true },
  { id: "p13", name: "PPRC Pipe 1\" (Cold)",    category: "plumbing",      unit: "per pc",   price: 640,   stock: 2100,  featured: false, image: "", desc: "Food-grade PPRC pipe for cold water supply lines.", inStock: true },
  { id: "p14", name: "Waterproofing Compound",  category: "chemicals",     unit: "20kg tin", price: 4200,  stock: 340,   featured: true,  image: "", desc: "Integral waterproofing admixture for roofs and water tanks.", inStock: true },
  { id: "p15", name: "Bituminous Membrane",     category: "insulation",    unit: "10m roll", price: 6800,  stock: 210,   featured: false, image: "", desc: "Self-adhesive torch-on membrane for roof and basement damp-proofing.", inStock: true },
  { id: "p16", name: "Wheelbarrow (Steel)",     category: "other",         unit: "per pc",   price: 8900,  stock: 60,    featured: false, image: "", desc: "Heavy-duty site wheelbarrow, puncture-resistant tyre.", inStock: true }
];

const BM_DEFAULT_SETTINGS = {
  heroImage: "homepage_banner.png", // homepage banner image — change from the admin Settings tab, or "Clear" to fall back to the text hero
  logoUrl: "",     // custom site logo (URL or uploaded data URL) — blank = use default logo.png
  logoHeight: null // custom logo display height in px — blank/null = use each placement's default size
};

function bmInit() {
  if (!localStorage.getItem(BM_KEYS.PRODUCTS)) {
    localStorage.setItem(BM_KEYS.PRODUCTS, JSON.stringify(BM_SEED_PRODUCTS));
  }
  if (!localStorage.getItem(BM_KEYS.LEADS)) {
    localStorage.setItem(BM_KEYS.LEADS, JSON.stringify([]));
  }
  if (!localStorage.getItem(BM_KEYS.META)) {
    localStorage.setItem(BM_KEYS.META, JSON.stringify({ visits: 0 }));
  }
  if (!localStorage.getItem(BM_KEYS.SETTINGS)) {
    localStorage.setItem(BM_KEYS.SETTINGS, JSON.stringify(BM_DEFAULT_SETTINGS));
  }
  if (!localStorage.getItem(BM_KEYS.CAT_IMAGES)) {
    localStorage.setItem(BM_KEYS.CAT_IMAGES, JSON.stringify({}));
  }
}
bmInit();

/* ---------------------------------------------------------
   Applies the saved site logo (image + size) to every
   <img class="site-logo"> on the current page. data.js is
   loaded on every page, so this keeps the logo in sync
   everywhere without editing each page's own script.
   --------------------------------------------------------- */
function bmApplyBranding() {
  const settings = JSON.parse(localStorage.getItem(BM_KEYS.SETTINGS) || "{}");
  const logoUrl = settings.logoUrl || "logo.png";
  const logoHeight = settings.logoHeight;
  document.querySelectorAll("img.site-logo").forEach(img => {
    img.src = logoUrl;
    const h = logoHeight || img.getAttribute("data-default-height") || 48;
    img.style.height = h + "px";
    img.style.width = "auto";
  });
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bmApplyBranding);
} else {
  bmApplyBranding();
}

const BmStore = {
  getProducts() {
    return JSON.parse(localStorage.getItem(BM_KEYS.PRODUCTS) || "[]");
  },
  saveProducts(list) {
    localStorage.setItem(BM_KEYS.PRODUCTS, JSON.stringify(list));
  },
  addProduct(p) {
    const list = this.getProducts();
    p.id = "p" + Date.now();
    list.unshift(p);
    this.saveProducts(list);
    return p;
  },
  updateProduct(id, patch) {
    const list = this.getProducts();
    const idx = list.findIndex(x => x.id === id);
    if (idx > -1) {
      list[idx] = { ...list[idx], ...patch };
      this.saveProducts(list);
    }
  },
  deleteProduct(id) {
    const list = this.getProducts().filter(x => x.id !== id);
    this.saveProducts(list);
  },
  resetToSeed() {
    this.saveProducts(BM_SEED_PRODUCTS);
  },
  addLead(lead) {
    const leads = JSON.parse(localStorage.getItem(BM_KEYS.LEADS) || "[]");
    leads.unshift({ ...lead, id: "l" + Date.now(), date: new Date().toISOString() });
    localStorage.setItem(BM_KEYS.LEADS, JSON.stringify(leads));
  },
  getLeads() {
    return JSON.parse(localStorage.getItem(BM_KEYS.LEADS) || "[]");
  },
  isAdmin() {
    return sessionStorage.getItem(BM_KEYS.ADMIN) === "true";
  },
  loginAdmin(user, pass) {
    // For a production build, replace this with a real authenticated backend.
    if (user === "ujala" && pass === "12345678") {
      sessionStorage.setItem(BM_KEYS.ADMIN, "true");
      return true;
    }
    return false;
  },
  logoutAdmin() {
    sessionStorage.removeItem(BM_KEYS.ADMIN);
  },
  getSettings() {
    return { ...BM_DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(BM_KEYS.SETTINGS) || "{}") };
  },
  saveSettings(patch) {
    const current = this.getSettings();
    const updated = { ...current, ...patch };
    localStorage.setItem(BM_KEYS.SETTINGS, JSON.stringify(updated));
    return updated;
  },
  getCategoryImages() {
    return JSON.parse(localStorage.getItem(BM_KEYS.CAT_IMAGES) || "{}");
  },
  setCategoryImage(slug, image) {
    const map = this.getCategoryImages();
    if (image) {
      // preserve an existing custom size when just swapping the photo
      const prev = map[slug];
      const prevSize = prev && typeof prev === "object" ? prev.size : null;
      map[slug] = { image, size: prevSize };
    } else {
      delete map[slug];
    }
    localStorage.setItem(BM_KEYS.CAT_IMAGES, JSON.stringify(map));
    return map;
  },
  setCategoryImageSize(slug, size) {
    const map = this.getCategoryImages();
    const prev = map[slug];
    const img = prev && typeof prev === "object" ? prev.image : prev;
    if (!img) return map; // nothing to size until a photo is set
    map[slug] = { image: img, size: size || null };
    localStorage.setItem(BM_KEYS.CAT_IMAGES, JSON.stringify(map));
    return map;
  },
  /* Videos are stored in IndexedDB (not localStorage) because localStorage
     caps out around 5-10MB total per site — nowhere near enough for video
     files. IndexedDB can hold hundreds of MB to a few GB depending on the
     browser/available disk, and stores the real video file directly
     (no base64 bloat). All methods below are async — use await/.then(). */
  async getVideos() {
    const db = await bmOpenVideoDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(BM_IDB_STORE, "readonly");
      const req = tx.objectStore(BM_IDB_STORE).getAll();
      req.onsuccess = () => resolve(req.result.sort((a, b) => (b.date || "").localeCompare(a.date || "")));
      req.onerror = () => reject(req.error);
    });
  },
  async addVideo(v) {
    const db = await bmOpenVideoDB();
    v.id = "vid" + Date.now();
    v.date = new Date().toISOString();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(BM_IDB_STORE, "readwrite");
      tx.objectStore(BM_IDB_STORE).put(v);
      tx.oncomplete = () => resolve(v);
      tx.onerror = () => reject(tx.error);
    });
  },
  async deleteVideo(id) {
    const db = await bmOpenVideoDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(BM_IDB_STORE, "readwrite");
      tx.objectStore(BM_IDB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
};

function bmFormatPKR(n) {
  return "Rs " + Number(n).toLocaleString("en-PK");
}

function bmCategoryName(slug) {
  const c = BM_CATEGORIES.find(c => c.slug === slug);
  return c ? c.name : slug;
}

function bmCategoryIcon(slug) {
  const c = BM_CATEGORIES.find(c => c.slug === slug);
  return c ? c.icon : "bi-box-seam-fill";
}

function bmCategoryImage(slug) {
  const map = JSON.parse(localStorage.getItem(BM_KEYS.CAT_IMAGES) || "{}");
  const entry = map[slug];
  if (!entry) return "";
  // supports old format (plain string) and new format ({ image, size })
  return typeof entry === "string" ? entry : (entry.image || "");
}

function bmCategoryImageSize(slug) {
  const map = JSON.parse(localStorage.getItem(BM_KEYS.CAT_IMAGES) || "{}");
  const entry = map[slug];
  if (entry && typeof entry === "object" && entry.size) return entry.size;
  return BM_DEFAULT_CAT_IMG_SIZE;
}
