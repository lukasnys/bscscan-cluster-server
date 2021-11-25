require("dotenv").config();

const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { getHolders, getHoldersGraph } = require("./controllers/holders.controller");

const app = express();
app.use(
    cors({
        origin: process.env.ORIGIN,
        methods: ["GET"],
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

app.listen(process.env.SERVER_PORT || 4444, () => {
    console.log(`Example app listening at http://localhost:${process.env.SERVER_PORT || 4444}`);
});
