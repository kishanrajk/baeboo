const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// MongoDB connection (ensure MongoDB is running or update with Atlas string)
mongoose.connect('mongodb://localhost:27017/baeboo_erp')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));

// Routes
app.use('/api/products', require('./routes/products'));
// app.use('/api/invoices', require('./routes/invoices')); // Added as sample logic

const path = require('path');
app.use(express.static(path.join(__dirname, '../frontend')));


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
