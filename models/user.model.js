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
        sql.query("INSERT INTO user SET ?", newUser, (err, res) => {
            if (err) return reject(err);
            return resolve(newUser);
        });
    });
};

User.findByid = userid => {
    return new Promise((resolve, reject) => {
        sql.query("SELECT * FROM user WHERE userid = ?", userid, (err, res) => {
            if (err) return reject(err);
            if (res.length == 0) return resolve();
            return resolve(res[0]);
        });
    });
};

User.findByUsername = name => {
    return new Promise((resolve, reject) => {
        sql.query("SELECT * FROM user WHERE username = ?", name, (err, res) => {
            if (err) return reject(err);
            if (res.length == 0) return resolve();
            return resolve(res[0]);
        });
    });
};

User.findByEmail = email => {
    return new Promise((resolve, reject) => {
        sql.query("SELECT * FROM user WHERE email = ?", email, (err, res) => {
            if (err) return reject(err);
            if (res.length == 0) return resolve();
            return resolve(res[0]);
        });
    });
};

module.exports = User;
