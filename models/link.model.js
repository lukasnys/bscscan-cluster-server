const sql = require("./db");

const Link = function (link) {
    this.token_address = token.token_address;
    this.source = token.source;
    this.target = token.target;
};

Link.create = (newLink, result) => {
    sql.query("INSERT INTO link SET ?", newLink, (err, res) => {
        if (err) {
            result(err, null);
            return;
        }
    });
};

Link.findAllByToken = (token_address, result) => {
    sql.query("SELECT * FROM link WHERE token_address = ?", token_address, (err, res) => {
        if (err) {
            result(err, null);
            return;
        }

        result(null, res);
    });
};
