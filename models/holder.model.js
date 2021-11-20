const sql = require("./db.js");

const Holder = function (holder) {
    this.token_address = holder.token_address;
    this.id = holder.id;
    this.quantity = holder.quantity;
    this.percentage = holder.percentage;
    this.holder_address = holder.holder_address;
};

Holder.create = (newHolder, result) => {
    sql.query("INSERT INTO holder SET ?", newHolder, (err, res) => {
        if (err) {
            result(err, null);
            return;
        }

        result(null, null);
    });
};

Holder.createMany = (newHolders, result) => {
    const holdersArray = newHolders.map(Object.values);

    sql.query("INSERT INTO holder (token_address, id, quantity, percentage, holder_address) VALUES ? ", [holdersArray], (err, res) => {
        if (err) {
            result(err, null);
            return;
        }

        result(null, null);
    });
};

Holder.findAllByToken = (token_address, result) => {
    sql.query("SELECT * FROM holder WHERE token_address = ?", token_address, (err, res) => {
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

        result(null, res);
    });
};

module.exports = Holder;
