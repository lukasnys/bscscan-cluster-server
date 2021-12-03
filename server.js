require("dotenv").config();

const express = require("express");
const cors = require("cors");
const https = require("https");
const fs = require("fs");
const bodyParser = require("body-parser");
const Moralis = require("moralis/node");

const { getHolders, getHoldersGraph, getHoldersGraphForce } = require("./controllers/holders.controller");
const { isAfterToday } = require("./util/date");
const { trial, subscription } = require("./controllers/subscription.controller");

const serverUrl = process.env.MORALIS_SERVER_URL;
const appId = process.env.MORALIS_APP_ID;
Moralis.start({ serverUrl: serverUrl, appId: appId });

const app = express();
app.use(bodyParser.json());
app.use(
    cors({
        origin: process.env.ORIGIN,
        methods: ["GET", "OPTIONS"],
    })
);

// const verifyToken = (req, res, next) => {
//     const authorizationHeader = req.headers["authorization"];
//     const token = authorizationHeader && authorizationHeader.split(" ")[1]; // Bearer TOKEN

//     if (token == null) return res.sendStatus(401);

//     jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
//         if (err) return res.sendStatus(401);

//         req.user = user;

//         next();
//     });
// };

const verifyUserSubscription = (req, res, next) => {
    const sessionToken = req.get("Session");

    if (!sessionToken) return res.sendStatus(401);

    Moralis.User.enableUnsafeCurrentUser();
    Moralis.User.become(sessionToken).then(
        user => {
            // Check subscription type not 0 (no subscription)
            const subType = user.get("subscriptionType");
            if (subType === 0) return res.sendStatus(401);

            // Check if subscription date is after today
            const subDate = user.get("subscriptionDate");
            if (!subDate || !isAfterToday(subDate)) return res.sendStatus(401);

            req.subscriptionDate = subDate;
            req.subscriptionType = subType;
            next();
        },
        () => {
            return res.sendStatus(401);
        }
    );
};

const verifyUserPro = (req, res, next) => {
    const subType = req.subscriptionType;
    if (subType !== 3) return res.sendStatus(401);
    next();
};

app.post("/subscription", subscription);

app.post("/subscription/trial", trial);

app.get("/holders/:contract", verifyUserSubscription, getHolders);

app.get("/holders/graph/:contract", verifyUserSubscription, getHoldersGraph);

app.get("/holders/graph/force/:contract", verifyUserSubscription, verifyUserPro, getHoldersGraphForce);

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
