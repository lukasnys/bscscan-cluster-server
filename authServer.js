require("dotenv").config();

const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const bodyParser = require("body-parser");
const { v4: uuidv4 } = require("uuid");

const User = require("./models/user.model");

const app = express();

const urlencodedParser = bodyParser.urlencoded({ extended: false });
app.use(bodyParser.json());

app.use(cors());

const generateAccessToken = user => {
    return jwt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "1800s" });
};

const getTodayString = () => {
    const today = new Date();
    const todayString = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    return todayString;
};

app.get("/", (req, res) => {
    res.send("Hello world");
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

        const token = generateAccessToken({ userid: user.userid, email: user.email, username: user.username });

        res.status(200).json(token);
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
            const token = generateAccessToken({ userid: user.userid, email: user.email, username: user.username });

            return res.status(200).json(token);
        }

        res.sendStatus(401);
    } catch (err) {
        console.error(err);
        res.sendStatus(500);
    }
});

app.listen(process.env.AUTH_SERVER_PORT || 4000, () => {
    console.log(`Example app listening at http://localhost:${process.env.AUTH_SERVER_PORT || 4000}`);
});
