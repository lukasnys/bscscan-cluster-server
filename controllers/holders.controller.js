const scrapeHolders = require("../util/scraper");
const { getLinks, getTokenMetadata } = require("../util/moralis-api");

const Token = require("../models/token.model");
const Holder = require("../models/holder.model");
const Link = require("../models/link.model");

const HolderVM = require("../viewmodels/holder.viewmodel");
const LinkVM = require("../viewmodels/link.viewmodel");

const { getTodayString, isWithinWeek } = require("../util/date");

const getHoldersGraph = (req, res) => {
    getHoldersGraphUtil(req, res, false);
};

const getHoldersGraphForce = (req, res) => {
    getHoldersGraphUtil(req, res, true);
};

const getHoldersGraphUtil = async (req, res, force) => {
    try {
        let contract = req.params.contract;
        if (!contract) return sendStatus(400);
        contract = contract.toLowerCase();

        let token = await Token.findByAddress(contract);

        if (token) {
            if (!force && isWithinWeek(token.date_added)) {
                const holders = await Holder.findAllByToken(contract);
                const links = await Link.findAllByToken(contract);

                await Token.visit(contract);

                // If token exists but no holders, the scraper should be busy so return empty array
                if (holders.length === 0) return res.json({});

                const holdersVM = holders.map(h => new HolderVM(h));
                const linksVM = links.map(l => new LinkVM(l));

                res.json({ token, holders: holdersVM, links: linksVM });
                return;
            }

            await Link.deleteAllByToken(contract);
            await Holder.deleteAllByToken(contract);
            await Token.updateDate(contract, getTodayString());
        } else {
            const tokenMetaData = await getTokenMetadata(contract);
            if (tokenMetaData == null) return res.sendStatus(400);

            const { name, symbol, decimals, logo } = tokenMetaData;
            const newToken = new Token(contract, name, symbol, parseInt(decimals), logo);

            await Token.create(newToken);
            token = newToken;
        }

        // We have to scrape holders and save them in database
        const holders = await scrapeHolders(contract)
            .then(holders => holders)
            .catch(async err => {
                await Token.delete(contract);
                throw err;
            });

        const realHolders = holders.filter(h => !h.is_contract && !h.name);

        const links = await getLinks(realHolders)
            .then(links => links.map(l => new Link({ token_address: contract, ...l })))
            .catch(async err => {
                await Token.delete(contract);
                throw err;
            });

        await Holder.createMany(holders);
        await Link.createMany(links);

        const holdersVM = holders.map(h => new HolderVM(h));
        const linksVM = links.map(l => new LinkVM(l));

        res.json({ token, holders: holdersVM, links: linksVM });
    } catch (e) {
        res.sendStatus(500);
        console.error(e);
    }
};

module.exports = { getHoldersGraph, getHoldersGraphForce };
