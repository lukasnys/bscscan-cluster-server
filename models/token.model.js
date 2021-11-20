const sql = require("./db");

const Token = function (token) {
    this.token_address = token.token_address;
    this.date_added = token.date_added;
};

Token.create = (newToken, result) => {
    sql.query("INSERT INTO token SET ?", newToken, (err, res) => {
        if (err) {
            result(err, null);
            return;
        }

        result(null, newToken);
    });
};

Token.findByAddress = (token_address, result) => {
    sql.query(
        "SELECT * FROM token WHERE token_address = ?",
        token_address,
        (err, res) => {
            if (err) {
                result(null, err);
                return;
            }

            result(null, res);
        }
    );
};
