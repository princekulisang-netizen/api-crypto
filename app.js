require('dotenv').config(); // Paling atas! Agar API Key terbaca
const express = require('express');
const cors = require('cors');
const path = require('path');
const cryptoRoutes = require('./routes/cryptoRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Middleware
app.use(cors()); // Izinkan akses dari frontend
app.use(express.json()); // Parsing body JSON
app.use(express.static(path.join(__dirname, 'public'))); // Sajikan file static (HTML/CSS)

// 2. Routing
// Semua urusan database koin dan proxy API CMC ada di dalam file ini
app.use('/api/crypto', cryptoRoutes);

// 3. Start Server
app.listen(PORT, () => {
    console.log(`=================================`);
    console.log(`Server lari di port ${PORT}`);
    console.log(`Akses di: http://localhost:${PORT}`);
    console.log(`=================================`);
});