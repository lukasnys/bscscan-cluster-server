const sql = require("./auth.db");

const RefreshToken = function (refreshToken) {
    this.userid = refreshToken.userid;
    this.token = refreshToken.token;
};

RefreshToken.create = refreshToken => {
    return new Promise((resolve, reject) => {
        // If user already has a refresh token, delete it
        sql.query(
            "SELECT BIN_TO_UUID(userid, true) AS userid, token FROM refresh_token WHERE userid = UUID_TO_BIN(?, true)",
            refreshToken.userid,
            async (err, res) => {
                if (err) return reject(err);
                if (res.length !== 0) {
                    await RefreshToken.deleteByUser(refreshToken.userid);
                }

                sql.query(
                    "INSERT INTO refresh_token (userid, token) VALUES (UUID_TO_BIN(?, true), ?)",
                    [refreshToken.userid, refreshToken.token],
                    (err, res) => {
                        if (err) return reject(err);
                        return resolve();
                    }
                );
            }
        );
    });
};

RefreshToken.deleteByUser = userid => {
    return new Promise((resolve, reject) => {
        sql.query("DELETE FROM refresh_token WHERE userid = UUID_TO_BIN(?, true)", userid, (err, res) => {
            if (err) return reject(err);
            return resolve();
        });
    });
};

RefreshToken.useToken = token => {
    return new Promise((resolve, reject) => {
        sql.query("SELECT BIN_TO_UUID(userid, true) AS userid, token FROM refresh_token WHERE token = ?", token, (err, res) => {
            if (err) return reject(err);
            if (res.length == 0) return resolve();

            const dbToken = res[0].token;

            RefreshToken.deleteByToken(token)
                .then(() => {
                    return resolve(dbToken);
                })
                .catch(err => {
                    return reject(err);
                });
        });
    });
};

RefreshToken.deleteByToken = token => {
    return new Promise((resolve, reject) => {
        sql.query("DELETE FROM refresh_token WHERE token = ?", token, (err, res) => {
            if (err) return reject(err);
            return resolve();
        });
    });
};

module.exports = RefreshToken;
