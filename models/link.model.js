const sql = require("./db");

const Link = function (link) {
    this.token_address = token.token_address;
    this.source = token.source;
    this.target = token.target;
};

Link.create = newLink => {
    return new Promise((resolve, reject) => {
        sql.query("INSERT INTO link SET ?", newLink, (err, res) => {
            if (err) return reject(err);
            return resolve();
        });
    });
};

Link.findAllByToken = token_address => {
    return new Promise((resolve, reject) => {
        sql.query("SELECT * FROM link WHERE token_address = ?", token_address, (err, res) => {
            if (err) return reject(err);
            return resolve(res);
        });
    });
};
