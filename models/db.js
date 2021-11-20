const mysql = require("mysql");
const DBCONFIG = require("../config/db.config");

const connection = mysql.createConnection({
    host: DBCONFIG.HOST,
    user: DBCONFIG.USER,
    password: DBCONFIG.PASSWORD,
    database: DBCONFIG.DB,
});

connection.connect(error => {
    if (error) throw error;
});

module.exports = connection;
