/**
 * JavaMarket - Akkaunt va API yordamchi funksiyalar
 */
const API_BASE = '';

async function api(endpoint, options = {}) {
  const res = await fetch(API_BASE + endpoint, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Xatolik');
  return data;
}

async function apiForm(endpoint, formData) {
  const res = await fetch(API_BASE + endpoint, {
    method: 'POST',
    body: formData,
    credentials: 'include'
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Xatolik');
  return data;
}

async function apiPutForm(endpoint, formData) {
  const res = await fetch(API_BASE + endpoint, {
    method: 'PUT',
    body: formData,
    credentials: 'include'
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Xatolik');
  return data;
}

async function register(email, password, name) {
  return api('/api/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
    credentials: 'include'
  });
}

async function login(email, password) {
  return api('/api/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
    credentials: 'include'
  });
}

async function logout() {
  return api('/api/logout', { method: 'POST', credentials: 'include' });
}

async function getMe() {
  try {
    const { user } = await api('/api/me', { credentials: 'include' });
    return user;
  } catch {
    return null;
  }
}

async function updateProfile(data) {
  const formData = new FormData();
  if (data.name !== undefined) formData.append('name', data.name);
  if (data.avatar instanceof File) formData.append('avatar', data.avatar);
  return apiPutForm('/api/profile', formData);
}

async function getProducts() {
  try {
    const { products } = await api('/api/products', { credentials: 'include' });
    return products;
  } catch {
    return null;
  }
}

async function addProduct(formData) {
  const fd = new FormData();
  fd.append('name', formData.name);
  fd.append('price', formData.price);
  fd.append('description', formData.description || '');
  fd.append('category', formData.category || 'Lifestyle');
  if (formData.image instanceof File) fd.append('image', formData.image);
  const res = await fetch(API_BASE + '/api/products', {
    method: 'POST',
    body: fd,
    credentials: 'include'
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Xatolik');
  return data;
}

function isServerRunning() {
  return window.location.port === '3000' || window.location.hostname === 'localhost';
}
