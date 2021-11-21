require("dotenv").config();

const mysql = require("mysql");

const { DB_HOST, DB_USER, DB_PASSWORD, DB_DB } = process.env;

const connection = mysql.createConnection({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_DB,
});

connection.connect(error => {
    if (error) throw error;
});

module.exports = connection;
