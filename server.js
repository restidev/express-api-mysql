const express = require('express');
const mysql   = require('mysql2/promise');

const app  = express();
const PORT = 3000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger middleware
app.use((req, res, next) => {
  const now = new Date().toISOString();
  console.log(`[${now}] ${req.method} ${req.url}`);
  next();
});

// ─── Koneksi MySQL (XAMPP) ────────────────────────────────────────────────────
// Sesuaikan nilai di bawah dengan konfigurasi XAMPP kamu
const db = mysql.createPool({
  host     : 'localhost',
  port     : 3306,          // port default MySQL XAMPP
  user     : 'root',        // user default XAMPP
  password : '',            // password default XAMPP kosong
  database : 'express_api', // nama database (buat dulu di phpMyAdmin)
  waitForConnections: true,
  connectionLimit   : 10,
});

// Test koneksi saat server start
(async () => {
  try {
    const conn = await db.getConnection();
    console.log('✅ Terhubung ke MySQL (XAMPP)');
    conn.release();
  } catch (err) {
    console.error('❌ Gagal terhubung ke MySQL:', err.message);
    console.error('   Pastikan XAMPP MySQL sudah berjalan dan database "express_api" sudah dibuat.');
    process.exit(1);
  }
})();

// ─── Routes ───────────────────────────────────────────────────────────────────

// Root
app.get('/', (req, res) => {
  res.json({
    message: '🚀 Express REST API + MySQL (XAMPP) siap digunakan!',
    endpoints: {
      'GET  /api/products'     : 'Ambil semua data produk',
      'GET  /api/products/:id' : 'Ambil produk berdasarkan ID',
      'POST /api/products'     : 'Tambah produk baru',
    },
  });
});

// ── 1. GET — Tampilkan semua data ────────────────────────────────────────────
app.get('/api/products', async (req, res) => {
  try {
    const { category, search } = req.query;

    let query  = 'SELECT * FROM products';
    const params = [];

    if (category && search) {
      query += ' WHERE category = ? AND name LIKE ?';
      params.push(category, `%${search}%`);
    } else if (category) {
      query += ' WHERE category = ?';
      params.push(category);
    } else if (search) {
      query += ' WHERE name LIKE ?';
      params.push(`%${search}%`);
    }

    query += ' ORDER BY id DESC';

    const [rows] = await db.execute(query, params);

    res.status(200).json({
      success : true,
      total   : rows.length,
      data    : rows,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data.', error: error.message });
  }
});

// ── GET — Tampilkan produk berdasarkan ID ────────────────────────────────────
app.get('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.execute('SELECT * FROM products WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: `Produk dengan ID ${id} tidak ditemukan.` });
    }

    res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data.', error: error.message });
  }
});

// ── 2. POST — Tambah data baru ───────────────────────────────────────────────
app.post('/api/products', async (req, res) => {
  try {
    const { name, category, price, stock } = req.body;

    // Validasi input
    const errors = [];
    if (!name     || String(name).trim()     === '') errors.push('Field "name" wajib diisi.');
    if (!category || String(category).trim() === '') errors.push('Field "category" wajib diisi.');
    if (price === undefined || price === null)        errors.push('Field "price" wajib diisi.');
    if (isNaN(Number(price)) || Number(price) < 0)   errors.push('Field "price" harus berupa angka positif.');
    if (stock !== undefined && (isNaN(Number(stock)) || Number(stock) < 0))
      errors.push('Field "stock" harus berupa angka positif.');

    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: 'Validasi gagal.', errors });
    }

    const [result] = await db.execute(
      'INSERT INTO products (name, category, price, stock) VALUES (?, ?, ?, ?)',
      [
        String(name).trim(),
        String(category).trim(),
        Number(price),
        stock !== undefined ? Number(stock) : 0,
      ]
    );

    const [newRows] = await db.execute('SELECT * FROM products WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success : true,
      message : 'Produk berhasil ditambahkan.',
      data    : newRows[0],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Gagal menambahkan data.', error: error.message });
  }
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.url} tidak ditemukan.` });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Server berjalan di http://localhost:${PORT}`);
  console.log('📋 Endpoint tersedia:');
  console.log(`   GET  http://localhost:${PORT}/api/products`);
  console.log(`   GET  http://localhost:${PORT}/api/products/:id`);
  console.log(`   POST http://localhost:${PORT}/api/products\n`);
});
