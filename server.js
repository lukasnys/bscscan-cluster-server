const express = require("express");
const cors = require("cors");

const { PORT } = require("./config/config");
const scrapeHolders = require("./util/scraper");
const getLinks = require("./util/bscscan-api");

const app = express();
app.use(cors());

app.get("/holders/:contract", async (req, res) => {
    const contract = req.params.contract;

    const holders = await scrapeHolders(contract);

    res.json(holders);
});

app.get("/holders/graph/:contract", async (req, res) => {
    const contract = req.params.contract;

    const holders = await scrapeHolders(contract);
    const links = await getLinks(contract, holders);

    res.json({ holders: holders, links: links });
});

app.listen(PORT, () => {
    console.log(`Example app listening at http://localhost:${PORT}`);
});
