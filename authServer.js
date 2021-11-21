require("dotenv").config();

const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const { v4: uuidv4 } = require("uuid");
const dayjs = require("dayjs");

const User = require("./models/user.model");
const RefreshToken = require("./models/refreshToken.model");

const app = express();

const urlencodedParser = bodyParser.urlencoded({ extended: false });
app.use(bodyParser.json());
app.use(cookieParser());

app.use(
    cors({
        origin: "http://localhost:3000",
        methods: ["POST", "GET"],
        credentials: true,
    })
);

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

app.post("/token", async (req, res) => {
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
});

app.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.sendStatus(400);
        }

        const emailRegex = new RegExp(
            "[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?"
        );

        if (!emailRegex.test(email)) return res.sendStatus(400);

        // Check existing user
        const existingUserByEmail = await User.findByEmail(email);
        if (existingUserByEmail) return res.sendStatus(409);
        const existingUserByUsername = await User.findByUsername(username);
        if (existingUserByUsername) return res.sendStatus(409);

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const userid = uuidv4();

        const newUser = new User({ userid: userid, username: username, email: email.toLowerCase(), password: hashedPassword, date_created: getTodayString() });
        const user = await User.create(newUser);

        const resUser = { userid: user.userid, email: user.email, username: user.username };

        const accessToken = generateAccessToken(resUser);
        const refreshToken = generateRefreshToken(resUser);

        await RefreshToken.create(new RefreshToken({ userid: user.userid, token: refreshToken }));

        res.cookie("refresh_token", newRefreshToken, {
            secure: process.env.NODE_ENV !== "development",
            httpOnly: true,
            expires: dayjs().add(7, "days").toDate(),
        });

        return res.json({ user: resUser, accessToken });
    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
});

app.post("/login", async (req, res) => {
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
});

app.listen(process.env.AUTH_SERVER_PORT || 5555, () => {
    console.log(`Example app listening at http://localhost:${process.env.AUTH_SERVER_PORT || 5555}`);
});
