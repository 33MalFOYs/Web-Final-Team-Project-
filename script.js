// ==========================================
// Soundwave Audio — Beginner-Friendly Shop JS
// ==========================================

const CART_KEY = "soundwave_cart";
const TELEGRAM_BOT_URL = "https://t.me/soundwave_orders_bot";
const PRODUCT_CODES = {
  "hp-steelseries-nova-pro": "h0",
  "hp-hyperx-cloud-3": "h1",
  "hp-logitech-g-pro-x2": "h2",
  "hp-sony-pulse-elite": "h3",
  "hp-xbox-wireless": "h4",
  "hp-hyperx-cloud-core": "h5",
  "hp-audeze-maxwell": "h6",
  "hp-alienware-pro": "h7",
  "hp-beyer-mmx300": "h8",
  "hp-razer-blackshark-v3": "h9",
  "eb-sony-wf1000xm6": "e0",
  "eb-apple-airpods-pro-3": "e1",
  "eb-bose-qc-ultra": "e2",
  "eb-samsung-buds4-pro": "e3",
  "eb-sennheiser-mtw5": "e4",
  "eb-jbl-tour-pro-3": "e5",
  "eb-technics-az100": "e6",
  "eb-soundcore-liberty-5": "e7",
  "eb-beats-powerbeats-pro-2": "e8",
  "eb-sony-wfc710n": "e9",
  "ep-sennheiser-cx80u": "p0",
  "ep-soundmagic-e11c": "p1",
  "ep-sennheiser-ie900": "p2",
  "ep-sennheiser-ie200": "p3",
  "ep-kiwi-cadenza-2": "p4",
  "ep-simgot-eg280": "p5",
  "ep-meze-alba": "p6",
  "ep-etymotic-er4xr": "p7",
  "ep-softears-volume-s": "p8",
  "ep-fiio-fa19": "p9"
};

// 1. Get the cart array from localStorage
function getCart() {
  const saved = localStorage.getItem(CART_KEY);
  if (!saved) {
    return [];
  }
  return JSON.parse(saved);
}

// 2. Save the cart array to localStorage
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
  updateTelegramOrderLink();
}

function updateTelegramOrderLink() {
  const link = document.getElementById("telegram-order-link");
  if (!link) {
    return;
  }

  const cart = getCart();
  if (cart.length === 0) {
    link.href = TELEGRAM_BOT_URL + "?start=order";
    link.classList.add("disabled");
    link.setAttribute("aria-disabled", "true");
    return;
  }

  const payload = cart.map(function (item) {
    return PRODUCT_CODES[item.id] + "x" + item.qty;
  }).join("-");

  link.href = TELEGRAM_BOT_URL + "?start=cart-" + payload;
  link.classList.remove("disabled");
  link.removeAttribute("aria-disabled");
}

// 3. Format number as USD price (e.g., $149.99)
function formatPrice(amount) {
  return "$" + Number(amount).toFixed(2);
}

// 4. Update the "Bag (0)" number in the header on every page
function updateCartCount() {
  const cart = getCart();
  let totalItems = 0;

  for (let i = 0; i < cart.length; i++) {
    totalItems += cart[i].qty;
  }

  const badges = document.querySelectorAll(".cart-count");
  for (let i = 0; i < badges.length; i++) {
    badges[i].textContent = totalItems;
  }
}

// 5. Show a small popup message when adding an item
function showToast(message) {
  let toast = document.getElementById("shop-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "shop-toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(function () {
    toast.classList.remove("show");
  }, 2200);
}

// 6. Add a product to the cart
function addToCart(product) {
  const cart = getCart();
  let found = false;

  for (let i = 0; i < cart.length; i++) {
    if (cart[i].id === product.id) {
      cart[i].qty += 1;
      found = true;
      break;
    }
  }

  if (!found) {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      category: product.category,
      image: product.image,
      qty: 1
    });
  }

  saveCart(cart);
  showToast("Added " + product.name + " to your bag");
}

// 7. Read product info from a .product-card element
function getProductFromCard(card) {
  return {
    id: card.getAttribute("data-id"),
    name: card.getAttribute("data-name"),
    price: Number(card.getAttribute("data-price")),
    category: card.getAttribute("data-category"),
    image: card.getAttribute("data-image"),
    desc: card.getAttribute("data-desc") || "Quality audio gear built for clear, everyday listening.",
    specs: card.getAttribute("data-specs") || ""
  };
}

// 8. Setup "Add to Bag" and "Details" buttons on product cards
function setupProductCards() {
  const cards = document.querySelectorAll(".product-card");

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    const addBtn = card.querySelector(".add-btn");
    const detailsBtn = card.querySelector(".details-btn");
    const imageBox = card.querySelector(".product-image");

    if (addBtn) {
      addBtn.textContent = "Add to Cart";
      addBtn.addEventListener("click", function (event) {
        event.preventDefault();
        const product = getProductFromCard(card);
        addToCart(product);
      });
    }

    if (detailsBtn) {
      detailsBtn.addEventListener("click", function (event) {
        event.preventDefault();
        const product = getProductFromCard(card);
        openProductModal(product);
      });
    }

    if (imageBox) {
      imageBox.addEventListener("click", function () {
        const product = getProductFromCard(card);
        openProductModal(product);
      });
    }
  }
}

// 9. Product Quick-View Modal
let currentModalProduct = null;

function createModalIfNeeded() {
  if (document.getElementById("product-modal")) {
    return;
  }

  const modalHTML =
    '<div id="product-modal" class="modal-backdrop" role="dialog" aria-modal="true">' +
    '  <div class="modal-box">' +
    '    <button id="modal-close" class="modal-close" aria-label="Close">&times;</button>' +
    '    <div class="modal-img-wrap"><img id="modal-img" src="" alt=""></div>' +
    '    <div class="modal-body">' +
    '      <p id="modal-category" class="eyebrow"></p>' +
    '      <h2 id="modal-title"></h2>' +
    '      <p id="modal-price" class="modal-price"></p>' +
    '      <p id="modal-desc" class="modal-desc"></p>' +
    '      <dl id="modal-specs" class="modal-specs"></dl>' +
    '      <div class="hero-actions">' +
    '        <button id="modal-add-btn" class="button" type="button">Add to Bag</button>' +
    '        <button id="modal-close-secondary" class="button button-outline" type="button">Close</button>' +
    '      </div>' +
    '    </div>' +
    '  </div>' +
    '</div>';

  document.body.insertAdjacentHTML("beforeend", modalHTML);

  const backdrop = document.getElementById("product-modal");
  const closeBtn = document.getElementById("modal-close");
  const closeSecondaryBtn = document.getElementById("modal-close-secondary");
  const modalAddBtn = document.getElementById("modal-add-btn");

  closeBtn.addEventListener("click", closeProductModal);
  closeSecondaryBtn.addEventListener("click", closeProductModal);
  backdrop.addEventListener("click", function (event) {
    if (event.target === backdrop) {
      closeProductModal();
    }
  });

  modalAddBtn.addEventListener("click", function () {
    if (currentModalProduct) {
      addToCart(currentModalProduct);
      closeProductModal();
    }
  });
}

function openProductModal(product) {
  createModalIfNeeded();
  currentModalProduct = product;

  document.getElementById("modal-img").src = product.image;
  document.getElementById("modal-img").alt = product.name;
  document.getElementById("modal-category").textContent = product.category.toUpperCase();
  document.getElementById("modal-title").textContent = product.name;
  document.getElementById("modal-price").textContent = formatPrice(product.price);
  document.getElementById("modal-desc").textContent = product.desc;

  const specsList = document.getElementById("modal-specs");
  specsList.innerHTML = "";
  if (product.specs) {
    const entries = product.specs.split("|");
    for (let i = 0; i < entries.length; i++) {
      const parts = entries[i].split(":");
      if (parts.length >= 2) {
        const label = parts[0].trim();
        const value = parts.slice(1).join(":").trim();
        const row = document.createElement("div");
        row.className = "modal-spec-row";
        const dt = document.createElement("dt");
        dt.textContent = label;
        const dd = document.createElement("dd");
        dd.textContent = value;
        row.appendChild(dt);
        row.appendChild(dd);
        specsList.appendChild(row);
      }
    }
    specsList.style.display = "grid";
  } else {
    specsList.style.display = "none";
  }

  document.getElementById("product-modal").classList.add("open");
}

function closeProductModal() {
  const modal = document.getElementById("product-modal");
  if (modal) {
    modal.classList.remove("open");
  }
}

// 10. Search & Sort on category pages
function setupSearchAndSort() {
  const searchInput = document.getElementById("search-input");
  const sortSelect = document.getElementById("sort-select");
  const grid = document.querySelector(".product-grid");
  const noResults = document.getElementById("no-results");

  if (!grid || (!searchInput && !sortSelect)) {
    return;
  }

  const allCards = Array.from(grid.querySelectorAll(".product-card"));

  function applyFilterAndSort() {
    const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const sortBy = sortSelect ? sortSelect.value : "default";

    // Filter cards by search text
    let visibleCount = 0;
    for (let i = 0; i < allCards.length; i++) {
      const name = allCards[i].getAttribute("data-name").toLowerCase();
      if (name.indexOf(query) !== -1) {
        allCards[i].style.display = "flex";
        visibleCount++;
      } else {
        allCards[i].style.display = "none";
      }
    }

    if (noResults) {
      noResults.style.display = visibleCount === 0 ? "block" : "none";
    }

    // Sort cards
    const sorted = allCards.slice();
    if (sortBy === "low-high") {
      sorted.sort(function (a, b) {
        return Number(a.getAttribute("data-price")) - Number(b.getAttribute("data-price"));
      });
    } else if (sortBy === "high-low") {
      sorted.sort(function (a, b) {
        return Number(b.getAttribute("data-price")) - Number(a.getAttribute("data-price"));
      });
    }

    for (let i = 0; i < sorted.length; i++) {
      grid.appendChild(sorted[i]);
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyFilterAndSort);
  }
  if (sortSelect) {
    sortSelect.addEventListener("change", applyFilterAndSort);
  }
}

// 11. Render Cart Page (cart.html)
function renderCartPage() {
  const listEl = document.getElementById("cart-items-list");
  if (!listEl) {
    return;
  }

  const cart = getCart();
  const cartBox = document.getElementById("cart-box");
  const emptyBox = document.getElementById("empty-cart");
  const countLabel = document.getElementById("cart-item-count");

  let totalItems = 0;
  let subtotal = 0;

  for (let i = 0; i < cart.length; i++) {
    totalItems += cart[i].qty;
    subtotal += cart[i].price * cart[i].qty;
  }

  if (countLabel) {
    countLabel.textContent = totalItems + (totalItems === 1 ? " ITEM" : " ITEMS");
  }

  if (cart.length === 0) {
    cartBox.style.display = "none";
    emptyBox.style.display = "block";
    return;
  }

  cartBox.style.display = "grid";
  emptyBox.style.display = "none";
  listEl.innerHTML = "";

  for (let i = 0; i < cart.length; i++) {
    const item = cart[i];
    const row = document.createElement("article");
    row.className = "cart-item-row";

    row.innerHTML =
      '<div class="cart-thumb-img"><img src="' + item.image + '" alt="' + item.name + '"></div>' +
      '<div>' +
      '  <h3>' + item.name + '</h3>' +
      '  <p>' + item.category + ' · ' + formatPrice(item.price) + ' each</p>' +
      '  <div class="qty-controls">' +
      '    <button class="qty-btn" type="button" onclick="changeQty(\'' + item.id + '\', -1)">-</button>' +
      '    <span>' + item.qty + '</span>' +
      '    <button class="qty-btn" type="button" onclick="changeQty(\'' + item.id + '\', 1)">+</button>' +
      '    <button class="remove-btn" type="button" onclick="removeItem(\'' + item.id + '\')">Remove</button>' +
      '  </div>' +
      '</div>' +
      '<strong class="cart-item-price">' + formatPrice(item.price * item.qty) + '</strong>';

    listEl.appendChild(row);
  }

  const shipping = subtotal >= 100 ? 0 : 10;
  const total = subtotal + shipping;

  document.getElementById("subtotal-price").textContent = formatPrice(subtotal);
  document.getElementById("shipping-price").textContent = shipping === 0 ? "Free" : formatPrice(shipping);
  document.getElementById("total-price").textContent = formatPrice(total);
}

function changeQty(id, change) {
  const cart = getCart();
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].id === id) {
      cart[i].qty += change;
      if (cart[i].qty <= 0) {
        cart.splice(i, 1);
      }
      break;
    }
  }
  saveCart(cart);
  renderCartPage();
}

function removeItem(id) {
  const cart = getCart();
  const updated = [];
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].id !== id) {
      updated.push(cart[i]);
    }
  }
  saveCart(updated);
  renderCartPage();
}

function clearCart() {
  saveCart([]);
  renderCartPage();
}

// 12. Setup Checkout Page (payment.html)
function setupCheckoutPage() {
  const form = document.getElementById("checkout-form");
  if (!form) {
    return;
  }

  const cart = getCart();
  const miniList = document.getElementById("checkout-items");
  const payBtn = document.getElementById("pay-button");
  const emptyNotice = document.getElementById("checkout-empty");
  const paymentLayout = document.getElementById("payment-layout");

  if (cart.length === 0) {
    paymentLayout.style.display = "none";
    emptyNotice.style.display = "block";
    return;
  }

  let subtotal = 0;
  miniList.innerHTML = "";

  for (let i = 0; i < cart.length; i++) {
    const item = cart[i];
    subtotal += item.price * item.qty;

    const line = document.createElement("div");
    line.innerHTML =
      "<span>" + item.name + " &times; " + item.qty + "</span>" +
      "<strong>" + formatPrice(item.price * item.qty) + "</strong>";
    miniList.appendChild(line);
  }

  const shipping = subtotal >= 100 ? 0 : 10;
  const total = subtotal + shipping;

  document.getElementById("checkout-subtotal").textContent = formatPrice(subtotal);
  document.getElementById("checkout-shipping").textContent = shipping === 0 ? "Free" : formatPrice(shipping);
  document.getElementById("checkout-total").textContent = formatPrice(total);
  payBtn.textContent = "Place Order · " + formatPrice(total);

  // Toggle card inputs when payment method changes
  const methodSelect = document.getElementById("payment-method");
  const cardFields = document.getElementById("card-fields");

  if (methodSelect && cardFields) {
    methodSelect.addEventListener("change", function () {
      const inputs = cardFields.querySelectorAll("input");
      if (methodSelect.value === "cod") {
        cardFields.style.display = "none";
        for (let i = 0; i < inputs.length; i++) {
          inputs[i].required = false;
        }
      } else {
        cardFields.style.display = "grid";
        for (let i = 0; i < inputs.length; i++) {
          inputs[i].required = true;
        }
      }
    });
  }

  // Handle form submit
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const customerName = document.getElementById("customer-name").value.trim();
    const customerEmail = document.getElementById("customer-email").value.trim();
    const orderNumber = "SW-" + Math.floor(1000 + Math.random() * 9000);

    document.getElementById("confirm-order-id").textContent = "#" + orderNumber;
    document.getElementById("confirm-name").textContent = customerName;
    document.getElementById("confirm-email").textContent = customerEmail;
    document.getElementById("confirm-total").textContent = formatPrice(total);

    paymentLayout.style.display = "none";
    document.getElementById("order-confirmation").style.display = "block";

    // Clear cart after successful order
    saveCart([]);
  });
}

// Run everything when the page finishes loading
document.addEventListener("DOMContentLoaded", function () {
  updateCartCount();
  updateTelegramOrderLink();
  setupProductCards();
  setupSearchAndSort();
  renderCartPage();
  setupCheckoutPage();

  const clearBtn = document.getElementById("clear-cart-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", clearCart);
  }
});
