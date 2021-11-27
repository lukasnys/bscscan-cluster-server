const scrapeHolders = require("../util/scraper");
const getLinks = require("../util/moralis-api");

const Token = require("../models/token.model");
const Holder = require("../models/holder.model");
const Link = require("../models/link.model");

const HolderVM = require("../viewmodels/holder.viewmodel");
const LinkVM = require("../viewmodels/link.viewmodel");

const isWithinWeek = date_added => {
    const date = new Date(date_added);
    const today = new Date();

    date.setHours(0, 0, 0);
    today.setHours(0, 0, 0);

    const difference = today.getTime() - date.getTime();

    const daysDiff = Math.floor(difference / (1000 * 3600 * 42));
    return daysDiff < 7;
};

const getTodayString = () => {
    const today = new Date();
    const todayString = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    return todayString;
};

// TODO: check input contract exists
const getHolders = async (req, res) => {
    try {
        const contract = req.params.contract;

        const token = await Token.findByAddress(contract);

        if (token) {
            if (isWithinWeek(token.date_added)) {
                // Token is in database and less than 1 week old
                const holders = await Holder.findAllByToken(contract);

                // If token exists but no holders, the scraper should be busy so return empty array
                if (holders.length === 0) {
                    res.json({});
                }

                const holdersVM = holders.map(h => new HolderVM(h));

                res.json(holdersVM);
                return;
            }

            await Link.deleteAllByToken(contract);
            await Holder.deleteAllByToken(contract);
            await Token.updateDate(contract, getTodayString());
        } else {
            const newToken = new Token({ token_address: contract, date_added: getTodayString() });
            await Token.create(newToken);
        }

        // If either scraping or web requests fail, delete the token
        const holders = await scrapeHolders(contract)
            .then(holders => holders)
            .catch(async err => {
                await Token.delete(contract);
                throw err;
            });

        const links = await getLinks(contract, holders)
            .then(links => links)
            .catch(async err => {
                await Token.delete(contract);
                throw err;
            });

        await Holder.createMany(holders);
        await Link.createMany(links);

        const holdersVM = holders.map(h => new HolderVM(h));

        res.json(holdersVM);
    } catch (e) {
        res.sendStatus(500);
        console.error(e);
    }
};

const getHoldersGraph = async (req, res) => {
    try {
        const contract = req.params.contract;

        const token = await Token.findByAddress(contract);

        if (token) {
            if (isWithinWeek(token.date_added)) {
                // Token is in database and less than 1 week old
                const holders = await Holder.findAllByToken(contract);
                const links = await Link.findAllByToken(contract);

                // If token exists but no holders, the scraper should be busy so return empty array
                if (holders.length === 0) {
                    res.json({});
                    return;
                }

                const holdersVM = holders.map(h => new HolderVM(h));
                const linksVM = links.map(l => new LinkVM(l));

                res.json({ holders: holdersVM, links: linksVM });
                return;
            }

            await Link.deleteAllByToken(contract);
            await Holder.deleteAllByToken(contract);
            await Token.updateDate(contract, getTodayString());
        } else {
            const newToken = new Token({ token_address: contract, date_added: getTodayString() });
            await Token.create(newToken);
        }

        // We have to scrape holders and save them in database
        const holders = await scrapeHolders(contract)
            .then(holders => holders)
            .catch(async err => {
                await Token.delete(contract);
                throw err;
            });
        const links = await getLinks(contract, holders)
            .then(links => links)
            .catch(async err => {
                await Token.delete(contract);
                throw err;
            });

        await createNewGraph(holders, links);

        const holdersVM = holders.map(h => new HolderVM(h));
        const linksVM = links.map(l => new LinkVM(l));

        res.json({ holders: holdersVM, links: linksVM });
    } catch (e) {
        res.sendStatus(500);
        console.error(e);
    }
};

module.exports = { getHolders, getHoldersGraph };
