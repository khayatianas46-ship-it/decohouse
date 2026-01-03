/* ==================== ADMIN AUTHENTICATION ==================== */

const ADMIN_CODE = "1234"; // Code d'accès admin

document.addEventListener("DOMContentLoaded", () => {
  checkAdminAuth();
  setupAdminLogin();
  setupTabNavigation();
  loadAdminData();
});

// Ensure the produits form does not have a lingering onsubmit handler
document.addEventListener('DOMContentLoaded', () => {
  const produitsForm = document.getElementById('produitsForm');
  if (produitsForm) produitsForm.onsubmit = null;
  const addBtn = document.getElementById('addProd');
  if (addBtn && produitsForm) {
    addBtn.addEventListener('click', (e) => {
      // If the button is in edit mode let the edit handler take over
      if (addBtn.dataset.editIndex) return;
      // Programmatic submit bypasses any onsubmit event handlers that call preventDefault
      produitsForm.submit();
    });
  }
});

/* ==================== AUTHENTICATION ==================== */

function checkAdminAuth() {
  const isAdminLoggedIn = sessionStorage.getItem("admin_authenticated");

  if (isAdminLoggedIn === "true") {
    document.getElementById("adminLoginModal").classList.add("hidden");
    document.getElementById("adminDashboard").classList.remove("hidden");
  } else {
    document.getElementById("adminLoginModal").classList.remove("hidden");
    document.getElementById("adminDashboard").classList.add("hidden");
  }
}

function setupAdminLogin() {
  const loginForm = document.getElementById("adminLoginForm");
  const adminCode = document.getElementById("adminCode");

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const enteredCode = adminCode.value.trim();

    if (enteredCode === ADMIN_CODE) {
      sessionStorage.setItem("admin_authenticated", "true");
      adminCode.value = "";
      checkAdminAuth();
      alert("Accès autorisé!");
    } else {
      alert("Code incorrect. Essayez encore.");
      adminCode.value = "";
      adminCode.focus();
    }
  });

  // Logout button
  const logoutBtn = document.getElementById("logoutAdminBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      if (confirm("Êtes-vous sûr de vouloir vous déconnecter?")) {
        sessionStorage.removeItem("admin_authenticated");
        checkAdminAuth();
        alert("✅ Déconnexion réussie");
      }
    });
  }
}

/* ==================== TAB NAVIGATION ==================== */

function setupTabNavigation() {
  const tabBtns = document.querySelectorAll(".tab-btn");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Remove active class from all buttons and sections
      tabBtns.forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".admin-section").forEach((s) => {
        s.classList.remove("active-tab");
      });

      // Add active class to clicked button and corresponding section
      btn.classList.add("active");
      const tabId = btn.dataset.tab + "-tab";
      document.getElementById(tabId).classList.add("active-tab");
    });
  });
}

/* ==================== LOAD ADMIN DATA ==================== */

function loadAdminData() {
  loadProducts();
  loadOrders();
  loadUsers();
  updateStats();
}

/* ==================== PRODUCTS MANAGEMENT ==================== */

function loadProducts() {
  const tbody = document.querySelector("#adminProducts tbody");
  tbody.innerHTML = "";

  // Try to load products from the server (DB). If it fails, fall back to localStorage.
  fetch('get_products.php')
    .then((res) => {
      if (!res.ok) throw new Error('Network response was not ok');
      return res.json();
    })
    .then((products) => {
      if (!Array.isArray(products) || products.length === 0) {
        document.getElementById('emptyProducts').style.display = 'block';
        return;
      }
      document.getElementById('emptyProducts').style.display = 'none';
      products.forEach((product, index) => {
        const row = `
          <tr>
            <td>${product.id}</td>
            <td>${escapeHtml(product.nom)}</td>
            <td>${escapeHtml(product.categorie || 'N/A')}</td>
            <td>${product.prix} DT</td>
            <td>${product.stock}</td>
            <td><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.nom)}" /></td>
            <td class="actions-cell">
              <button class="btn btn-secondary btn-small" onclick="editProductDB(${product.id})">✏️ Éditer</button>
              <button class="btn btn-danger btn-small" onclick="deleteProductDB(${product.id})">🗑️ Supprimer</button>
            </td>
          </tr>
        `;
        tbody.innerHTML += row;
      });
      // update totalProducts to match DB count
      document.getElementById('totalProducts').textContent = products.length;
      // when using fallback localStorage, update totalProducts accordingly
      document.getElementById('totalProducts').textContent = products.length;
    })
    .catch(() => {
      // fallback to localStorage-driven UI
      const productsList = localStorage.getItem("maisondeco_products");
      const products = productsList
        ? JSON.parse(productsList)
        : getDefaultProducts();

      if (products.length === 0) {
        document.getElementById("emptyProducts").style.display = "block";
        return;
      }
      document.getElementById("emptyProducts").style.display = "none";

      products.forEach((product, index) => {
        const row = `
          <tr>
            <td>${index + 1}</td>
            <td>${escapeHtml(product.nom)}</td>
            <td>${escapeHtml(product.categorie || 'N/A')}</td>
            <td>${product.prix} DT</td>
            <td>${product.stock}</td>
            <td><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.nom)}" /></td>
            <td class="actions-cell">
              <button class="btn btn-secondary btn-small" onclick="editProduct(${index})">✏️ Éditer</button>
              <button class="btn btn-danger btn-small" onclick="deleteProduct(${index})">🗑️ Supprimer</button>
            </td>
          </tr>
        `;
        tbody.innerHTML += row;
      });
    });
}

// small helper to escape HTML in strings used in templates
function escapeHtml(str) {
  if (!str && str !== 0) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getDefaultProducts() {
  return [
    {
      nom: "Lampe Moderne",
      categorie: "Éclairage",
      prix: 150,
      stock: 5,
      image:
        "https://images.unsplash.com/photo-1565636192335-14f1d1265188?auto=format&fit=crop&w=100&q=60",
      description: "Lampe élégante pour salon",
    },
    {
      nom: "Coussin Velours",
      categorie: "Textiles",
      prix: 45,
      stock: 12,
      image:
        "https://images.unsplash.com/photo-1578500494198-246f612d03b3?auto=format&fit=crop&w=100&q=60",
      description: "Coussin confortable et stylé",
    },
    {
      nom: "Vase Décoratif",
      categorie: "Décoration",
      prix: 65,
      stock: 8,
      image:
        "https://images.unsplash.com/photo-1578500494198-246f612d03b3?auto=format&fit=crop&w=100&q=60",
      description: "Vase moderne en céramique",
    },
  ];
}

// The form submission is handled by `save_product.php` on the server.
// Remove client-side interception so the browser performs a normal POST.

function editProduct(index) {
  const products =
    JSON.parse(localStorage.getItem("maisondeco_products")) || [];
  const product = products[index];

  document.getElementById("pName").value = product.nom;
  document.getElementById("pCategory").value = product.categorie || "";
  document.getElementById("pPrice").value = product.prix;
  document.getElementById("pStock").value = product.stock;
  document.getElementById("pDesc").value = product.description || "";
  document.getElementById("pImage").value = product.image;

  // Change button to update mode
  const addBtn = document.getElementById("addProd");
  addBtn.textContent = "Mettre à jour";
  addBtn.dataset.editIndex = index;

  // Update form submit handler
  const form = document.getElementById("produitsForm");
  form.onsubmit = (e) => {
    e.preventDefault();

    const updatedProduct = {
      nom: document.getElementById("pName").value,
      categorie: document.getElementById("pCategory").value,
      prix: parseFloat(document.getElementById("pPrice").value),
      stock: parseInt(document.getElementById("pStock").value),
      description: document.getElementById("pDesc").value,
      image: document.getElementById("pImage").value,
    };

    products[index] = updatedProduct;
    localStorage.setItem("maisondeco_products", JSON.stringify(products));

    form.reset();
    addBtn.textContent = "Ajouter Produit";
    delete addBtn.dataset.editIndex;
    form.onsubmit = null;
    loadProducts();
    updateStats();
    alert("✅ Produit mis à jour!");
  };

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Edit a product loaded from DB: populate form and set update mode
async function editProductDB(id) {
  try {
    const res = await fetch(`/get_product.php?id=${id}`);
    if (!res.ok) throw new Error('Product not found');
    const product = await res.json();
    document.getElementById('pId').value = product.id;
    document.getElementById('pName').value = product.nom;
    document.getElementById('pCategory').value = product.categorie || '';
    document.getElementById('pPrice').value = product.prix;
    document.getElementById('pStock').value = product.stock;
    document.getElementById('pDesc').value = product.description || '';
    document.getElementById('pImage').value = product.image || '';

    const addBtn = document.getElementById('addProd');
    addBtn.textContent = 'Mettre à jour';
    addBtn.dataset.editIndex = product.id;
    // ensure form will submit to PHP (no client-side interception)
    const form = document.getElementById('produitsForm');
    form.onsubmit = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    alert('Impossible de charger le produit pour modification.');
  }
}

// Delete product from DB
function deleteProductDB(id) {
  if (!confirm('Êtes-vous sûr de vouloir supprimer ce produit de la base de données?')) return;
  // redirect to delete endpoint
  window.location.href = `/delete_product.php?id=${id}`;
}

function deleteProduct(index) {
  if (confirm("Êtes-vous sûr de vouloir supprimer ce produit?")) {
    const products =
      JSON.parse(localStorage.getItem("maisondeco_products")) || [];
    products.splice(index, 1);
    localStorage.setItem("maisondeco_products", JSON.stringify(products));
    loadProducts();
    updateStats();
    alert("✅ Produit supprimé!");
  }
}

document.getElementById("resetForm")?.addEventListener("click", () => {
  document.getElementById("produitsForm").reset();
  const addBtn = document.getElementById("addProd");
  addBtn.textContent = "➕ Ajouter Produit";
  delete addBtn.dataset.editIndex;
});

/* ==================== ORDERS MANAGEMENT ==================== */

function loadOrders() {
  const tbody = document.querySelector("#adminOrders tbody");
  tbody.innerHTML = "";

  console.log('loading orders from /get_orders.php');
  fetch('/get_orders.php')
    .then((res) => {
      console.log('get_orders.php status', res.status);
      if (!res.ok) throw new Error('Network response was not ok');
      return res.json();
    })
    .then((orders) => {
      if (!Array.isArray(orders) || orders.length === 0) {
        document.getElementById('emptyOrders').style.display = 'block';
        return;
      }
      document.getElementById('emptyOrders').style.display = 'none';

      orders.forEach((order) => {
        const itemsText = (order.items || []).map(it => `${escapeHtml(it.nom || it.id)} (x${it.quantity})`).join(', ');
        const statusLabel = order.status === 'accepted' ? 'Acceptée' : (order.status === 'rejected' ? 'Rejetée' : 'Nouveau');
        const statusClass = order.status === 'accepted' ? 'status-accepted' : (order.status === 'rejected' ? 'status-rejected' : 'status-new');
        const row = `
          <tr>
            <td>${order.id}</td>
            <td>${escapeHtml(order.user_name )}</td>
            <td>${escapeHtml(order.email)}</td>
            <td>${escapeHtml(order.created_at)}</td>
            <td>${order.total} DT</td>
            <td>${escapeHtml(itemsText)}</td>
            <td><span class="status ${statusClass}">${statusLabel}</span></td>
            <td class="actions-cell">
              <button class="btn btn-success btn-small" onclick="handleOrderAction(${order.id}, 'accept')">✅ Accepter</button>
              <button class="btn btn-warning btn-small" onclick="handleOrderAction(${order.id}, 'reject')">⚠️ Rejeter</button>
              <button class="btn btn-danger btn-small" onclick="deleteOrder(${order.id})">🗑️ Supprimer</button>
            </td>
          </tr>
        `;
        tbody.innerHTML += row;
      });
      // update orders stat
      document.getElementById('totalOrders').textContent = orders.length;
    })
    .catch(() => {
      // fallback to localStorage-driven UI
      const ordersData = localStorage.getItem("user_orders");
      const orders = ordersData ? JSON.parse(ordersData) : [];
      if (orders.length === 0) {
        document.getElementById("emptyOrders").style.display = "block";
        return;
      }
      document.getElementById("emptyOrders").style.display = "none";
      orders.forEach((order) => {
        const itemsText = order.items
          .map((item) => `${item.nom} (x${item.quantity})`)
          .join(", ");
        const row = `
          <tr>
            <td>${order.id}</td>
            <td>Client</td>
            <td>$</td>
            <td>${order.date}</td>
            <td>${order.total} DT</td>
            <td>${itemsText}</td>
            <td><span class="status">${order.status || 'Nouveau'}</span></td>
            <td class="actions-cell">
              <button class="btn btn-secondary btn-small" onclick="viewOrderDetails('${order.id}')">👁️ Voir</button>
            </td>
          </tr>
        `;
        tbody.innerHTML += row;
      });
      document.getElementById('totalOrders').textContent = orders.length;
    });
}

async function handleOrderAction(orderId, action) {
  const actionText = action === 'accept' ? 'accepter' : 'rejeter';
  if (!confirm(`Êtes-vous sûr de vouloir ${actionText} cette commande?`)) return;

  try {
    const res = await fetch('/update_order_status.php', {
      method: 'POST',
      body: new URLSearchParams({
        order_id: orderId,
        action: action
      })
    });
    const data = await res.json();
    if (data.success) {
      alert(data.message);
      loadOrders();
    } else {
      alert('Erreur: ' + data.message);
    }
  } catch (err) {
    alert('Erreur: ' + err.message);
  }
}

async function deleteOrder(orderId) {
  if (!confirm('Êtes-vous sûr de vouloir supprimer cette commande?')) return;

  try {
    const res = await fetch('/delete_order.php', {
      method: 'POST',
      body: new URLSearchParams({
        order_id: orderId
      })
    });
    const data = await res.json();
    if (data.success) {
      alert(data.message);
      loadOrders();
    } else {
      alert('Erreur: ' + data.message);
    }
  } catch (err) {
    alert('Erreur: ' + err.message);
  }
}

function viewOrderDetails(orderId) {
  alert(`Détails de la commande: ${orderId}`);
}

/* ==================== USERS MANAGEMENT ==================== */

function loadUsers() {
  const userProfile = localStorage.getItem("user_profile");
  const users = userProfile ? [JSON.parse(userProfile)] : [];

  const tbody = document.querySelector("#adminUsers tbody");
  tbody.innerHTML = "";

  if (users.length === 0) {
    document.getElementById("emptyUsers").style.display = "block";
    return;
  }

  document.getElementById("emptyUsers").style.display = "none";

  users.forEach((user) => {
    const row = `
      <tr>
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td>${user.joinDate}</td>
        <td>0</td>
        <td class="actions-cell">
          <button class="btn btn-secondary btn-small" onclick="viewUserDetails('${user.email}')">👁️ Voir</button>
        </td>
      </tr>
    `;
    tbody.innerHTML += row;
  });
}

function viewUserDetails(email) {
  alert(`Profil utilisateur: ${email}`);
}

/* ==================== STATISTICS ==================== */

function updateStats() {
  fetch("/get_products.php")
    .then((res) => res.json())
    .then((products) => {
      document.getElementById("totalProducts").textContent = Array.isArray(products) ? products.length : 0;
    })
    .catch(() => {
      document.getElementById("totalProducts").textContent = "0";
    });

  fetch("/get_orders.php")
    .then((res) => res.json())
    .then((orders) => {
      if (Array.isArray(orders)) {
        document.getElementById("totalOrders").textContent = orders.length;
        const totalRevenue = orders.reduce((sum, order) => {
          return sum + (parseFloat(order.total) || 0);
        }, 0);
        document.getElementById("totalRevenue").textContent = `${totalRevenue.toFixed(2)} DT`;
      } else {
        document.getElementById("totalOrders").textContent = "0";
        document.getElementById("totalRevenue").textContent = "0.00 DT";
      }
    })
    .catch(() => {
      document.getElementById("totalOrders").textContent = "0";
      document.getElementById("totalRevenue").textContent = "0.00 DT";
    });

  const userProfile = localStorage.getItem("user_profile");
  document.getElementById("totalUsers").textContent = userProfile ? 1 : 0;
}
