const sql = require("./db");

const Link = function (link) {
    this.token_address = link.token_address;
    this.source = link.source;
    this.target = link.target;
    this.outgoing = link.outgoing;
    this.incoming = link.incoming;
};

Link.create = newLink => {
    return new Promise((resolve, reject) => {
        sql.query("INSERT INTO link SET ?", newLink, (err, res) => {
            if (err) return reject(err);
            return resolve();
        });
    });
};

Link.createMany = newLinks => {
    return new Promise((resolve, reject) => {
        const linksArray = newLinks.map(Object.values);

        sql.query(
            "INSERT INTO link (token_address, source, target, outgoing, incoming) VALUES ? ",
            [linksArray],
            (err, res) => {
                if (err) return reject(err);
                return resolve();
            }
        );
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

Link.deleteAllByToken = token_address => {
    return new Promise((resolve, reject) => {
        sql.query("DELETE FROM link WHERE token_address = ?", token_address, (err, res) => {
            if (err) return reject(err);
            return resolve();
        });
    });
};

module.exports = Link;
