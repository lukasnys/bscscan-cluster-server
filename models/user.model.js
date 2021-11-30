require("dotenv").config();

const sql = require("./auth.db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const getTodayString = require("../util/date");

const User = function (user) {
    this.userid = user.userid;
    this.username = user.username;
    this.email = user.email;
    this.password = user.password;
    this.date_created = user.date_created;
    this.active = user.active;
};

User.generateRefreshToken = user => {
    return jwt.sign(user, process.env.REFRESH_TOKEN_SECRET, { expiresIn: "7d" });
};

User.generateAccessToken = user => {
    return jwt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "10m" });
};

User.generateEmailToken = user => {
    return jwt.sign(user, process.env.EMAIL_TOKEN_SECRET, { expiresIn: "1d" });
};

User.getNewUser = async (_username, _email, _password) => {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(_password, salt);

    const userid = uuidv4();

    return new User({
        userid: userid,
        username: _username,
        email: _email.toLowerCase(),
        password: hashedPassword,
        date_created: getTodayString(),
        active: false,
    });
};

User.userExists = async (email, username) => {
    const existingUserByEmail = await User.findByEmail(email.toLowerCase());
    if (existingUserByEmail) return true;

    const existingUserByUserName = await User.findByUsername(username);
    if (existingUserByUserName) return true;

    return false;
};

User.create = newUser => {
    return new Promise((resolve, reject) => {
        const sqlQuery =
            "INSERT INTO user (userid, username, email, password, date_created, active) VALUES (UUID_TO_BIN(?, true), ?, ?, ?, ?, ?)";

        sql.query(
            sqlQuery,
            [newUser.userid, newUser.username, newUser.email, newUser.password, newUser.date_created, newUser.active],
            (err, res) => {
                if (err) return reject(err);
                return resolve(newUser);
            }
        );
    });
};

User.setActive = userid => {
    return new Promise((resolve, reject) => {
        sql.query("UPDATE user SET active = ? WHERE BIN_TO_UUID(userid, true) = ?", [true, userid], (err, res) => {
            if (err) return reject(err);
            return resolve();
        });
    });
};

User.findByid = userid => {
    return new Promise((resolve, reject) => {
        sql.query(
            "SELECT BIN_TO_UUID(userid, true) AS userid, username, email, password, date_created, active FROM user WHERE BIN_TO_UUID(userid, true) = ?",
            userid,
            (err, res) => {
                if (err) return reject(err);
                if (res.length == 0) return resolve();
                return resolve(res[0]);
            }
        );
    });
};

User.findByUsername = name => {
    return new Promise((resolve, reject) => {
        sql.query(
            "SELECT BIN_TO_UUID(userid, true) AS userid, username, email, password, date_created, active FROM user WHERE username = ?",
            name,
            (err, res) => {
                if (err) return reject(err);
                if (res.length == 0) return resolve();
                return resolve(res[0]);
            }
        );
    });
};

User.findByEmail = email => {
    return new Promise((resolve, reject) => {
        sql.query(
            "SELECT BIN_TO_UUID(userid, true) AS userid, username, email, password, date_created, active FROM user WHERE email = ?",
            email,
            (err, res) => {
                if (err) return reject(err);
                if (res.length == 0) return resolve();
                return resolve(res[0]);
            }
        );
    });
};

module.exports = User;
