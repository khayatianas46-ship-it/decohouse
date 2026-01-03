let cart = JSON.parse(localStorage.getItem("maisondeco_cart") || "[]");
const cartCountEl = document.getElementById("cartCount");
const cartPanel = document.getElementById("cartPanel");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const openCartBtn = document.getElementById("openCart");
const closeCartBtn = document.getElementById("closeCart");
const clearCartBtn = document.getElementById("clearCart");
const checkoutBtn = document.getElementById("checkoutBtn");

function saveCart() {
  localStorage.setItem("maisondeco_cart", JSON.stringify(cart));
}

function updateCartCount() {
  if (cartCountEl)
    cartCountEl.textContent = cart.reduce((s, i) => s + i.quantity, 0);
}

function renderCart() {
  if (!cartItemsEl) return;
  cartItemsEl.innerHTML = "";
  let total = 0;
  cart.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `<div>${item.nom} x ${item.quantity}</div><div>${
      item.prix * item.quantity
    } DT</div>`;
    cartItemsEl.appendChild(li);
    total += item.prix * item.quantity;
  });
  if (cartTotalEl) cartTotalEl.textContent = `Total : ${total} DT`;
  updateCartCount();
}

document.querySelectorAll(".add-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    const id = card.dataset.id;
    const nom = card.querySelector("h3").innerText;
    const prix = Number(card.dataset.prix);
    const stock = Number(card.dataset.stock);
    const qInput = card.querySelector("input[type=number]");
    let q = Number(qInput.value) || 1;
    const existing = cart.find((i) => i.id == id);
    if (existing) {
      if (existing.quantity + q > stock) {
        alert("Stock insuffisant");
        return;
      }
      existing.quantity += q;
    } else {
      if (q > stock) {
        alert("Stock insuffisant");
        return;
      }
      cart.push({ id, nom, prix, quantity: q });
    }
    saveCart();
    renderCart();
    alert(nom + " ajouté au panier");
  });
});

if (openCartBtn)
  openCartBtn.addEventListener("click", () => {
    if (cartPanel) cartPanel.classList.add("visible");
    renderCart();
  });
if (closeCartBtn)
  closeCartBtn.addEventListener("click", () => {
    if (cartPanel) cartPanel.classList.remove("visible");
  });
if (clearCartBtn)
  clearCartBtn.addEventListener("click", () => {
    cart = [];
    saveCart();
    renderCart();
  });
if (checkoutBtn)
  checkoutBtn.addEventListener("click", () => {
    window.location.href = "paiement.html";
  });

// paiement page: show order total
window.addEventListener("DOMContentLoaded", () => {
  renderCart();
  const orderSummary = document.getElementById("orderSummary");
  if (orderSummary) {
    const total = cart.reduce((s, i) => s + i.prix * i.quantity, 0);
    orderSummary.textContent = "Total à payer : " + total + " DT";
  }
  // simple auth form simulation
  const authForm = document.getElementById("authForm");
  if (authForm) {
    authForm.addEventListener("submit", (e) => {
      e.preventDefault();
      alert("Connexion/Inscription simulée");
    });
  }
  // admin basic buttons
  const addProd = document.getElementById("addProd");
  if (addProd)
    addProd.addEventListener("click", () =>
      alert("Produit ajouté (simulation)")
    );
  const editProd = document.getElementById("editProd");
  if (editProd)
    editProd.addEventListener("click", () =>
      alert("Produit modifié (simulation)")
    );
  const delProd = document.getElementById("delProd");
  if (delProd)
    delProd.addEventListener("click", () =>
      alert("Produit supprimé (simulation)")
    );

  // paiement form
  const paiementForm = document.getElementById("paiementForm");
  if (paiementForm) {
    paiementForm.addEventListener("submit", (e) => {
      e.preventDefault();

      // Vérifier si le panier est vide
      if (cart.length === 0) {
        alert(
          "Votre panier est vide. Vous ne pouvez pas effectuer de paiement."
        );
        return; // Stoppe le processus
      }

      const total = cart.reduce((s, i) => s + i.prix * i.quantity, 0);
      if (total <= 0) {
        alert("Le montant total est invalide. Vérifiez votre panier.");
        return;
      }

      alert("Paiement simulé : Merci pour votre commande !");
      cart = [];
      saveCart();
      renderCart();
      window.location.href = "produits.html";
    });
  }

  /* === Search / Filter / Sort === */
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  const sortSelect = document.getElementById("sortSelect");
  const clearFiltersBtn = document.getElementById("clearFilters");
  const produitsGrid = document.getElementById("produitsGrid");

  function getAllProductCards() {
    return Array.from(produitsGrid.querySelectorAll(".card"));
  }

  function applyFiltersAndSort() {
    const q = searchInput.value.trim().toLowerCase();
    const cat = categoryFilter.value;
    const sort = sortSelect.value;

    let cards = getAllProductCards();

    // Filter by search & category
    cards.forEach((card) => {
      const title = card.querySelector("h3").innerText.toLowerCase();
      const desc = (card.dataset.desc || "").toLowerCase();
      const category = card.dataset.category || "all";
      const matchesQ = (title + " " + desc).includes(q);
      const matchesCat = cat === "all" || category === cat;
      card.style.display = matchesQ && matchesCat ? "" : "none";
    });

    // Sorting: reorder DOM nodes by price
    if (sort === "price-asc" || sort === "price-desc") {
      const visibleCards = getAllProductCards().filter(
        (c) => c.style.display !== "none"
      );
      visibleCards.sort((a, b) => {
        const pa = Number(a.dataset.prix),
          pb = Number(b.dataset.prix);
        return sort === "price-asc" ? pa - pb : pb - pa;
      });
      // append in order
      visibleCards.forEach((c) => produitsGrid.appendChild(c));
    }
  }

  if (searchInput) searchInput.addEventListener("input", applyFiltersAndSort);
  if (categoryFilter)
    categoryFilter.addEventListener("change", applyFiltersAndSort);
  if (sortSelect) sortSelect.addEventListener("change", applyFiltersAndSort);
  if (clearFiltersBtn)
    clearFiltersBtn.addEventListener("click", () => {
      searchInput.value = "";
      categoryFilter.value = "all";
      sortSelect.value = "default";
      applyFiltersAndSort();
    });

  /* === Product detail modal === */
  const modal = document.getElementById("productModal");
  const modalImg = document.getElementById("modalImg");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalPrice = document.getElementById("modalPrice");
  const modalQty = document.getElementById("modalQty");
  const modalAdd = document.getElementById("modalAdd");
  const modalClose = document.getElementById("modalClose");

  let modalActiveCard = null;

  document.querySelectorAll(".detail-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const card = e.target.closest(".card");
      modalActiveCard = card;
      modalImg.src = card.querySelector("img").src;
      modalTitle.innerText = card.querySelector("h3").innerText;
      modalDesc.innerText = card.dataset.desc || "Description non disponible.";
      modalPrice.innerText = "Prix : " + card.dataset.prix + " DT";
      modalQty.value = 1;
      modal.classList.remove("hidden");
    });
  });

  if (modalClose)
    modalClose.addEventListener("click", () => modal.classList.add("hidden"));
  if (modalAdd)
    modalAdd.addEventListener("click", () => {
      // simulate clicking add on the underlying card with qty
      if (!modalActiveCard) return;
      const q = Number(modalQty.value) || 1;
      const qInput = modalActiveCard.querySelector('input[type="number"]');
      qInput.value = q;
      modalActiveCard.querySelector(".add-btn").click();
      modal.classList.add("hidden");
    });

  /* === Ensure add-btn handlers still work (if you replaced script, rebind them) */
  function bindAddButtons() {
    document.querySelectorAll(".add-btn").forEach((btn) => {
      if (btn._bound) return; // avoid double-binding
      btn._bound = true;
      btn.addEventListener("click", (e) => {
        // existing add-to-cart logic (simple version)
        const card = e.target.closest(".card");
        const id = card.dataset.id;
        const nom = card.querySelector("h3").innerText;
        const prix = Number(card.dataset.prix);
        const stock = Number(card.dataset.stock);
        const qInput = card.querySelector('input[type="number"]');
        let q = Number(qInput.value) || 1;
        // load cart from localStorage
        let cart = JSON.parse(localStorage.getItem("maisondeco_cart") || "[]");
        const existing = cart.find((i) => i.id == id);
        if (existing) {
          if (existing.quantity + q > stock) {
            alert("Stock insuffisant");
            return;
          }
          existing.quantity += q;
        } else {
          if (q > stock) {
            alert("Stock insuffisant");
            return;
          }
          cart.push({ id, nom, prix, quantity: q });
        }
        localStorage.setItem("maisondeco_cart", JSON.stringify(cart));
        // update cart count UI if present
        const countEl = document.getElementById("cartCount");
        if (countEl)
          countEl.textContent = cart.reduce((s, i) => s + i.quantity, 0);
        alert(nom + " ajouté au panier");
      });
    });
  }

  // initial bind
  bindAddButtons();
  function chargerDonneesAdmin() {
    chargerProduitsPourAdmin();
    chargerCommandesPourAdmin();
    setupAdminButtons();
  }

  function chargerProduitsPourAdmin() {
    const adminTable = document.getElementById("adminProducts");
    if (!adminTable) return;

    const tbody = adminTable.querySelector("tbody");

    // Si pas de produits chargés, charger depuis API
    if (produits.length === 0) {
      chargerProduitsDepuisBD().then(() => {
        afficherProduitsDansAdmin();
      });
    } else {
      afficherProduitsDansAdmin();
    }
  }

  function afficherProduitsDansAdmin() {
    const tbody = document.querySelector("#adminProducts tbody");
    if (!tbody) return;

    tbody.innerHTML = produits
      .map(
        (prod) => `
        <tr>
            <td>${prod.title}</td>
            <td>${prod.price} DT</td>
            <td>${prod.stock}</td>
            <td>
                <img src="${prod.image_url}" 
                     style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;"
                     onerror="this.src='https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=100&q=60'">
            </td>
        </tr>
    `
      )
      .join("");
  }

  function chargerCommandesPourAdmin() {
    const adminOrders = document.getElementById("adminOrders");
    if (!adminOrders) return;

    const tbody = adminOrders.querySelector("tbody");

    // Simulation de commandes (remplace par API réelle plus tard)
    const commandes = [
      {
        id: "001",
        client: "anas.k",
        date: "21/10/2025",
        total: "120 DT",
        statut: "Livrée",
      },
      {
        id: "002",
        client: "mohamed.r",
        date: "20/10/2025",
        total: "85 DT",
        statut: "En cours",
      },
      {
        id: "003",
        client: "sarah.m",
        date: "19/10/2025",
        total: "200 DT",
        statut: "Confirmée",
      },
    ];

    tbody.innerHTML = commandes
      .map(
        (cmd) => `
        <tr>
            <td>${cmd.id}</td>
            <td>${cmd.client}</td>
            <td>${cmd.date}</td>
            <td>${cmd.total}</td>
            <td><span class="status ${
              cmd.statut === "Livrée" ? "" : "pending"
            }">${cmd.statut}</span></td>
        </tr>
    `
      )
      .join("");
  }

  function setupAdminButtons() {
    // Bouton Ajouter
    document.getElementById("addProd")?.addEventListener("click", function () {
      const nom = document.getElementById("pName").value;
      const prix = document.getElementById("pPrice").value;
      const stock = document.getElementById("pStock").value;
      const image = document.getElementById("pImage").value;

      if (!nom || !prix || !stock || !image) {
        alert("❌ Veuillez remplir tous les champs");
        return;
      }

      // Simulation d'ajout
      const nouveauProduit = {
        id: Date.now(),
        title: nom,
        price: parseFloat(prix),
        stock: parseInt(stock),
        category: "divers",
        description: "Nouveau produit ajouté",
        image_url: image,
      };

      produits.push(nouveauProduit);
      afficherProduitsDansAdmin();

      alert(`✅ Produit "${nom}" ajouté avec succès!`);
      document.getElementById("adminForm").reset();
    });

    // Bouton Modifier
    document.getElementById("editProd")?.addEventListener("click", function () {
      alert("🛠️ Fonction modification - Sélectionnez un produit à modifier");
    });

    // Bouton Supprimer
    document.getElementById("delProd")?.addEventListener("click", function () {
      alert("🗑️ Fonction suppression - Sélectionnez un produit à supprimer");
    });
  }

  // Dans loadPageData, ajoute le cas admin
  function loadPageData(pageId) {
    switch (pageId) {
      case "produits":
        chargerProduitsDepuisBD();
        break;
      case "utilisateur":
        updateAuthUI();
        break;
      case "paiement":
        updateOrderSummary();
        setupPaiement();
        break;
      case "admin":
        chargerDonneesAdmin(); // ✅ AJOUTE ÇA
        break;
    }
  }
  function afficherProduits(produits) {
    const grid = document.getElementById("produitsGrid");
    if (!grid) {
      console.error("❌ Element produitsGrid introuvable");
      return;
    }

    if (produits.length === 0) {
      grid.innerHTML =
        '<p style="text-align: center; color: #999;">Aucun produit disponible</p>';
      return;
    }

    grid.innerHTML = produits
      .map(
        (prod) => `
        <article class="card" data-id="${prod.id}" data-prix="${prod.price}" 
                 data-stock="${prod.stock}" data-category="${prod.category}" 
                 data-desc="${prod.description}">
            <img src="${prod.image_url}" alt="${prod.title}" 
                 onerror="this.src='https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=300&q=60'">
            <h3>${prod.title}</h3>
            <p>Prix : <strong>${prod.price} DT</strong></p>
            <p>Stock : <strong>${prod.stock}</strong></p>
            <div class="meta">
                <input type="number" min="1" max="${prod.stock}" value="1" />
                <div class="card-actions">
                    <button class="btn add-btn">Ajouter</button>
                    <button class="btn ghost detail-btn">Détails</button>
                </div>
            </div>
        </article>
    `
      )
      .join("");

    console.log("✅ Produits affichés:", produits.length + " produits");

    // Rebinder les événements
    bindProductEvents();
    setupFilterSearch();
  }
  const ADMIN_CODE = "1234";

  function setupAdminAccess() {
    const adminPanel = document.getElementById("adminPanel");
    const adminLogin = document.getElementById("adminLogin");

    if (!adminPanel) return;

    const isAdminAuthenticated = sessionStorage.getItem("adminAuth") === "true";

    if (isAdminAuthenticated) {
      showAdminPanel();
    } else {
      showAdminLogin();
    }
  }

  function showAdminLogin() {
    const adminPanel = document.getElementById("adminPanel");
    const adminLogin = document.getElementById("adminLogin");

    if (!adminLogin) return;

    adminPanel.style.display = "none";
    adminLogin.style.display = "block";

    const loginForm = document.getElementById("adminLoginForm");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const codeInput = document.getElementById("adminCode");
        const enteredCode = codeInput.value.trim();

        if (enteredCode === ADMIN_CODE) {
          sessionStorage.setItem("adminAuth", "true");
          showAdminPanel();
          alert("✅ Accès admin accordé");
          codeInput.value = "";
        } else {
          alert("❌ Code incorrect. Accès refusé.");
          codeInput.value = "";
        }
      });
    }
  }

  function showAdminPanel() {
    const adminPanel = document.getElementById("adminPanel");
    const adminLogin = document.getElementById("adminLogin");

    if (adminPanel) adminPanel.style.display = "block";
    if (adminLogin) adminLogin.style.display = "none";

    // Charger les données admin
    chargerDonneesAdmin();

    // Bouton déconnexion
    const logoutBtn = document.getElementById("adminLogout");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        sessionStorage.removeItem("adminAuth");
        showAdminLogin();
        alert("Déconnexion effectuée");
      });
    }
  }

  // Appeler au chargement si on est sur la page admin
  window.addEventListener("DOMContentLoaded", () => {
    const adminSection = document.getElementById("adminSection");
    if (adminSection) {
      setupAdminAccess();
    }

    // ...existing code...
  });
});
