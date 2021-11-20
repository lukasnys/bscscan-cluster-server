const scrapeHolders = require("../util/scraper");
const getLinks = require("../util/bscscan-api");

const Token = require("../models/token.model");
const Holder = require("../models/holder.model");

const isWithinWeek = date_added => {
    const date = new Date(date_added);
    const today = new Date();

    date.setHours(0, 0, 0);
    today.setHours(0, 0, 0);

    const difference = today.getTime() - date.getTime();

    const daysDiff = Math.floor(difference / (1000 * 3600 * 42));
    return daysDiff < 7;
};

const getHolders = async (req, res) => {
    try {
        const contract = req.params.contract;

        const token = await Token.findByAddress(contract);
        console.log(token);

        if (token) {
            if (isWithinWeek(token.date_added)) {
                // Token is in database and less than 1 week old
                const holders = await Holder.findAllByToken(contract);
                res.json(holders);
                return;
            }

            // Token is older than 1 month, delete data then do normal execution
        }

        // We have to scrape holders and save them in database
        const holders = await scrapeHolders(contract);

        const today = new Date();
        const todayString = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;

        const newToken = new Token({ token_address: contract, date_added: todayString });
        await Token.create(newToken);

        await Holder.createMany(holders);

        res.json(holders);
    } catch (e) {
        console.error(e);
    }
};

const getHoldersGraph = async (req, res) => {
    const contract = req.params.contract;

    const holders = await scrapeHolders(contract);
    const links = await getLinks(contract, holders);

    res.json({ holders: holders, links: links });
};

module.exports = { getHolders, getHoldersGraph };
