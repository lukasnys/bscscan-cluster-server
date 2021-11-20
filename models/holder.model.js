const sql = require("./db.js");

const Holder = function (holder) {
    this.id = holder.id;
    this.address = holder.address;
    this.quantity = holder.quantity;
    this.percentage = holder.percentage;
    this.token = holder.token;
};

Holder.create = (newHolder, result) => {
    sql.query("INSERT INTO holder SET ?", newHolder, (err, res) => {
        if (err) {
            result(err, null);
            return;
        }

        result(null, ...newHolder);
    });
};

Holder.findAllByToken = (token, result) => {
    sql.query("SELECT * FROM holder WHERE token = ?", token, (err, res) => {
        if (err) {
            result(null, err);
            return;
        }

        result(null, res);
    });
};

Holder.deleteAllByToken = (token, result) => {
    sql.query("DELETE FROM holder WHERE token = ?", token, (err, res) => {
        if (err) {
            result(null, err);
            return;
        }

        result(null, rest);
    });
};

module.exports = Holder;
