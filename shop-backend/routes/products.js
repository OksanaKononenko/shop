const express = require('express');
const fs = require('fs');
const path = require('path');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();
const DATA_FILE = path.join(__dirname, '..', 'data', 'products.json');

function readProducts() {
  if (!fs.existsSync(DATA_FILE)) return [];
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')); } catch { return []; }
}
function writeProducts(items) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));
}
function deleteImage(imagePath) {
  if (!imagePath) return;
  const filename = imagePath.replace(/^\/uploads\//, '');
  const full = path.join(__dirname, '..', 'uploads', filename);
  fs.existsSync(full) && fs.unlink(full, () => {});
}

// Public: list
router.get('/', (req, res) => res.json(readProducts()));

// Public: one
router.get('/:id', (req, res) => {
  const item = readProducts().find(p => p.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Product not found' });
  res.json(item);
});

// Admin: create
router.post('/', auth, upload.single('image'), (req, res) => {
  const { category, name, description, price, stock } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'name and price are required' });

  const product = {
    id: Date.now().toString(),
      category: category || 'general',
    name,
    description: description || '',
    price: parseFloat(price),
    stock: parseInt(stock) || 0,
    image: req.file ? `/uploads/${req.file.filename}` : null,
    createdAt: new Date().toISOString()
  };
  const items = readProducts();
  items.push(product);
  writeProducts(items);
  res.status(201).json(product);
});

// Admin: update
router.put('/:id', auth, upload.single('image'), (req, res) => {
  const items = readProducts();
  const idx = items.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Product not found' });

  const { name, description, price, stock } = req.body;
  if (name !== undefined) items[idx].name = name;
  if (description !== undefined) items[idx].description = description;
  if (price !== undefined) items[idx].price = parseFloat(price);
  if (stock !== undefined) items[idx].stock = parseInt(stock);
  if (req.file) {
    deleteImage(items[idx].image);
    items[idx].image = `/uploads/${req.file.filename}`;
  }
  items[idx].updatedAt = new Date().toISOString();
  writeProducts(items);
  res.json(items[idx]);
});

// Admin: delete
router.delete('/:id', auth, (req, res) => {
  const items = readProducts();
  const idx = items.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Product not found' });
  deleteImage(items[idx].image);
  const [removed] = items.splice(idx, 1);
  writeProducts(items);
  res.json({ success: true, removed });
});

module.exports = router;
