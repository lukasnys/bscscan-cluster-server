require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");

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

app.post("/token", refreshToken);

app.post("/register", register);

app.post("/login", login);

app.listen(process.env.AUTH_SERVER_PORT || 5555, () => {
    console.log(`Example app listening at http://localhost:${process.env.AUTH_SERVER_PORT || 5555}`);
});
