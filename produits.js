let cart = JSON.parse(localStorage.getItem("maisondeco_cart")) || [];

function saveCart() {
  localStorage.setItem("maisondeco_cart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = cart.reduce((n, item) => n + item.quantity, 0);
  const el = document.getElementById("cartCount");
  if (el) el.textContent = count;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function addToCart(id, nom, prix, qty = 1) {
  const item = cart.find((x) => x.id === id);
  if (item) {
    item.quantity += qty;
  } else {
    cart.push({ id, nom, prix, quantity: qty });
  }
  saveCart();
  alert(`✅ ${nom} ajouté!`);
}

function removeFromCart(id) {
  cart = cart.filter((x) => x.id !== id);
  saveCart();
}

function showCart() {
  const panel = document.getElementById("cartPanel");
  if (!panel) return;

  const list = document.getElementById("cartItems");
  let total = 0;

  list.innerHTML = "";

  if (cart.length === 0) {
    list.innerHTML =
      "<li style='padding:20px;text-align:center;color:#999'>Panier vide</li>";
  } else {
    cart.forEach((item) => {
      const amount = item.prix * item.quantity;
      total += amount;
      list.innerHTML += `
        <li>
          <div><strong>${item.nom}</strong><br/>x${item.quantity} @ ${item.prix} DT = ${amount} DT</div>
          <button class="btn btn-small btn-danger" onclick="removeFromCart('${item.id}');showCart()">🗑️</button>
        </li>
      `;
    });
  }

  const totalEl = document.getElementById("cartTotal");
  if (totalEl) totalEl.textContent = `Total: ${total} DT`;

  panel.classList.add("active");
}

function hideCart() {
  const panel = document.getElementById("cartPanel");
  if (panel) panel.classList.remove("active");
}

document.getElementById("openCart")?.addEventListener("click", showCart);
document.getElementById("closeCart")?.addEventListener("click", hideCart);

document.getElementById("clearCart")?.addEventListener("click", () => {
  if (confirm("Vider le panier?")) {
    cart = [];
    saveCart();
    showCart();
  }
});

document.getElementById("checkoutBtn")?.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("⚠️ Panier vide!");
  } else {
    window.location.href = "paiement.html";
  }
});

function bindProductCardEvents() {
  // add to cart
  document.querySelectorAll(".add-btn").forEach((btn) => {
    btn.removeEventListener("click", addBtnHandler);
    btn.addEventListener("click", addBtnHandler);
  });

  // detail modal
  document.querySelectorAll(".detail-btn").forEach((btn) => {
    btn.removeEventListener("click", detailBtnHandler);
    btn.addEventListener("click", detailBtnHandler);
  });

  // qty buttons
  document.querySelectorAll(".qty-btn").forEach((btn) => {
    btn.removeEventListener("click", qtyBtnHandler);
    btn.addEventListener("click", qtyBtnHandler);
  });
}

function addBtnHandler(e) {
  const card = e.target.closest(".product-card");
  const id = card.dataset.id;
  const nom = card.querySelector("h3").textContent;
  const prix = parseFloat(card.dataset.prix) || 0;
  const qty = parseInt(card.querySelector(".qty-input").value) || 1;

  addToCart(id, nom, prix, qty);
  card.querySelector(".qty-input").value = 1;
}

function detailBtnHandler(e) {
  const card = e.target.closest(".product-card");

  document.getElementById("modalImg").src = card.querySelector("img").src;
  document.getElementById("modalTitle").textContent =
    card.querySelector("h3").textContent;
  document.getElementById("modalDesc").textContent = card.dataset.desc || "";
  document.getElementById("modalPrice").textContent = card.dataset.prix + " DT";
  document.getElementById("modalStock").textContent =
    "Stock: " + card.dataset.stock;
  document.getElementById("modalQty").max = card.dataset.stock;
  document.getElementById("modalQty").value = 1;

  const modalAdd = document.getElementById("modalAdd");
  modalAdd.onclick = () => {
    const nom = document.getElementById("modalTitle").textContent;
    const prix =
      parseFloat(document.getElementById("modalPrice").textContent) || 0;
    const qty = parseInt(document.getElementById("modalQty").value) || 1;
    addToCart(card.dataset.id, nom, prix, qty);
    document.getElementById("productModal").classList.add("hidden");
  };

  document.getElementById("productModal").classList.remove("hidden");
}

function qtyBtnHandler(e) {
  const input = e.target.closest(".qty-selector").querySelector(".qty-input");
  const val = parseInt(input.value) || 1;
  const max = parseInt(input.max) || 1;

  if (e.target.textContent === "+") {
    if (val < max) input.value = val + 1;
  } else {
    if (val > 1) input.value = val - 1;
  }
}

const modal = document.getElementById("productModal");
const modalClose = document.getElementById("modalClose");
const modalAdd = document.getElementById("modalAdd");

// detail handlers are bound in bindProductCardEvents

modalClose?.addEventListener("click", () => modal.classList.add("hidden"));
modal?.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.add("hidden");
});

document.getElementById("modalInc")?.addEventListener("click", () => {
  const input = document.getElementById("modalQty");
  const val = parseInt(input.value);
  if (val < parseInt(input.max)) input.value = val + 1;
});

document.getElementById("modalDec")?.addEventListener("click", () => {
  const input = document.getElementById("modalQty");
  const val = parseInt(input.value);
  if (val > 1) input.value = val - 1;
});

function filter() {
  const search = (
    document.getElementById("searchInput")?.value || ""
  ).toLowerCase();
  const cat = document.getElementById("categoryFilter")?.value || "all";
  const maxPrice = parseInt(
    document.getElementById("priceRange")?.value || 2000
  );
  const sort = document.getElementById("sortSelect")?.value || "default";

  let cards = Array.from(document.querySelectorAll(".product-card"));

  cards = cards.filter((card) => {
    const nom = card.querySelector("h3").textContent.toLowerCase();
    const prix = parseInt(card.dataset.prix);
    const catCard = card.dataset.category;

    return (
      nom.includes(search) &&
      (cat === "all" || catCard === cat) &&
      prix <= maxPrice
    );
  });

  if (sort === "prix-asc")
    cards.sort((a, b) => parseInt(a.dataset.prix) - parseInt(b.dataset.prix));
  else if (sort === "prix-desc")
    cards.sort((a, b) => parseInt(b.dataset.prix) - parseInt(a.dataset.prix));
  else if (sort === "nom")
    cards.sort((a, b) =>
      a
        .querySelector("h3")
        .textContent.localeCompare(b.querySelector("h3").textContent)
    );

  const grid = document.getElementById("produitsGrid");
  if (grid) {
    grid.innerHTML = "";
    cards.forEach((card) => grid.appendChild(card));
  }

  const count = document.getElementById("resultsCount");
  if (count)
    count.textContent = `${cards.length} produit${
      cards.length !== 1 ? "s" : ""
    }`;
}

document.getElementById("searchInput")?.addEventListener("input", filter);
document.getElementById("categoryFilter")?.addEventListener("change", filter);
document.getElementById("priceRange")?.addEventListener("input", (e) => {
  document.getElementById("priceValue").textContent = e.target.value;
  filter();
});
document.getElementById("sortSelect")?.addEventListener("change", filter);

document.getElementById("clearFilters")?.addEventListener("click", () => {
  if (document.getElementById("searchInput"))
    document.getElementById("searchInput").value = "";
  if (document.getElementById("categoryFilter"))
    document.getElementById("categoryFilter").value = "all";
  if (document.getElementById("priceRange"))
    document.getElementById("priceRange").value = "2000";
  if (document.getElementById("sortSelect"))
    document.getElementById("sortSelect").value = "default";
  if (document.getElementById("priceValue"))
    document.getElementById("priceValue").textContent = "2000";
  filter();
});

document.getElementById("gridView")?.addEventListener("click", () => {
  document.getElementById("produitsGrid").classList.remove("list-view");
  document.getElementById("gridView").classList.add("active");
  document.getElementById("listView").classList.remove("active");
});

document.getElementById("listView")?.addEventListener("click", () => {
  document.getElementById("produitsGrid").classList.add("list-view");
  document.getElementById("listView").classList.add("active");
  document.getElementById("gridView").classList.remove("active");
});

async function loadProductsFromServer() {
  try {
    const res = await fetch("/get_products.php");
    if (!res.ok) throw new Error("Network response not ok");
    const products = await res.json();
    renderProducts(products);
  } catch (err) {
    console.warn("Could not load products from server:", err);
    // keep any static HTML cards if present
  }
}

function renderProducts(products) {
  const grid = document.getElementById("produitsGrid");
  if (!grid) return;
  grid.innerHTML = "";

  products.forEach((p) => {
    const article = document.createElement("article");
    article.className = "product-card";
    article.dataset.id = p.id;
    article.dataset.prix = p.prix;
    article.dataset.stock = p.stock;
    article.dataset.category = (p.categorie || "").toLowerCase();
    article.dataset.desc = p.description || "";
    article.dataset.name = p.nom || "";

    article.innerHTML = `
      <div class="product-image">
        <img src="${escapeHtml(p.image || "")}" alt="${escapeHtml(
      p.nom || ""
    )}" onerror="this.src='https://via.placeholder.com/300?text=No+Image'" />
        <div class="product-overlay">
          <button class="btn btn-primary btn-small detail-btn">Aperçu rapide</button>
        </div>
      </div>
      <div class="product-info">
        <h3>${escapeHtml(p.nom || "")}</h3>
        <p class="product-desc">${escapeHtml(
          (p.description || "").slice(0, 120)
        )}</p>
        <div class="product-price"><span class="price-current">${
          p.prix
        } DT</span></div>
        <p class="stock-info"><span class="stock-status positive">✓ En stock (${
          p.stock
        })</span></p>
        <div class="product-actions">
          <div class="qty-selector">
            <button class="qty-btn">-</button>
            <input type="number" min="1" max="${
              p.stock
            }" value="1" class="qty-input" />
            <button class="qty-btn">+</button>
          </div>
          <button class="btn btn-primary add-btn">🛒 Ajouter</button>
        </div>
      </div>
    `;

    grid.appendChild(article);
  });

  // bind interactions for the newly created cards
  bindProductCardEvents();
  updateCartCount();

  // update results counter
  const count = document.getElementById("resultsCount");
  if (count)
    count.textContent = `${products.length} produit${
      products.length !== 1 ? "s" : ""
    }`;
}

window.addEventListener("DOMContentLoaded", () => {
  loadProductsFromServer();
  updateCartCount();
});
