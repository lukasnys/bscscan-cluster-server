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
const masterKey = process.env.MORALIS_MASTER_KEY;
Moralis.start({ serverUrl: serverUrl, appId: appId, masterKey: masterKey });

const app = express();
app.use(bodyParser.json());
app.use(
    cors({
        origin: process.env.ORIGIN,
        methods: ["GET", "OPTIONS"],
    })
);

const verifyUserSubscription = (req, res, next) => {
    const sessionToken = req.get("Session");

    if (!sessionToken) return res.sendStatus(401);

    Moralis.User.enableUnsafeCurrentUser();
    Moralis.User.become(sessionToken).then(
        async user => {
            const query = new Moralis.Query("Subscription");
            query.equalTo("user", user);
            const data = await query.find();
            if (data.length !== 1) return res.sendStatus(401);
            const subscription = data[0];

            // Check subscription type not 0 (no subscription)
            const subType = subscription.get("subscriptionType");
            if (subType === 0) return res.sendStatus(401);

            // Check if subscription date is after today
            const subDate = subscription.get("subscriptionDate");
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

app.get("/holders/graph/:contract", verifyUserSubscription, getHoldersGraph);

app.get("/holders/graph/force/:contract", verifyUserSubscription, verifyUserPro, getHoldersGraphForce);

if (process.env.ENVIRONMENT !== "DEVELOPMENT") {
    https
        .createServer(
            {
                key: fs.readFileSync("/etc/letsencrypt/live/bscscan-cluster.xyz/privkey.pem", "utf-8"),
                cert: fs.readFileSync("/etc/letsencrypt/live/bscscan-cluster.xyz/cert.pem", "utf-8"),
                ca: fs.readFileSync("/etc/letsencrypt/live/bscscan-cluster.xyz/chain.pem", "utf-8"),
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
