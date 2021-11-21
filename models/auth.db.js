require("dotenv").config();
const mysql = require("mysql");

const { AUTH_DB_HOST, AUTH_DB_USER, AUTH_DB_PASSWORD, AUTH_DB_DB } = process.env;

const connection = mysql.createConnection({
    host: AUTH_DB_HOST,
    user: AUTH_DB_USER,
    password: AUTH_DB_PASSWORD,
    database: AUTH_DB_DB,
});

connection.connect(error => {
    if (error) throw error;
});

module.exports = connection;
