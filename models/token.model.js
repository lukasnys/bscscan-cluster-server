const sql = require("./db");
const { getTodayString } = require("../util/date");

const Token = function (_token_address, _name, _symbol, _decimals, _logo) {
    this.token_address = _token_address;
    this.name = _name;
    this.symbol = _symbol;
    this.decimals = _decimals;
    this.date_added = getTodayString();
    this.logo = _logo;
    this.visits = 0;
    this.featured = false;
    this.chain = "bsc";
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
