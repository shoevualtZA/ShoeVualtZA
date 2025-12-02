const body = document.body;
const cartButton = document.getElementById("cartButton");
const cartDrawer = document.getElementById("cartDrawer");
const closeCart = document.getElementById("closeCart");
const cartCount = document.getElementById("cartCount");
const cartItemsContainer = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const checkoutButton = document.getElementById("checkoutButton");
const overlay = document.getElementById("overlay");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modalBody");
const modalClose = document.getElementById("modalClose");
const yearSpan = document.getElementById("year");
const contactForm = document.getElementById("contactForm");
const heroCarouselInner = document.getElementById("heroCarouselInner");
const heroCard = document.getElementById("heroCard");
const productGrid = document.getElementById("productGrid");
const filtersContainer = document.getElementById("filters");

let cart = [];

// YEAR
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

// HERO CAROUSEL (images in img/caro)
const heroCarouselImages = [
  "img/caro/hero-1.png",
  "img/caro/hero-2.png",
  "img/caro/hero-3.png",
];

if (heroCarouselInner && heroCarouselImages.length > 0) {
  heroCarouselInner.innerHTML = "";

  const imgElements = heroCarouselImages.map((src, index) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "ShoeVault ZA hero carousel";
    if (index === 0) img.classList.add("active");
    heroCarouselInner.appendChild(img);
    return img;
  });

  let currentSlide = 0;
  const showSlide = (index) => {
    imgElements.forEach((img, i) => {
      if (i === index) img.classList.add("active");
      else img.classList.remove("active");
    });
  };

  if (imgElements.length > 1) {
    setInterval(() => {
      currentSlide = (currentSlide + 1) % imgElements.length;
      showSlide(currentSlide);
    }, 4000);
  }
}

// (Theme toggle removed)

// CATEGORY & PRODUCT DATA (loaded from JSON files in /data)
let categories = [];
let products = [];

function renderProducts(list) {
  if (!productGrid) return;

  productGrid.innerHTML = "";

  list.forEach((p) => {
    const article = document.createElement("article");
    article.className = "product-card";
    article.dataset.category = p.category;

    const media = document.createElement("div");
    media.className = "product-media placeholder-media";
    if (p.imagePath) {
      const img = document.createElement("img");
      img.src = p.imagePath;
      img.alt = p.name || "ShoeVault product";
      img.loading = "lazy";
      media.textContent = "";
      media.appendChild(img);
    } else {
      media.textContent = p.imageLabel || "Add Image";
    }

    const bodyEl = document.createElement("div");
    bodyEl.className = "product-body";

    const headerRow = document.createElement("div");
    headerRow.className = "product-header-row";

    const nameEl = document.createElement("h3");
    nameEl.className = "product-name";
    nameEl.textContent = p.name;

    const priceEl = document.createElement("span");
    priceEl.className = "product-price";
    priceEl.textContent = `R${p.price.toLocaleString("en-ZA")}`;

    headerRow.appendChild(nameEl);
    headerRow.appendChild(priceEl);

    const descEl = document.createElement("p");
    descEl.className = "product-description";
    descEl.textContent = p.description;

    const metaRow = document.createElement("div");
    metaRow.className = "product-meta-row";

    const sizeEl = document.createElement("span");
    sizeEl.className = "product-size";
    sizeEl.textContent = p.sizeRange;

    const statusEl = document.createElement("span");
    statusEl.className = `product-status ${p.statusClass || ""}`.trim();
    statusEl.textContent = p.status;

    metaRow.appendChild(sizeEl);
    metaRow.appendChild(statusEl);

    const btn = document.createElement("button");
    btn.className = "btn btn-small add-to-cart";
    btn.dataset.name = p.name;
    btn.dataset.price = String(p.price);
    btn.textContent = "Add to Vault";

    bodyEl.appendChild(headerRow);
    bodyEl.appendChild(descEl);
    bodyEl.appendChild(metaRow);
    bodyEl.appendChild(btn);

    article.appendChild(media);
    article.appendChild(bodyEl);

    productGrid.appendChild(article);
  });

  // Re-wire add-to-cart buttons whenever products change
  wireAddToCartButtons();
}


// CART
function renderCart() {
  cartItemsContainer.innerHTML = "";

  if (cart.length === 0) {
    const empty = document.createElement("p");
    empty.className = "cart-empty";
    empty.textContent = "Your vault is empty. Start adding heat.";
    cartItemsContainer.appendChild(empty);
  } else {
    cart.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "cart-item";

      const main = document.createElement("div");
      main.className = "cart-item-main";

      const name = document.createElement("span");
      name.className = "cart-item-name";
      name.textContent = item.name;

      const meta = document.createElement("div");
      meta.className = "cart-item-meta";

      const qty = document.createElement("span");
      qty.textContent = `x${item.quantity}`;

      const price = document.createElement("span");
      price.textContent = `R${(item.price * item.quantity).toLocaleString("en-ZA")}`;

      meta.appendChild(qty);
      meta.appendChild(price);

      main.appendChild(name);
      main.appendChild(meta);

      const removeBtn = document.createElement("button");
      removeBtn.className = "cart-item-remove";
      removeBtn.innerHTML = "&times;";
      removeBtn.addEventListener("click", () => {
        cart.splice(index, 1);
        updateCartState();
      });

      row.appendChild(main);
      row.appendChild(removeBtn);
      cartItemsContainer.appendChild(row);
    });
  }

  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalVal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartCount.textContent = String(totalQty);
  cartTotal.textContent = `R${totalVal.toLocaleString("en-ZA")}`;
}

function updateCartState() {
  renderCart();
}

function openCart() {
  cartDrawer.classList.add("open");
  showOverlay();
}

function closeCartDrawer() {
  cartDrawer.classList.remove("open");
  hideOverlayIfNoModal();
}

if (cartButton) {
  cartButton.addEventListener("click", openCart);
}

if (closeCart) {
  closeCart.addEventListener("click", closeCartDrawer);
}

// Add-to-cart buttons (wired after products render)
function wireAddToCartButtons() {
  const addButtons = document.querySelectorAll(".add-to-cart");
  addButtons.forEach((btn) => {
    btn.onclick = () => {
      const name = btn.getAttribute("data-name");
      const price = Number(btn.getAttribute("data-price"));

      const existing = cart.find((item) => item.name === name);
      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({ name, price, quantity: 1 });
      }

      updateCartState();
      openCart();
    };
  });
}

// FILTERS RENDERED FROM CATEGORY CONFIG
function renderFilters() {
  if (!filtersContainer) return;

  filtersContainer.innerHTML = "";

  categories.forEach((cat, index) => {
    const btn = document.createElement("button");
    btn.className = "filter-chip" + (index === 0 ? " active" : "");
    btn.dataset.filter = cat.id;
    btn.textContent = cat.label;

    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      // toggle active state
      document.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");

      // show/hide products by category
      document.querySelectorAll(".product-card").forEach((card) => {
        const category = card.getAttribute("data-category");
        if (filter === "all" || filter === category) {
          card.removeAttribute("data-hidden");
        } else {
          card.setAttribute("data-hidden", "true");
        }
      });
    });

    filtersContainer.appendChild(btn);
  });
}

// Smooth scroll from collection links
const scrollLinks = document.querySelectorAll('[data-scroll]');
scrollLinks.forEach((link) => {
  link.addEventListener('click', () => {
    const targetSel = link.getAttribute('data-scroll');
    const el = document.querySelector(targetSel);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// OVERLAY & MODAL
function showOverlay() {
  overlay.classList.add("visible");
}

function hideOverlayIfNoModal() {
  if (!modal.classList.contains("visible") && !cartDrawer.classList.contains("open")) {
    overlay.classList.remove("visible");
  }
}

if (overlay) {
  overlay.addEventListener("click", () => {
    closeCartDrawer();
    hideModal();
  });
}

function showModal(contentsHtml) {
  modalBody.innerHTML = contentsHtml;
  modal.classList.add("visible");
  showOverlay();
}

function hideModal() {
  modal.classList.remove("visible");
  hideOverlayIfNoModal();
}

if (modalClose) {
  modalClose.addEventListener("click", hideModal);
}

// CONTACT FORM (fake submit)
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const formData = new FormData(contactForm);
    const name = formData.get("name") || "Vault Client";

    showModal(`
      <h3 class="modal-body-title">Access request received</h3>
      <p class="modal-body-text">
        Thank you, <strong>${name}</strong>. Your details are in the vault. Expect
        a discreet confirmation email with your private drop link soon.
      </p>
    `);

    contactForm.reset();
  });
}

// ESC key handling
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeCartDrawer();
    hideModal();
  }
});

// MOBILE SCROLL EFFECT – subtle hero card parallax/tilt
if (heroCard) {
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    const delta = y - lastY;
    lastY = y;

    if (window.innerWidth <= 640) {
      const offset = Math.min(10, y * 0.04);
      const tilt = Math.max(-2, Math.min(2, delta * 0.1));
      heroCard.style.transform = `translateY(${offset}px) rotate3d(1, -1, 0, ${tilt}deg)`;
    } else {
      heroCard.style.transform = "";
    }
  }, { passive: true });
}

// INITIALISE PAGE
async function loadDataAndInit() {
  try {
    const [catRes, prodRes] = await Promise.all([
      fetch("data/categories.json"),
      fetch("data/products.json"),
    ]);

    categories = await catRes.json();
    products = await prodRes.json();

    renderProducts(products);
    renderFilters();
  } catch (err) {
    console.error("Failed to load data JSON", err);
  }
}

loadDataAndInit();
