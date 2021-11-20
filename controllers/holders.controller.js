const scrapeHolders = require("../util/scraper");
const getLinks = require("../util/bscscan-api");

const getHolders = async (req, res) => {
    const contract = req.params.contract;

    const holders = await scrapeHolders(contract);

    res.json(holders);
};

const getHoldersGraph = async (req, res) => {
    const contract = req.params.contract;

    const holders = await scrapeHolders(contract);
    const links = await getLinks(contract, holders);

    res.json({ holders: holders, links: links });
};

module.exports = { getHolders, getHoldersGraph };
