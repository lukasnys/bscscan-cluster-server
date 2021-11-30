require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const https = require("https");
const fs = require("fs");

const { refreshToken, verify, register, login, logout } = require("./controllers/auth.controller");

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(
    cors({
        origin: process.env.ORIGIN,
        methods: ["POST", "GET", "OPTIONS"],
        allowedHeaders: ["Content-Type", "authorization"],
        credentials: true,
    })
);

app.post("/token", refreshToken);

app.post("/register", register);

app.post("/verify/:token", verify);

app.post("/login", login);

app.post("/logout", logout);

if (process.env.ENVIRONMENT !== "DEVELOPMENT") {
    https
        .createServer(
            {
                key: fs.readFileSync("../server-keys/privkey.pem", "utf-8"),
                cert: fs.readFileSync("../server-keys/cert.pem", "utf-8"),
                ca: fs.readFileSync("../server-keys/chain.pem", "utf-8"),
            },
            app
        )
        .listen(process.env.AUTH_SERVER_PORT || 5555, () => {
            console.log("Listening on port", process.env.AUTH_SERVER_PORT || 5555);
        });
} else {
    app.listen(process.env.AUTH_SERVER_PORT || 5555, () => {
        console.log(`Example app listening at http://localhost:${process.env.AUTH_SERVER_PORT || 5555}`);
    });
}
