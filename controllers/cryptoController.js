const db = require('../config/db');

exports.getAllAssets = (req, res) => {
    db.query('SELECT * FROM assets', (err, results) => {
        if (err) return res.status(500).json({ status: 'error', message: err.message });
        res.json({ status: 'success', data: results });
    });
};

exports.addAsset = (req, res) => {
    const { coin, price } = req.body;
    db.query('INSERT INTO assets (coin, price) VALUES (?, ?)', [coin, price], (err, result) => {
        if (err) return res.status(500).json({ status: 'error', message: err.message });
        res.status(201).json({ status: 'success', id: result.insertId });
    });
};

exports.updateCrypto = (req, res) => {
    const { id } = req.params;
    const { price } = req.body;
    
    db.query('UPDATE assets SET price = ? WHERE id = ?', [price, id], (err, result) => {
        if (err) return res.status(500).json({ status: 'error', message: err.message });
        res.json({ status: 'success', message: 'Harga berhasil diperbarui' });
    });
};

exports.deleteCrypto = (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM assets WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).json({ status: 'error', message: err.message });
        res.json({ status: 'success', message: 'Aset berhasil dihapus' });
    });
};

const axios = require('axios'); // Pastikan axios sudah di-install

exports.getMarketPrice = async (req, res) => {
    try {
        const { symbols } = req.query; // Mengambil BTC,ETH dari frontend
        
        if (!symbols) {
            return res.status(400).json({ status: 'error', message: 'Symbols parameter is required' });
        }

        const response = await axios.get('https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest', {
            params: { 
                symbol: symbols, 
                convert: 'USD' 
            },
            headers: { 
                'X-CMC_PRO_API_KEY': process.env.CMC_API_KEY, // Pastikan ini ada di .env
                'Accept': 'application/json'
            }
        });

        res.json(response.data);
    } catch (error) {
        console.error("CMC API Error:", error.response ? error.response.data : error.message);
        res.status(500).json({ 
            status: 'error', 
            message: 'Gagal menarik data dari CoinMarketCap' 
        });
    }
};