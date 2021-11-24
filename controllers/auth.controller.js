const jwt = require("jsonwebtoken");
const dayjs = require("dayjs");
const bcrypt = require("bcrypt");
const { v4: uuidv4 } = require("uuid");

const RefreshToken = require("../models/refreshToken.model");
const User = require("../models/user.model");

const generateAccessToken = user => {
    return jwt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "10m" });
};

const generateRefreshToken = user => {
    return jwt.sign(user, process.env.REFRESH_TOKEN_SECRET, { expiresIn: "7d" });
};

const getTodayString = () => {
    const today = new Date();
    const todayString = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    return todayString;
};

const refreshToken = async (req, res) => {
    try {
        if (!req.cookies || !req.cookies.refresh_token) return res.sendStatus(403);

        const refreshToken = req.cookies.refresh_token;

        const token = await RefreshToken.useToken(refreshToken);

        jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, async (err, user) => {
            if (err) return res.sendStatus(403);

            const resUser = { userid: user.userid, username: user.username, email: user.email };
            const accessToken = generateAccessToken(resUser);
            const newRefreshToken = generateRefreshToken(resUser);

            await RefreshToken.create(new RefreshToken({ userid: user.userid, token: newRefreshToken }));

            res.cookie("refresh_token", newRefreshToken, {
                secure: process.env.NODE_ENV !== "development",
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

const registerInputValidation = (res, username, email, password) => {
    if (!username || !email || !password) {
        res.sendStatus(400);
        return false;
    }

    const emailRegex = new RegExp(
        "[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?"
    );
    if (!emailRegex.test(email)) {
        res.sendStatus(400);
    }

    return true;
};

const userExists = async (res, email, username) => {
    const existingUserByEmail = await User.findByEmail(email);
    if (existingUserByEmail) {
        res.status(409);
        return true;
    }

    const existingUserByUsername = await User.findByUsername(username);
    if (existingUserByUsername) {
        res.sendStatus(409);
        return true;
    }

    return false;
};

const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!registerInputValidation(res, username, email, password)) return;
        if (await userExists(res, email, username)) return;

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const userid = uuidv4();

        const newUser = new User({ userid: userid, username: username, email: email.toLowerCase(), password: hashedPassword, date_created: getTodayString() });
        const user = await User.create(newUser);

        const resUser = { userid: user.userid, email: user.email, username: user.username };

        const accessToken = generateAccessToken(resUser);
        const refreshToken = generateRefreshToken(resUser);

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

        if (user && (await bcrypt.compare(password, user.password))) {
            const resUser = { userid: user.userid, email: user.email, username: user.username };

            const accessToken = generateAccessToken(resUser);
            const refreshToken = generateRefreshToken(resUser);

            await RefreshToken.create(new RefreshToken({ userid: user.userid, token: refreshToken }));

            res.cookie("refresh_token", refreshToken, {
                secure: process.env.NODE_ENV !== "development",
                httpOnly: true,
                expires: dayjs().add(7, "days").toDate(),
            });

            return res.json({ user: resUser, accessToken });
        }

        return res.sendStatus(401);
    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
};

module.exports = { refreshToken, register, login };
