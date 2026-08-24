const Datastore = require('nedb-promises');
const path = require('path');

// Create or load the local database file automatically
const Product = Datastore.create({
  filename: path.join(process.cwd(), 'data/products.db'),
  autoload: true,
  timestampData: true // Automatically adds createdAt and updatedAt fields
});

module.exports = Product;
