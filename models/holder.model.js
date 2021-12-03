const sql = require("./db.js");

const Holder = function (holder) {
    this.token_address = holder.token_address;
    this.id = holder.id;
    this.name = holder.name;
    this.is_contract = holder.is_contract;
    this.quantity = holder.quantity;
    this.percentage = holder.percentage;
    this.holder_address = holder.holder_address;
};

Holder.create = newHolder => {
    return new Promise((resolve, reject) => {
        sql.query("INSERT INTO holder SET ?", newHolder, (err, res) => {
            if (err) return reject(err);

            return resolve();
        });
    });
};

Holder.createMany = newHolders => {
    return new Promise((resolve, reject) => {
        // Map array of object to array of arrays
        const holdersArray = newHolders.map(Object.values);

        sql.query(
            "INSERT INTO holder (token_address, id, name, is_contract, quantity, percentage, holder_address) VALUES ? ",
            [holdersArray],
            (err, res) => {
                if (err) return reject(err);
                return resolve();
            }
        );
    });
};

Holder.findAllByToken = token_address => {
    return new Promise((resolve, reject) => {
        sql.query("SELECT * FROM holder WHERE token_address = ?", token_address, (err, res) => {
            if (err) return reject(err);
            return resolve(res);
        });
    });
};

Holder.deleteAllByToken = token => {
    return new Promise((resolve, reject) => {
        sql.query("DELETE FROM holder WHERE token_address = ?", token, (err, res) => {
            if (err) return reject(err);
            return resolve();
        });
    });
};

module.exports = Holder;
