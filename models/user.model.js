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
        const sqlQuery = "INSERT INTO user (userid, username, email, password, date_created) VALUES (UUID_TO_BIN(?, true), ?, ?, ?, ?)";

        sql.query(sqlQuery, [newUser.userid, newUser.username, newUser.email, newUser.password, newUser.date_created], (err, res) => {
            if (err) return reject(err);
            return resolve(newUser);
        });
    });
};

User.findByid = userid => {
    return new Promise((resolve, reject) => {
        sql.query("SELECT BIN_TO_UUID(userid, true) AS userid, username, email, password, date_created FROM user WHERE userid = ?", userid, (err, res) => {
            if (err) return reject(err);
            if (res.length == 0) return resolve();
            return resolve(res[0]);
        });
    });
};

User.findByUsername = name => {
    return new Promise((resolve, reject) => {
        sql.query("SELECT BIN_TO_UUID(userid, true) AS userid, username, email, password, date_created FROM user WHERE username = ?", name, (err, res) => {
            if (err) return reject(err);
            if (res.length == 0) return resolve();
            return resolve(res[0]);
        });
    });
};

User.findByEmail = email => {
    return new Promise((resolve, reject) => {
        sql.query("SELECT BIN_TO_UUID(userid, true) AS userid, username, email, password, date_created FROM user WHERE email = ?", email, (err, res) => {
            if (err) return reject(err);
            if (res.length == 0) return resolve();
            return resolve(res[0]);
        });
    });
};

module.exports = User;
