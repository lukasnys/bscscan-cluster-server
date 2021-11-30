const jwt = require("jsonwebtoken");
const dayjs = require("dayjs");
const bcrypt = require("bcrypt");

const RefreshToken = require("../models/refreshToken.model");
const User = require("../models/user.model");
const { sendEmailConfirmationMail } = require("../util/mail");

const refreshToken = async (req, res) => {
    try {
        if (!req.cookies || !req.cookies.refresh_token) return res.sendStatus(403);

        const refreshToken = req.cookies.refresh_token;
        const token = await RefreshToken.useToken(refreshToken);
        if (!token) return res.sendStatus(403);

        jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, async (err, user) => {
            if (err) return res.sendStatus(403);

            const resUser = { userid: user.userid, username: user.username, email: user.email };
            const accessToken = User.generateAccessToken(resUser);
            const newRefreshToken = User.generateRefreshToken(resUser);

            await RefreshToken.create(new RefreshToken({ userid: user.userid, token: newRefreshToken }));

            // HTTPS only cookie
            res.cookie("refresh_token", newRefreshToken, {
                secure: process.env.NODE_ENV !== "DEVELOPMENT",
                httpOnly: true,
                expires: dayjs().add(7, "days").toDate(),
            });

            return res.json({ user: resUser, accessToken });
        });
    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
};

const registerInputValidation = (username, email, password) => {
    if (!username || !email || !password) {
        return false;
    }

    const emailRegex = new RegExp(
        "[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?"
    );

    if (!emailRegex.test(email)) {
        return false;
    }

    return true;
};

const verify = async (req, res) => {
    try {
        const token = req.params.token;
        jwt.verify(token, process.env.EMAIL_TOKEN_SECRET, async (err, user) => {
            if (err) return res.sendStatus(401);

            await User.setActive(user.userid);
            return res.sendStatus(200);
        });
    } catch (err) {
        console.err(err);
        res.sendStatus(500);
    }
};

const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!registerInputValidation(username, email, password)) return res.sendStatus(400);
        if (await User.userExists(email, username)) return res.sendStatus(409);

        const newUser = await User.getNewUser(username, email, password);
        const user = await User.create(newUser);

        const resUser = { userid: user.userid, email: user.email, username: user.username };

        const email_token = User.generateEmailToken(resUser);
        // TODO: uncomment when using mailing
        // await sendEmailConfirmationMail(user.username, user.email, email_token);

        const accessToken = User.generateAccessToken(resUser);
        const refreshToken = User.generateRefreshToken(resUser);

        await RefreshToken.create(new RefreshToken({ userid: user.userid, token: refreshToken }));

        res.cookie("refresh_token", refreshToken, {
            secure: process.env.NODE_ENV !== "development",
            httpOnly: true,
            expires: dayjs().add(7, "days").toDate(),
        });

        return res.json({ user: resUser, accessToken });
    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
};

const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) return res.sendStatus(400);

        const user = await User.findByUsername(username);
        if (!user) return res.sendStatus(401);

        const same = await bcrypt.compare(password, user.password);
        if (!same) return res.sendStatus(401);

        const resUser = { userid: user.userid, email: user.email, username: user.username };
        const accessToken = User.generateAccessToken(resUser);
        const refreshToken = User.generateRefreshToken(resUser);

        await RefreshToken.create(new RefreshToken({ userid: user.userid, token: refreshToken }));

        res.cookie("refresh_token", refreshToken, {
            secure: process.env.NODE_ENV !== "development",
            httpOnly: true,
            expires: dayjs().add(7, "days").toDate(),
        });

        return res.json({ user: resUser, accessToken });
    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
};

const logout = async (req, res) => {
    try {
        if (!req.cookies || !req.cookies.refresh_token) return res.sendStatus(200);

        const refreshToken = req.cookies.refresh_token;
        await RefreshToken.deleteByToken(refreshToken);

        // HTTPS only cookie
        res.clearCookie("refresh_token", {
            httpOnly: true,
            secure: process.env.NODE_ENV !== "DEVELOPMENT",
        });

        res.sendStatus(200);
    } catch (err) {
        res.sendStatus(200);
        console.error(err);
    }
};

module.exports = { refreshToken, verify, register, login, logout };
