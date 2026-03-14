/**
 * JavaMarket - Shahsiy biznes uchun server
 * Akkaunt, profil, mahsulot qo'shish va rasmlarni yuklash
 */
const express = require('express');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const multer = require('multer');
const Database = require('better-sqlite3');

const app = express();
const PORT = process.env.PORT || 3000;
const isProd = process.env.NODE_ENV === 'production';
if (isProd) app.set('trust proxy', 1);

// Uploads papkasi
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const AVATARS_DIR = path.join(UPLOADS_DIR, 'avatars');
const PRODUCTS_DIR = path.join(UPLOADS_DIR, 'products');
[UPLOADS_DIR, AVATARS_DIR, PRODUCTS_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Multer - profil rasmi
const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, AVATARS_DIR),
  filename: (req, file, cb) => cb(null, `avatar-${Date.now()}-${Math.random().toString(36).slice(2)}${path.extname(file.originalname) || '.jpg'}`)
});
const uploadAvatar = multer({ storage: avatarStorage, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB

// Multer - mahsulot rasmi
const productStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, PRODUCTS_DIR),
  filename: (req, file, cb) => cb(null, `product-${Date.now()}-${Math.random().toString(36).slice(2)}${path.extname(file.originalname) || '.jpg'}`)
});
const uploadProduct = multer({ storage: productStorage, limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB

// Session
app.use(session({
  secret: process.env.SESSION_SECRET || 'javamarket-secret-key-2025',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: isProd, maxAge: 7 * 24 * 60 * 60 * 1000, sameSite: 'lax' }
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));
app.use('/uploads', express.static(UPLOADS_DIR));

// Database
const dbPath = path.join(__dirname, 'database.db');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT DEFAULT '',
    avatar TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    price REAL NOT NULL,
    category TEXT DEFAULT 'Lifestyle',
    image TEXT DEFAULT '',
    emoji TEXT DEFAULT '📦',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
  CREATE INDEX IF NOT EXISTS idx_products_user ON products(user_id);
`);

// Default mahsulotlarni qo'shish
const defaultProducts = [
  { name: 'Minimalist Watch', category: 'Accessories', description: 'A sleek, timeless timepiece with leather strap.', price: 149.99, image: 'https://images.pexels.com/photos/16955637/pexels-photo-16955637/free-photo-of-red-helicopter-in-flight.jpeg', emoji: '⌚' },
  { name: 'Wireless Headphones', category: 'Electronics', description: 'Premium sound quality with 30-hour battery life.', price: 199.99, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSiO9Y5lecsFJ1aw79-bUIvvP9YEIbpq1kPQ&s', emoji: '🎧' },
  { name: 'Laptop Stand', category: 'Office', description: 'Ergonomic aluminum stand that raises your screen.', price: 79.99, image: '', emoji: '💻' },
  { name: 'Desk Lamp', category: 'Office', description: 'Adjustable LED lamp with warm and cool light settings.', price: 59.99, image: '', emoji: '🪔' },
  { name: 'Notebook Set', category: 'Office', description: 'Set of 3 premium notebooks with dotted pages.', price: 24.99, image: '', emoji: '📓' },
  { name: 'Travel Backpack', category: 'Accessories', description: 'Water-resistant backpack with laptop compartment.', price: 89.99, image: '', emoji: '🎒' },
  { name: 'Water Bottle', category: 'Lifestyle', description: 'Insulated 32oz bottle keeps drinks cold for 24 hours.', price: 34.99, image: '', emoji: '🥤' },
  { name: 'Bluetooth Speaker', category: 'Electronics', description: 'Portable speaker with rich bass and 12-hour battery.', price: 69.99, image: '', emoji: '🔊' }
];

const countProducts = db.prepare('SELECT COUNT(*) as c FROM products').get();
if (countProducts.c === 0) {
  const insert = db.prepare('INSERT INTO products (user_id, name, description, price, category, image, emoji) VALUES (?, ?, ?, ?, ?, ?, ?)');
  defaultProducts.forEach(p => insert.run(null, p.name, p.description, p.price, p.category, p.image || '', p.emoji));
}

// API: Ro'yxatdan o'tish
app.post('/api/register', (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email va parol kerak' });
  const hash = bcrypt.hashSync(password, 10);
  try {
    const stmt = db.prepare('INSERT INTO users (email, password, name) VALUES (?, ?, ?)');
    const result = stmt.run(email.toLowerCase().trim(), hash, (name || '').trim());
    const user = db.prepare('SELECT id, email, name, avatar FROM users WHERE id = ?').get(result.lastInsertRowid);
    req.session.userId = user.id;
    req.session.userName = user.name;
    req.session.userAvatar = user.avatar;
    res.json({ ok: true, user: { id: user.id, email: user.email, name: user.name, avatar: user.avatar } });
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(400).json({ error: 'Bu email allaqachon ro\'yxatdan o\'tgan' });
    res.status(500).json({ error: 'Xatolik yuz berdi' });
  }
});

// API: Kirish
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email va parol kerak' });
  const user = db.prepare('SELECT id, email, password, name, avatar FROM users WHERE email = ?').get(email.toLowerCase().trim());
  if (!user || !bcrypt.compareSync(password, user.password)) return res.status(401).json({ error: 'Email yoki parol noto\'g\'ri' });
  req.session.userId = user.id;
  req.session.userName = user.name;
  req.session.userAvatar = user.avatar;
  res.json({ ok: true, user: { id: user.id, email: user.email, name: user.name, avatar: user.avatar } });
});

// API: Chiqish
app.post('/api/logout', (req, res) => {
  req.session.destroy();
  res.json({ ok: true });
});

// API: Joriy foydalanuvchi
app.get('/api/me', (req, res) => {
  if (!req.session.userId) return res.json({ user: null });
  const user = db.prepare('SELECT id, email, name, avatar FROM users WHERE id = ?').get(req.session.userId);
  if (!user) { req.session.destroy(); return res.json({ user: null }); }
  res.json({ user });
});

// API: Profilni yangilash (ism + profil rasmi)
app.put('/api/profile', uploadAvatar.single('avatar'), (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Kirish kerak' });
  const { name } = req.body;
  const updates = [];
  const values = [];
  if (name !== undefined) { updates.push('name = ?'); values.push((name || '').trim()); }
  if (req.file) {
    const avatarPath = '/uploads/avatars/' + path.basename(req.file.path);
    updates.push('avatar = ?');
    values.push(avatarPath);
    req.session.userAvatar = avatarPath;
  }
  if (updates.length) {
    values.push(req.session.userId);
    db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    req.session.userName = name !== undefined ? (name || '').trim() : req.session.userName;
  }
  const user = db.prepare('SELECT id, email, name, avatar FROM users WHERE id = ?').get(req.session.userId);
  res.json({ ok: true, user });
});

// API: Barcha mahsulotlar
app.get('/api/products', (req, res) => {
  const rows = db.prepare('SELECT id, user_id, name, description, price, category, image, emoji FROM products ORDER BY id').all();
  const products = rows.map(r => ({
    id: r.id,
    userId: r.user_id,
    name: r.name,
    description: r.description || '',
    price: r.price,
    category: r.category || 'Lifestyle',
    image: r.image ? (r.image.startsWith('http') ? r.image : (req.protocol + '://' + req.get('host') + r.image)) : '',
    emoji: r.emoji || '📦'
  }));
  res.json({ products });
});

// API: Mahsulot qo'shish (auth + rasim yuklash)
app.post('/api/products', uploadProduct.single('image'), (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Mahsulot qo\'shish uchun kirish kerak' });
  const { name, price, description, category } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'Mahsulot nomi va narxi kerak' });
  const numPrice = parseFloat(price);
  if (isNaN(numPrice) || numPrice < 0) return res.status(400).json({ error: 'Noto\'g\'ri narx' });
  let imagePath = '';
  if (req.file) imagePath = '/uploads/products/' + path.basename(req.file.path);
  const stmt = db.prepare('INSERT INTO products (user_id, name, description, price, category, image, emoji) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const result = stmt.run(req.session.userId, (name || '').trim(), (description || '').trim(), numPrice, (category || 'Lifestyle').trim(), imagePath, '📦');
  const product = db.prepare('SELECT id, user_id, name, description, price, category, image, emoji FROM products WHERE id = ?').get(result.lastInsertRowid);
  product.image = product.image ? (req.protocol + '://' + req.get('host') + product.image) : '';
  res.json({ ok: true, product });
});

// API: Bitta mahsulot
app.get('/api/products/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const r = db.prepare('SELECT id, user_id, name, description, price, category, image, emoji FROM products WHERE id = ?').get(id);
  if (!r) return res.status(404).json({ error: 'Mahsulot topilmadi' });
  const product = {
    id: r.id, userId: r.user_id, name: r.name, description: r.description || '',
    price: r.price, category: r.category || 'Lifestyle',
    image: r.image ? (r.image.startsWith('http') ? r.image : (req.protocol + '://' + req.get('host') + r.image)) : '',
    emoji: r.emoji || '📦'
  };
  res.json({ product });
});

// Asosiy sahifalar
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'login.html')));
app.get('/profile', (req, res) => res.sendFile(path.join(__dirname, 'profile.html')));
app.get('/add-product', (req, res) => res.sendFile(path.join(__dirname, 'add-product.html')));

app.listen(PORT, () => {
  console.log(`JavaMarket server http://localhost:${PORT}`);
});
