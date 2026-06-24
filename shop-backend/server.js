require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');

const app = express();
const PORT = process.env.PORT || 3000;

// ========== CORS: разрешаем запросы только с указанных фронтенд-адресов ==========
// В .env можно задать один или несколько origins через запятую, например:
// FRONTEND_URL=http://localhost:5173,http://127.0.0.1:5173
// Если FRONTEND_URL не задан — разрешаем все (удобно только для разработки!)
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map(o => o.trim())
  : ['*'];

const corsOptions = {
  origin: 'http://127.0.0.1:5500',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
  res.json({
    message: 'Shop API is running',
    endpoints: {
      'POST /api/auth/login': 'Admin login (returns JWT token)',
      'GET /api/products': 'Get all products (public)',
      'GET /api/products/:id': 'Get single product (public)',
      'POST /api/products': 'Create product (admin, multipart/form-data: image, name, description, price, stock)',
      'PUT /api/products/:id': 'Update product (admin)',
      'DELETE /api/products/:id': 'Delete product (admin)'
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Admin login: ${process.env.ADMIN_LOGIN} / ${process.env.ADMIN_PASSWORD}`);
});
