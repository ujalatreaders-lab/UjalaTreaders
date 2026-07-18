document.addEventListener("DOMContentLoaded", async () => {
  const products = BmStore.getProducts();

  /* ---- Homepage banner image ----
     Shows the banner as a plain, full-width, uncropped <img> (so the whole
     graphic stays clearly visible) and hides the text fallback. If no
     banner is set in Admin → Homepage Banner, the fallback hero is shown
     instead. */
  const heroBannerImg = document.getElementById("heroBannerImg");
  const heroFallback = document.getElementById("heroFallback");
  if (heroBannerImg && heroFallback) {
    const { heroImage } = BmStore.getSettings();
    if (heroImage) {
      heroBannerImg.src = heroImage;
      heroBannerImg.classList.remove("d-none");
      heroFallback.classList.add("d-none");
    } else {
      heroBannerImg.classList.add("d-none");
      heroFallback.classList.remove("d-none");
    }
  }

  /* ---- Price ticker ---- */
  const tickerTrack = document.getElementById("tickerTrack");
  if (tickerTrack) {
    const items = products.slice(0, 10);
    const renderTicker = (arr) => arr.map(p => `
      <span class="ticker-item">
        <i class="bi ${bmCategoryIcon(p.category)}"></i>
        <span class="t-name">${p.name}</span>
        <span class="t-price">${bmFormatPKR(p.price)}</span>
        <span class="t-name">/ ${p.unit}</span>
      </span>`).join("");
    // duplicate content so the marquee loop is seamless
    tickerTrack.innerHTML = renderTicker(items) + renderTicker(items);
  }

  /* ---- Category grid ---- */
  const catGrid = document.getElementById("categoryGrid");
  if (catGrid) {
    catGrid.innerHTML = BM_CATEGORIES.map(c => {
      const count = products.filter(p => p.category === c.slug).length;
      const customImg = bmCategoryImage(c.slug);
      const size = bmCategoryImageSize(c.slug);
      const iconInner = customImg
        ? `<img src="${customImg}" alt="${c.name}">`
        : `<i class="bi ${c.icon}"></i>`;
      return `
      <div class="col-6 col-md-4 col-lg-3">
        <a href="products.html?cat=${c.slug}" class="cat-card">
          <div class="cat-icon" style="width:${size}px;height:${size}px;">${iconInner}</div>
          <h3>${c.name}</h3>
          <p>${count} product${count === 1 ? "" : "s"}</p>
        </a>
      </div>`;
    }).join("");
  }

  /* ---- Videos ---- */
  const videosGrid = document.getElementById("videosGrid");
  if (videosGrid) {
    try {
      const videos = await BmStore.getVideos();
      const videosEmpty = document.getElementById("videosEmpty");
      if (!videos.length) {
        videosGrid.innerHTML = "";
        if (videosEmpty) videosEmpty.classList.remove("d-none");
      } else {
        if (videosEmpty) videosEmpty.classList.add("d-none");
        videosGrid.innerHTML = videos.map(v => `
          <div class="col-sm-6 col-lg-4">
            <div class="product-card">
              <div class="video-media">
                <video data-video-id="${v.id}" controls preload="metadata"></video>
              </div>
              <div class="product-body">
                <h3 class="product-name mb-0">${v.title || "Untitled video"}</h3>
              </div>
            </div>
          </div>`).join("");
        videosGrid.querySelectorAll("video[data-video-id]").forEach(videoEl => {
          const v = videos.find(x => x.id === videoEl.getAttribute("data-video-id"));
          if (v && v.blob) videoEl.src = URL.createObjectURL(v.blob);
        });
      }
    } catch (err) {
      console.error("Couldn't load videos:", err);
    }
  }

  /* ---- Footer categories ---- */
  const footerCats = document.getElementById("footerCats");
  if (footerCats) {
    footerCats.innerHTML = BM_CATEGORIES.slice(0, 6).map(c =>
      `<li><a href="products.html?cat=${c.slug}">${c.name}</a></li>`).join("");
  }

  /* ---- Animated counters ---- */
  const counters = document.querySelectorAll("[data-counter]");
  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute("data-counter"), 10);
    const numEl = el.querySelector(".stat-num");
    if (!numEl) return;
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 60));
    const tick = () => {
      current += step;
      if (current >= target) { numEl.textContent = target.toLocaleString(); return; }
      numEl.textContent = current.toLocaleString();
      requestAnimationFrame(tick);
    };
    tick();
  };
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { animateCounter(entry.target); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(el => obs.observe(el));
  } else {
    counters.forEach(animateCounter);
  }

  /* ---- Quote form ---- */
  const quoteForm = document.getElementById("quoteForm");
  if (quoteForm) {
    quoteForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!quoteForm.checkValidity()) { quoteForm.classList.add("was-validated"); return; }
      const fd = new FormData(quoteForm);
      BmStore.addLead({
        name: fd.get("name"), email: fd.get("email"), phone: fd.get("phone"),
        city: fd.get("city"), details: fd.get("details")
      });
      document.getElementById("quoteSuccess").classList.remove("d-none");
      quoteForm.reset();
      quoteForm.classList.remove("was-validated");
    });
  }
});

function productCardHTML(p) {
  const inStock = p.inStock !== false; // undefined counts as in-stock for older saved records
  const mediaInner = p.image
    ? `<img src="${p.image}" alt="${p.name}" loading="lazy">`
    : `<i class="bi ${bmCategoryIcon(p.category)}"></i>`;
  const stockBadge = inStock
    ? ""
    : `<span class="badge-featured badge-out-of-stock">Out of Stock</span>`;
  const orderBtn = inStock
    ? `<a href="https://wa.me/923054488822?text=${encodeURIComponent("Hi, I'd like to order: " + p.name)}" target="_blank" rel="noopener" class="btn btn-sm btn-outline-steel"><i class="bi bi-whatsapp"></i></a>`
    : `<span class="btn btn-sm btn-outline-steel disabled" aria-disabled="true" style="opacity:.5;pointer-events:none;"><i class="bi bi-whatsapp"></i></span>`;
  return `
  <div class="col-sm-6 col-lg-3">
    <div class="product-card ${inStock ? "" : "product-out-of-stock"}">
      <div class="product-media">
        ${mediaInner}
        ${p.featured ? '<span class="badge-featured">Featured</span>' : ""}
        ${stockBadge}
      </div>
      <div class="product-body">
        <span class="product-cat">${bmCategoryName(p.category)}</span>
        <h3 class="product-name">${p.name}</h3>
        <p class="product-desc">${p.desc || ""}</p>
        <div class="product-footer">
          <div>
            <span class="product-price">${bmFormatPKR(p.price)}</span>
            <span class="product-unit">per ${p.unit}</span>
          </div>
          ${orderBtn}
        </div>
      </div>
    </div>
  </div>`;
}
