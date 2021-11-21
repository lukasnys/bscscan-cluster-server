const sql = require("./auth.db");

const { v4: uuidv4 } = require("uuid");

const User = function (user) {
    this.userid = user.userid;
    this.username = user.username;
    this.email = user.email;
    this.password = user.password;
    this.date_created = user.date_created;
};

User.create = newUser => {
    return new Promise((resolve, reject) => {
        sql.query("INSERT INTO USER SET ?", newUser, (err, res) => {
            if (err) return reject(err);
            return resolve();
        });
    });
};

User.findByid = userid => {
    return new Promise((resolve, reject) => {
        sql.query("SELECT * FROM USER WHERE userid = ?", userid, (err, res) => {
            if (err) return reject(err);
            if (res.length == 0) return resolve();
            return resolve(res[0]);
        });
    });
};

User.findByUsername = name => {
    return new Promise((resolve, reject) => {
        sql.query("SELECT * FROM USER WHERE username = ?", name, (err, res) => {
            if (err) return reject(err);
            if (res.length == 0) return resolve();
            return resolve(res[0]);
        });
    });
};

module.exports = User;
