require("dotenv").config();

const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const https = require("https");
const fs = require("fs");

const { getHolders, getHoldersGraph } = require("./controllers/holders.controller");

const app = express();
app.use(
    cors({
        origin: process.env.ORIGIN,
        methods: ["GET", "OPTIONS"],
    })
);

const verifyToken = (req, res, next) => {
    const authorizationHeader = req.headers["authorization"];
    const token = authorizationHeader && authorizationHeader.split(" ")[1]; // Bearer TOKEN

    if (token == null) return res.sendStatus(401);

    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if (err) return res.sendStatus(401);

        req.user = user;

        next();
    });
};

app.get("/holders/:contract", verifyToken, getHolders);

app.get("/holders/graph/:contract", verifyToken, getHoldersGraph);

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
        .listen(process.env.SERVER_PORT || 4444, () => {
            console.log("Listening on port", process.env.SERVER_PORT || 4444);
        });
} else {
    app.listen(process.env.SERVER_PORT || 4444, () => {
        console.log(`Example app listening at http://localhost:${process.env.SERVER_PORT || 4444}`);
    });
}
