// Cart functionality
const CART_KEY = 'ecommerce_cart';

// Renders product image: <img> if URL provided, else emoji fallback
function getProductImage(product) {
  if (product.image && product.image.trim()) {
    return `<img src="${product.image}" alt="${product.name}">`;
  }
  return product.emoji || '';
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const cart = getCart();
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  const countEl = document.querySelector('.cart-count');
  if (countEl) countEl.textContent = total;
}

function addToCart(productId, quantity = 1) {
  const cart = getCart();
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, image: product.image || '', emoji: product.emoji, quantity });
  }
  saveCart(cart);
}

function removeFromCart(productId) {
  let cart = getCart();
  cart = cart.filter(item => item.id !== productId);
  saveCart(cart);
}

function updateCartQuantity(productId, quantity) {
  const cart = getCart();
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  if (quantity <= 0) {
    removeFromCart(productId);
    return;
  }
  item.quantity = quantity;
  saveCart(cart);
}

// Set active nav link
function setActiveNav() {
  const path = window.location.pathname || '/';
  const page = path.endsWith('/') ? 'index' : path.split('/').pop().split('?')[0].replace('.html', '') || 'index';
  const cat = new URLSearchParams(location.search).get('cat');
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href') || '';
    const linkPage = href.includes('index.html') ? 'index' : href.split('?')[0].replace('.html', '') || '';
    const linkCat = href.includes('cat=') ? new URLSearchParams(href.split('?')[1] || '').get('cat') : null;
    const isActive = linkPage === page && ((!linkCat && !cat) || (linkCat && linkCat === cat));
    link.classList.toggle('active', isActive);
  });
}

// Nav - akkaunt holatiga qarab
async function updateNavAuth() {
  if (typeof getMe !== 'function') return;
  const user = await getMe();
  const authLink = document.querySelector('.nav-auth, a[href="login.html"]');
  const profileLinks = document.querySelectorAll('.nav-profile-link, .nav-add-product, .nav-logout');
  profileLinks.forEach(el => { el.style.display = user ? '' : 'none'; });
  if (authLink) authLink.style.display = user ? 'none' : '';
}

// Mobile nav toggle
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  setActiveNav();
  updateNavAuth();

  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  document.querySelector('.search-btn')?.addEventListener('click', () => {
    const input = document.getElementById('header-search');
    if (input?.value.trim()) location.href = 'products.html?q=' + encodeURIComponent(input.value);
  });
});
