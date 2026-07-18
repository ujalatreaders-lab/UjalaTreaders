document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("productGrid");
  if (!grid) return; // not on products page

  const allProducts = BmStore.getProducts();
  const params = new URLSearchParams(window.location.search);
  let activeCat = params.get("cat") || "all";
  let searchTerm = params.get("q") || "";

  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");
  const catFilterList = document.getElementById("catFilterList");
  const resultsCount = document.getElementById("resultsCount");
  const emptyState = document.getElementById("emptyState");

  searchInput.value = searchTerm;

  function renderCatFilters() {
    const items = [`
      <button class="cat-filter-btn ${activeCat === 'all' ? 'active' : ''}" data-cat="all">
        <span><i class="bi bi-grid-fill me-2"></i>All Products</span>
        <span class="count">${allProducts.length}</span>
      </button>`];
    BM_CATEGORIES.forEach(c => {
      const count = allProducts.filter(p => p.category === c.slug).length;
      items.push(`
      <button class="cat-filter-btn ${activeCat === c.slug ? 'active' : ''}" data-cat="${c.slug}">
        <span><i class="bi ${c.icon} me-2"></i>${c.name}</span>
        <span class="count">${count}</span>
      </button>`);
    });
    catFilterList.innerHTML = items.join("");
    catFilterList.querySelectorAll(".cat-filter-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        activeCat = btn.getAttribute("data-cat");
        renderCatFilters();
        renderProducts();
      });
    });
  }

  function renderProducts() {
    let list = allProducts.slice();

    if (activeCat !== "all") list = list.filter(p => p.category === activeCat);

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        bmCategoryName(p.category).toLowerCase().includes(q) ||
        (p.desc || "").toLowerCase().includes(q)
      );
    }

    switch (sortSelect.value) {
      case "price-asc": list.sort((a, b) => a.price - b.price); break;
      case "price-desc": list.sort((a, b) => b.price - a.price); break;
      case "name-asc": list.sort((a, b) => a.name.localeCompare(b.name)); break;
      default: list.sort((a, b) => (b.featured === true) - (a.featured === true));
    }

    resultsCount.textContent = `Showing ${list.length} of ${allProducts.length} products`;

    if (list.length === 0) {
      grid.innerHTML = "";
      emptyState.classList.remove("d-none");
    } else {
      emptyState.classList.add("d-none");
      grid.innerHTML = list.map(productCardHTML).join("");
    }
  }

  searchInput.addEventListener("input", () => {
    searchTerm = searchInput.value;
    renderProducts();
  });
  sortSelect.addEventListener("change", renderProducts);

  renderCatFilters();
  renderProducts();

  const footerCats = document.getElementById("footerCats");
  if (footerCats) {
    footerCats.innerHTML = BM_CATEGORIES.slice(0, 6).map(c =>
      `<li><a href="products.html?cat=${c.slug}">${c.name}</a></li>`).join("");
  }
});
