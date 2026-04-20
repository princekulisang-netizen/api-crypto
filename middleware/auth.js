require('dotenv').config();

const authMiddleware = (req, res, next) => {
    const userApiKey = req.header('x-api-key'); // Client harus mengirim key di header

    if (!userApiKey || userApiKey !== process.env.API_KEY) {
        return res.status(401).json({
            status: 'error',
            message: 'Unauthorized: API Key salah atau tidak ada!'
        });
    }

    next(); // Jika benar, lanjut ke controller
};

module.exports = authMiddleware;