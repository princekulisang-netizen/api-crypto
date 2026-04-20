const express = require('express');
const router = express.Router();
const cryptoController = require('../controllers/cryptoController');
const auth = require('../middleware/auth');

// Pasang 'auth' sebelum controller
router.get('/', auth, cryptoController.getAllAssets);
router.post('/', auth, cryptoController.addAsset);
router.put('/:id', auth, cryptoController.updateCrypto);
router.delete('/:id', auth, cryptoController.deleteCrypto);

// --- MARKET DATA OPERATIONS (PROXY) ---
// Gunakan ini untuk menarik harga real-time dari CMC via Backend
router.get('/market-price', auth, cryptoController.getMarketPrice);

module.exports = router;