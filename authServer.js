require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const https = require("https");
const fs = require("fs");

const { refreshToken, register, login } = require("./controllers/auth.controller");

const app = express();

const urlencodedParser = bodyParser.urlencoded({ extended: false });
app.use(bodyParser.json());
app.use(cookieParser());

app.use(
    cors({
        origin: process.env.ORIGIN,
        methods: ["POST", "GET"],
        credentials: true,
    })
);

app.post("/token", refreshToken);

app.post("/register", register);

app.post("/login", login);

if (process.env.ENVIRONMENT !== "DEVELOPMENT") {
    https
        .createServer(
            {
                key: fs.readFileSync("../server-keys/auth-server.key"),
                cert: fs.readFileSync("../server-keys/auth-server.cert"),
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
