const sql = require("./db");

const Token = function (token) {
    this.token_address = token.token_address;
    this.name = token.name;
    this.symbol = token.symbol;
    this.decimals = token.decimals;
    this.date_added = token.date_added;
    this.logo = token.logo;
    this.visits = token.visits;
    this.featured = token.featured;
    this.chain = token.chain;
};

Token.visit = token_address => {
    return new Promise((resolve, reject) => {
        sql.query("UPDATE token SET visits = visits + 1 WHERE token_address = ?", token_address, (err, res) => {
            if (err) return reject(err);
            return resolve();
        });
    });
};

Token.create = newToken => {
    return new Promise((resolve, reject) => {
        sql.query("INSERT INTO token SET ?", newToken, (err, res) => {
            if (err) return reject(err);
            return resolve(res);
        });
    });
};

Token.delete = token_address => {
    return new Promise((resolve, reject) => {
        sql.query("DELETE FROM token WHERE token_address = ?", token_address, (err, res) => {
            if (err) return reject(err);
            return resolve();
        });
    });
};

Token.updateDate = (token_address, newDate) => {
    return new Promise((resolve, reject) => {
        sql.query("UPDATE token SET date_added = ? WHERE token_address = ?", [newDate, token_address], (err, res) => {
            if (err) return reject(err);
            return resolve();
        });
    });
};

Token.findByAddress = (token_address, result) => {
    return new Promise((resolve, reject) => {
        sql.query("SELECT * FROM token WHERE token_address = ?", token_address, (err, res) => {
            if (err) return reject(err);
            if (res.length == 0) return resolve();
            return resolve(res[0]);
        });
    });
};

module.exports = Token;
