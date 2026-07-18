// ---- Route guard: only signed-in admins may view this page ----
if (!BmStore.isAdmin()) {
  window.location.href = "admin-login.html";
}

document.addEventListener("DOMContentLoaded", () => {
  if (!BmStore.isAdmin()) return;

  /* ---------------- Tabs ---------------- */
  const navLinks = document.querySelectorAll(".admin-nav-link[data-tab]");
  function showTab(tab) {
    document.querySelectorAll(".admin-tab").forEach(el => el.classList.add("d-none"));
    const target = document.getElementById("tab-" + tab);
    if (target) target.classList.remove("d-none");
    navLinks.forEach(l => l.classList.toggle("active", l.getAttribute("data-tab") === tab));
  }
  navLinks.forEach(l => l.addEventListener("click", (e) => {
    e.preventDefault();
    showTab(l.getAttribute("data-tab"));
  }));
  document.querySelectorAll("[data-tab-trigger]").forEach(el => el.addEventListener("click", (e) => {
    e.preventDefault();
    showTab(el.getAttribute("data-tab-trigger"));
  }));
  const hash = window.location.hash.replace("#", "");
  if (hash) showTab(hash);

  /* ---------------- Logout ---------------- */
  document.getElementById("logoutBtn").addEventListener("click", () => {
    BmStore.logoutAdmin();
    window.location.href = "admin-login.html";
  });

  /* ---------------- Category select ---------------- */
  const catSelect = document.querySelector('select[name="category"]');
  catSelect.innerHTML = BM_CATEGORIES.map(c => `<option value="${c.slug}">${c.name}</option>`).join("");

  let adminSearchTerm = "";

  /* ---------------- Renders ---------------- */
  function renderAll() {
    renderKPIs();
    renderCatBreakdown();
    renderRecentLeads();
    renderProductTable();
    renderLeadsTable();
    renderCategoryImages();
    renderVideoList();
  }

  /* ---------------- Category cover images ---------------- */
  function renderCategoryImages() {
    const wrap = document.getElementById("categoryImageGrid");
    if (!wrap) return;
    wrap.innerHTML = BM_CATEGORIES.map(c => {
      const img = bmCategoryImage(c.slug);
      const size = bmCategoryImageSize(c.slug);
      const preview = img
        ? `<img src="${img}" alt="${c.name}" style="width:100%;height:100%;object-fit:cover;">`
        : `<i class="bi ${c.icon}" style="font-size:1.4rem;color:var(--steel);"></i>`;
      const sizeControl = img ? `
          <label class="form-label small mb-0 d-flex justify-content-between mt-2">
            <span>Size</span>
            <span class="font-mono text-steel">${size}px</span>
          </label>
          <input type="range" min="36" max="140" step="2" class="form-range cat-img-size" data-slug="${c.slug}" value="${size}">` : "";
      return `
      <div class="col-6 col-md-4 col-lg-3 col-xl-2">
        <div class="text-center p-2 h-100" style="border:1px solid rgba(27,31,34,0.08); border-radius:var(--radius);">
          <div class="mb-2 mx-auto" style="width:64px;height:64px;border-radius:50%;overflow:hidden;background:var(--concrete-2);display:flex;align-items:center;justify-content:center;">${preview}</div>
          <div class="small fw-semibold mb-2">${c.name}</div>
          <label class="btn btn-sm btn-outline-steel w-100 mb-1" style="cursor:pointer;">
            <i class="bi bi-upload me-1"></i>Upload
            <input type="file" accept="image/*" class="d-none cat-img-file" data-slug="${c.slug}">
          </label>
          ${img ? `<button type="button" class="btn btn-sm btn-outline-secondary w-100 cat-img-reset" data-slug="${c.slug}">Reset</button>` : ""}
          ${sizeControl}
        </div>
      </div>`;
    }).join("");

    wrap.querySelectorAll(".cat-img-file").forEach(input => {
      input.addEventListener("change", () => {
        const file = input.files[0];
        if (!file) return;
        const slug = input.getAttribute("data-slug");
        const reader = new FileReader();
        reader.onload = (e) => {
          BmStore.setCategoryImage(slug, e.target.result);
          renderCategoryImages();
        };
        reader.readAsDataURL(file);
      });
    });

    wrap.querySelectorAll(".cat-img-reset").forEach(btn => {
      btn.addEventListener("click", () => {
        BmStore.setCategoryImage(btn.getAttribute("data-slug"), "");
        renderCategoryImages();
      });
    });

    wrap.querySelectorAll(".cat-img-size").forEach(input => {
      input.addEventListener("input", () => {
        const slug = input.getAttribute("data-slug");
        const label = input.previousElementSibling.querySelector("span:last-child");
        if (label) label.textContent = input.value + "px";
        BmStore.setCategoryImageSize(slug, parseInt(input.value, 10));
      });
    });
  }

  function renderKPIs() {
    const products = BmStore.getProducts();
    const leads = BmStore.getLeads();
    document.getElementById("kpiProducts").textContent = products.length;
    document.getElementById("kpiCats").textContent = new Set(products.map(p => p.category)).size;
    document.getElementById("kpiFeatured").textContent = products.filter(p => p.featured).length;
    document.getElementById("kpiLeads").textContent = leads.length;
  }

  function renderCatBreakdown() {
    const products = BmStore.getProducts();
    const wrap = document.getElementById("catBreakdown");
    wrap.innerHTML = BM_CATEGORIES.map(c => {
      const count = products.filter(p => p.category === c.slug).length;
      const pct = products.length ? Math.round((count / products.length) * 100) : 0;
      return `
      <div class="mb-2">
        <div class="d-flex justify-content-between small mb-1">
          <span><i class="bi ${c.icon} me-1 text-steel"></i>${c.name}</span>
          <span class="font-mono text-rebar">${count}</span>
        </div>
        <div class="progress" style="height:6px;">
          <div class="progress-bar" style="width:${pct}%; background:var(--safety);"></div>
        </div>
      </div>`;
    }).join("");
  }

  function renderRecentLeads() {
    const leads = BmStore.getLeads().slice(0, 4);
    const wrap = document.getElementById("recentLeads");
    if (!leads.length) { wrap.innerHTML = `<p class="small text-rebar mb-0">No quote requests yet.</p>`; return; }
    wrap.innerHTML = leads.map(l => `
      <div class="d-flex justify-content-between align-items-start py-2 border-bottom">
        <div>
          <div class="fw-semibold small">${escapeHTML(l.name)}</div>
          <div class="text-rebar small">${escapeHTML(l.city || "")}</div>
        </div>
        <span class="text-rebar small">${new Date(l.date).toLocaleDateString()}</span>
      </div>`).join("");
  }

  function renderProductTable() {
    let products = BmStore.getProducts();
    if (adminSearchTerm.trim()) {
      const q = adminSearchTerm.toLowerCase();
      products = products.filter(p => p.name.toLowerCase().includes(q) || bmCategoryName(p.category).toLowerCase().includes(q));
    }
    const tbody = document.getElementById("productTableBody");
    document.getElementById("noProductsMsg").style.display = products.length ? "none" : "block";
    tbody.innerHTML = products.map(p => `
      <tr data-id="${p.id}">
        <td>
          ${p.image
            ? `<img src="${p.image}" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:6px;">`
            : `<div class="feature-icon" style="width:44px;height:44px;font-size:1.1rem;"><i class="bi ${bmCategoryIcon(p.category)}"></i></div>`}
        </td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <span class="fw-semibold">${escapeHTML(p.name)}</span>
          </div>
        </td>
        <td class="text-rebar small">${bmCategoryName(p.category)}</td>
        <td>
          <div class="input-group input-group-sm">
            <span class="input-group-text">Rs</span>
            <input type="number" min="0" class="form-control price-edit price-input" value="${p.price}">
          </div>
        </td>
        <td class="text-rebar small">${escapeHTML(p.unit)}</td>
        <td class="text-rebar small">${p.stock ?? 0}</td>
        <td>
          <div class="form-check form-switch mb-0">
            <input class="form-check-input featured-toggle" type="checkbox" ${p.featured ? "checked" : ""}>
          </div>
        </td>
        <td>
          <div class="form-check form-switch mb-0">
            <input class="form-check-input instock-toggle" type="checkbox" ${p.inStock !== false ? "checked" : ""} title="In Stock">
          </div>
        </td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-steel save-price-btn me-1" title="Save price/status"><i class="bi bi-check-lg"></i></button>
          <button class="btn btn-sm btn-outline-secondary edit-btn me-1" title="Edit full details"><i class="bi bi-pencil-fill"></i></button>
          <button class="btn btn-sm btn-outline-danger delete-btn" title="Delete product"><i class="bi bi-trash-fill"></i></button>
        </td>
      </tr>`).join("");

    tbody.querySelectorAll("tr").forEach(row => {
      const id = row.getAttribute("data-id");

      row.querySelector(".save-price-btn").addEventListener("click", () => {
        const price = parseFloat(row.querySelector(".price-input").value) || 0;
        const featured = row.querySelector(".featured-toggle").checked;
        const inStock = row.querySelector(".instock-toggle").checked;
        BmStore.updateProduct(id, { price, featured, inStock });
        flashRow(row);
        renderKPIs();
      });

      row.querySelector(".edit-btn").addEventListener("click", () => loadProductIntoForm(id));
      row.querySelector(".delete-btn").addEventListener("click", () => {
        const p = BmStore.getProducts().find(x => x.id === id);
        if (confirm(`Delete "${p ? p.name : "this product"}"? This can't be undone.`)) {
          BmStore.deleteProduct(id);
          renderAll();
        }
      });
    });
  }

  function flashRow(row) {
    row.style.transition = "background-color 0.3s ease";
    row.style.backgroundColor = "rgba(240,168,59,0.25)";
    setTimeout(() => { row.style.backgroundColor = ""; }, 500);
  }

  function renderLeadsTable() {
    const leads = BmStore.getLeads();
    const tbody = document.getElementById("leadsTableBody");
    document.getElementById("noLeadsMsg").style.display = leads.length ? "none" : "block";
    tbody.innerHTML = leads.map(l => `
      <tr>
        <td class="fw-semibold">${escapeHTML(l.name)}</td>
        <td class="small">${escapeHTML(l.email)}<br><span class="text-rebar">${escapeHTML(l.phone)}</span></td>
        <td class="small">${escapeHTML(l.city || "")}</td>
        <td class="small" style="max-width:320px;">${escapeHTML(l.details || "")}</td>
        <td class="small text-rebar">${new Date(l.date).toLocaleDateString()}</td>
      </tr>`).join("");
  }

  /* ---------------- Product form (add / edit) ---------------- */
  const productForm = document.getElementById("productForm");
  const submitBtn = document.getElementById("submitBtn");
  const cancelEdit = document.getElementById("cancelEdit");
  const formTitle = document.getElementById("formTitle");

  function loadProductIntoForm(id) {
    const p = BmStore.getProducts().find(x => x.id === id);
    if (!p) return;
    document.getElementById("editId").value = p.id;
    productForm.name.value = p.name;
    productForm.category.value = p.category;
    productForm.price.value = p.price;
    productForm.unit.value = p.unit;
    productForm.stock.value = p.stock ?? 0;
    productForm.image.value = p.image || "";
    document.getElementById("productImageFileInput").value = "";
    updateImagePreview(p.image || "");
    productForm.desc.value = p.desc || "";
    document.getElementById("featuredCheck").checked = !!p.featured;
    document.getElementById("inStockCheck").checked = p.inStock !== false;
    formTitle.textContent = "Edit Product";
    submitBtn.innerHTML = '<i class="bi bi-check-lg me-1"></i>Save Changes';
    cancelEdit.classList.remove("d-none");
    showTab("products");
    productForm.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function resetForm() {
    productForm.reset();
    document.getElementById("editId").value = "";
    document.getElementById("productImageFileInput").value = "";
    formTitle.textContent = "Add New Product";
    submitBtn.innerHTML = '<i class="bi bi-check-lg me-1"></i>Add Product';
    cancelEdit.classList.add("d-none");
    updateImagePreview("");
  }

  cancelEdit.addEventListener("click", resetForm);

  const imagePreview = document.getElementById("imagePreview");
  function updateImagePreview(url) {
    if (url) {
      imagePreview.src = url;
      imagePreview.classList.remove("d-none");
    } else {
      imagePreview.src = "";
      imagePreview.classList.add("d-none");
    }
  }
  const productImageUrlInput = document.getElementById("productImageUrlInput");
  const productImageFileInput = document.getElementById("productImageFileInput");

  productImageUrlInput.addEventListener("input", (e) => {
    productImageFileInput.value = ""; // typing a URL overrides a previously picked file
    updateImagePreview(e.target.value.trim());
  });

  productImageFileInput.addEventListener("change", () => {
    const file = productImageFileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      productImageUrlInput.value = e.target.result; // stash the data URL in the field the form saves from
      updateImagePreview(e.target.result);
    };
    reader.readAsDataURL(file);
  });

  productForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(productForm);
    const id = fd.get("id");
    const data = {
      name: fd.get("name").trim(),
      category: fd.get("category"),
      price: parseFloat(fd.get("price")) || 0,
      unit: fd.get("unit").trim(),
      stock: parseInt(fd.get("stock"), 10) || 0,
      image: fd.get("image").trim(),
      desc: fd.get("desc").trim(),
      featured: document.getElementById("featuredCheck").checked,
      inStock: document.getElementById("inStockCheck").checked
    };
    if (id) {
      BmStore.updateProduct(id, data);
    } else {
      BmStore.addProduct(data);
    }
    resetForm();
    renderAll();
  });

  document.getElementById("adminSearch").addEventListener("input", (e) => {
    adminSearchTerm = e.target.value;
    renderProductTable();
  });

  /* ---------------- Site logo settings ---------------- */
  const logoForm = document.getElementById("logoForm");
  const logoUrlInput = document.getElementById("logoUrlInput");
  const logoFileInput = document.getElementById("logoFileInput");
  const logoHeightInput = document.getElementById("logoHeightInput");
  const logoHeightVal = document.getElementById("logoHeightVal");
  const logoPreviewImg = document.getElementById("logoPreviewImg");
  const logoSaved = document.getElementById("logoSaved");
  const clearLogoBtn = document.getElementById("clearLogo");

  let pendingLogoData = ""; // set when a file has been picked but not yet saved

  function updateLogoPreview(src, height) {
    logoPreviewImg.src = src || "logo.png";
    logoPreviewImg.style.height = (height || 48) + "px";
  }

  const initialSettings = BmStore.getSettings();
  logoUrlInput.value = initialSettings.logoUrl && !initialSettings.logoUrl.startsWith("data:") ? initialSettings.logoUrl : "";
  logoHeightInput.value = initialSettings.logoHeight || 48;
  logoHeightVal.textContent = initialSettings.logoHeight || 48;
  updateLogoPreview(initialSettings.logoUrl, initialSettings.logoHeight);

  logoUrlInput.addEventListener("input", () => {
    pendingLogoData = ""; // typing a URL overrides a previously picked file
    logoFileInput.value = "";
    updateLogoPreview(logoUrlInput.value.trim(), logoHeightInput.value);
  });

  logoFileInput.addEventListener("change", () => {
    const file = logoFileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      pendingLogoData = e.target.result;
      logoUrlInput.value = "";
      updateLogoPreview(pendingLogoData, logoHeightInput.value);
    };
    reader.readAsDataURL(file);
  });

  logoHeightInput.addEventListener("input", () => {
    logoHeightVal.textContent = logoHeightInput.value;
    updateLogoPreview(pendingLogoData || logoUrlInput.value.trim(), logoHeightInput.value);
  });

  logoForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const logoUrl = pendingLogoData || logoUrlInput.value.trim();
    BmStore.saveSettings({ logoUrl, logoHeight: parseInt(logoHeightInput.value, 10) || 48 });
    bmApplyBranding();
    logoSaved.classList.remove("d-none");
    setTimeout(() => logoSaved.classList.add("d-none"), 2500);
  });

  clearLogoBtn.addEventListener("click", () => {
    pendingLogoData = "";
    logoUrlInput.value = "";
    logoFileInput.value = "";
    logoHeightInput.value = 48;
    logoHeightVal.textContent = 48;
    updateLogoPreview("", 48);
    BmStore.saveSettings({ logoUrl: "", logoHeight: null });
    bmApplyBranding();
    logoSaved.classList.remove("d-none");
    setTimeout(() => logoSaved.classList.add("d-none"), 2500);
  });

  /* ---------------- Homepage banner settings ---------------- */
  const settingsForm = document.getElementById("settingsForm");
  const heroImageInput = document.getElementById("heroImageInput");
  const heroImageFileInput = document.getElementById("heroImageFileInput");
  const bannerPreviewImg = document.getElementById("bannerPreviewImg");
  const bannerPreviewEmpty = document.getElementById("bannerPreviewEmpty");
  const settingsSaved = document.getElementById("settingsSaved");

  function updateBannerPreview(url) {
    if (url) {
      bannerPreviewImg.src = url;
      bannerPreviewImg.classList.remove("d-none");
      bannerPreviewEmpty.classList.add("d-none");
    } else {
      bannerPreviewImg.src = "";
      bannerPreviewImg.classList.add("d-none");
      bannerPreviewEmpty.classList.remove("d-none");
    }
  }

  const currentSettings = BmStore.getSettings();
  heroImageInput.value = currentSettings.heroImage && !currentSettings.heroImage.startsWith("data:") ? currentSettings.heroImage : "";
  updateBannerPreview(currentSettings.heroImage || "");

  heroImageInput.addEventListener("input", (e) => {
    heroImageFileInput.value = "";
    updateBannerPreview(e.target.value.trim());
  });

  heroImageFileInput.addEventListener("change", () => {
    const file = heroImageFileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      heroImageInput.value = e.target.result; // stash the data URL in the same field the form saves from
      updateBannerPreview(e.target.result);
    };
    reader.readAsDataURL(file);
  });

  settingsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    BmStore.saveSettings({ heroImage: heroImageInput.value.trim() });
    settingsSaved.classList.remove("d-none");
    setTimeout(() => settingsSaved.classList.add("d-none"), 2500);
  });

  document.getElementById("clearBanner").addEventListener("click", () => {
    heroImageInput.value = "";
    heroImageFileInput.value = "";
    updateBannerPreview("");
    BmStore.saveSettings({ heroImage: "" });
    settingsSaved.classList.remove("d-none");
    setTimeout(() => settingsSaved.classList.add("d-none"), 2500);
  });

  /* ---------------- Videos ---------------- */
  const videoForm = document.getElementById("videoForm");
  const videoFileInput = document.getElementById("videoFileInput");
  const videoPreview = document.getElementById("videoPreview");
  const videoSaved = document.getElementById("videoSaved");
  let pendingVideoFile = null;

  if (videoFileInput) {
    videoFileInput.addEventListener("change", () => {
      const file = videoFileInput.files[0];
      if (!file) return;
      pendingVideoFile = file;
      videoPreview.src = URL.createObjectURL(file);
      videoPreview.classList.remove("d-none");
    });
  }

  if (videoForm) {
    videoForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!pendingVideoFile) {
        alert("Please choose a video file to upload first.");
        return;
      }
      const fd = new FormData(videoForm);
      const submitBtnEl = videoForm.querySelector("button[type=submit]");
      submitBtnEl.disabled = true;
      submitBtnEl.innerHTML = '<i class="bi bi-hourglass-split me-1"></i>Uploading…';
      try {
        await BmStore.addVideo({ title: fd.get("title").trim(), blob: pendingVideoFile });
        videoForm.reset();
        pendingVideoFile = null;
        videoPreview.src = "";
        videoPreview.classList.add("d-none");
        videoSaved.classList.remove("d-none");
        setTimeout(() => videoSaved.classList.add("d-none"), 2500);
        await renderVideoList();
      } catch (err) {
        console.error("Video upload failed:", err);
        alert("Couldn't save this video: " + (err && err.message ? err.message : "storage error") + "\n\nTry a smaller file, or free up disk space on this device.");
      } finally {
        submitBtnEl.disabled = false;
        submitBtnEl.innerHTML = '<i class="bi bi-cloud-upload-fill me-1"></i>Add Video';
      }
    });
  }

  async function renderVideoList() {
    const wrap = document.getElementById("videoListGrid");
    if (!wrap) return;
    let videos = [];
    try {
      videos = await BmStore.getVideos();
    } catch (err) {
      console.error("Couldn't load videos:", err);
    }
    document.getElementById("noVideosMsg").style.display = videos.length ? "none" : "block";
    wrap.innerHTML = videos.map(v => `
      <div class="col-sm-6 col-lg-4" data-id="${v.id}">
        <div class="p-2 h-100" style="border:1px solid rgba(27,31,34,0.08); border-radius:var(--radius);">
          <video data-video-id="${v.id}" controls style="width:100%;height:130px;object-fit:cover;border-radius:6px;background:#000;"></video>
          <div class="small fw-semibold mt-2 mb-2">${escapeHTML(v.title || "Untitled video")}</div>
          <button type="button" class="btn btn-sm btn-outline-danger w-100 video-delete-btn"><i class="bi bi-trash-fill me-1"></i>Delete</button>
        </div>
      </div>`).join("");

    wrap.querySelectorAll("video[data-video-id]").forEach(videoEl => {
      const v = videos.find(x => x.id === videoEl.getAttribute("data-video-id"));
      if (v && v.blob) videoEl.src = URL.createObjectURL(v.blob);
    });

    wrap.querySelectorAll(".video-delete-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const card = btn.closest("[data-id]");
        const id = card.getAttribute("data-id");
        if (confirm("Delete this video? This can't be undone.")) {
          await BmStore.deleteVideo(id);
          renderVideoList();
          renderKPIs();
        }
      });
    });
  }

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  renderAll();
});
