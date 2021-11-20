const sql = require("./db");

const Link = function (link) {
    this.token = token.token;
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

Link.findAllByToken = (token, result) => {
    sql.query("SELECT * FROM link WHERE token = ?", token, (err, res) => {
        if (err) {
            result(err, null);
            return;
        }

        result(null, res);
    });
};
