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

app.use(function(req, res, next) {
	console.log('test');
	next();
})

app.use(
    cors({
	    origin: "https://bscscan-cluster.xyz",
        methods: ["POST", "GET", "OPTIONS"],
        allowedHeaders: ['Content-Type', 'authorization'],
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
                key: fs.readFileSync("../server-keys/privkey.pem", "utf-8"),
                cert: fs.readFileSync("../server-keys/cert.pem", "utf-8"),
		ca: fs.readFileSync("../server-keys/chain.pem", "utf-8")
            },
            app
        )
        .listen(process.env.AUTH_SERVER_PORT || 5555, "bscscan-cluster.xyz",  () => {
            console.log("Listening on port", process.env.AUTH_SERVER_PORT || 5555);
        });
} else {
    app.listen(process.env.AUTH_SERVER_PORT || 5555, () => {
        console.log(`Example app listening at http://localhost:${process.env.AUTH_SERVER_PORT || 5555}`);
    });
}
