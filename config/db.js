const mysql = require("mysql2");
require("dotenv").config();

const connection = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "crypto_db",
});

connection.connect((err) => {
    if (err) {
        console.error("Koneksi Gagal: " + err.message);
        return;
    }
    console.log("Koneksi ke MySQL Berhasil.");
});

module.exports = connection;
