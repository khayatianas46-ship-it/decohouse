console.log("paiement.js loaded");

function getCart() {
  return JSON.parse(localStorage.getItem("maisondeco_cart") || "[]");
}

function formatPrice(v) {
  return Number(v).toFixed(2);
}

function renderOrder() {
  const cart = getCart();
  const orderItems = document.getElementById("orderItems");
  const subtotalEl = document.getElementById("subtotal");
  const shippingEl = document.getElementById("shipping");
  const grandEl = document.getElementById("grandTotal");
  const orderTotal = document.getElementById("orderTotal");

  if (!orderItems) return;
  orderItems.innerHTML = "";

  if (cart.length === 0) {
    orderItems.innerHTML = '<p class="muted">Votre panier est vide.</p>';
  }

  let subtotal = 0;
  cart.forEach((it) => {
    const lineTotal = (it.prix || 0) * (it.quantity || 1);
    subtotal += lineTotal;
    const div = document.createElement("div");
    div.className = "order-item";
    div.innerHTML = `<div>${it.nom} x${it.quantity}</div><div>${formatPrice(
      lineTotal
    )} DT</div>`;
    orderItems.appendChild(div);
  });

  const shipping = subtotal === 0 ? 0 : (subtotal > 300 ? 0 : 7);

  subtotalEl.textContent = `${formatPrice(subtotal)} DT`;
  shippingEl.textContent = `${formatPrice(shipping)} DT`;
  grandEl.textContent = `${formatPrice(subtotal + shipping)} DT`;
  if (orderTotal)
    orderTotal.textContent = `${formatPrice(subtotal + shipping)}`;
}

function luhnCheck(num) {
  const s = num.replace(/\s+/g, "");
  if (!/^[0-9]{13,19}$/.test(s)) return false;
  let sum = 0,
    alt = false;
  for (let i = s.length - 1; i >= 0; i--) {
    let n = parseInt(s[i], 10);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

function validExpiry(val) {
  if (!/^\s*\d{2}\/\d{2}\s*$/.test(val)) return false;
  const [mm, yy] = val.split("/").map((s) => parseInt(s, 10));
  if (mm < 1 || mm > 12) return false;
  const now = new Date();
  const fullYear = 2000 + yy;
  const exp = new Date(fullYear, mm);
  return exp > now;
}

function setupForm() {
  const form = document.getElementById("paiementForm");
  if (!form) return;

  const cardNumber = document.getElementById("cardNumber");
  cardNumber &&
    cardNumber.addEventListener("input", (e) => {
      let v = e.target.value.replace(/[^0-9]/g, "").slice(0, 19);
      e.target.value = v.replace(/(.{4})/g, "$1 ").trim();
    });
  console.log("setupForm: form found, attaching handlers");

  async function handleSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    console.log("paiement: submit handler invoked");
    const name = document.getElementById("clientName").value.trim();
    const email = document.getElementById("clientEmail").value.trim();
    const address = document.getElementById("clientAddress").value.trim();
    const card = document.getElementById("cardNumber").value.trim();
    const exp = document.getElementById("cardExp").value.trim();
    const cvc = document.getElementById("cardCvc").value.trim();

    if (!name || !email || !address) {
      alert("Veuillez remplir vos informations personnelles.");
      return;
    }
    if (!luhnCheck(card)) {
      alert("Numéro de carte invalide.");
      return;
    }
    if (!validExpiry(exp)) {
      alert("Date d'expiration invalide ou dépassée.");
      return;
    }
    if (!/^[0-9]{3,4}$/.test(cvc)) {
      alert("CVC invalide.");
      return;
    }

    alert("Envoi de la commande...");
    const cart = getCart();
    const subtotal = cart.reduce((s, i) => s + (i.prix || 0) * (i.quantity || 1), 0);
    const shipping = subtotal === 0 ? 0 : (subtotal > 300 ? 0 : 7);
    const total = subtotal + shipping;

    const itemsPayload = cart.map(i => ({ id: i.id, quantity: i.quantity || 1 }));

    const payload = new URLSearchParams();
    payload.append("clientName", name);
    payload.append("clientEmail", email);
    payload.append("clientAddress", address);
    payload.append("items", JSON.stringify(itemsPayload));
    payload.append("subtotal", subtotal.toFixed(2));
    payload.append("shipping", shipping.toFixed(2));
    payload.append("total", total.toFixed(2));

    return fetch("/save_order.php", {
      method: "POST",
      body: payload,
      headers: { Accept: "application/json" },
    })
      .then(async (r) => {
        const text = await r.text();
        try {
          const data = JSON.parse(text);
          if (r.ok && data && data.success) {
            alert("✅ Commande enregistrée. Merci !");
            localStorage.removeItem("maisondeco_cart");
            renderOrder();
            setTimeout(() => {
              window.location.href = "index.html";
            }, 1500);
          } else {
            alert(
              "Erreur en base: " + (data && data.message ? data.message : text)
            );
          }
        } catch (err) {
          alert("Réponse serveur invalide: " + text);
        }
      })
      .catch((err) => {
        alert("Erreur réseau lors de l'envoi: " + err.message);
      });
  }

  let isSubmitting = false;
  const submitBtn = form.querySelector('button[type="submit"]');
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (isSubmitting) {
      console.log("paiement: already submitting, ignoring");
      return;
    }
    isSubmitting = true;
    if (submitBtn) submitBtn.disabled = true;
    try {
      await handleSubmit(ev);
    } catch (err) {
      console.log('paiement: submit failed', err);
    } finally {
      isSubmitting = false;
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

window.addEventListener("DOMContentLoaded", () => {
  renderOrder();
  setupForm();
});
