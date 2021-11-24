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
const { refreshToken, register, login } = require("./controllers/auth.controller");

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

app.post("/token", refreshToken);

app.post("/register", register);

app.post("/login", login);

app.listen(process.env.AUTH_SERVER_PORT || 5555, () => {
    console.log(`Example app listening at http://localhost:${process.env.AUTH_SERVER_PORT || 5555}`);
});
