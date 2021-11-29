const scrapeHolders = require("../util/scraper");
const { getLinks, getTokenMetadata } = require("../util/moralis-api");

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

const getHolders = async (req, res) => {
    try {
        let contract = req.params.contract;
        if (!contract) return sendStatus(400);
        contract = contract.toLowerCase();

        let token = await Token.findByAddress(contract);

        if (token) {
            if (isWithinWeek(token.date_added)) {
                // Token is in database and less than 1 week old
                const holders = await Holder.findAllByToken(contract);

                // If token exists but no holders, the scraper should be busy so return empty array
                if (holders.length === 0) return res.json({});

                const holdersVM = holders.map(h => new HolderVM(h));

                res.json({ token, holders: holdersVM });
                return;
            }

            await Link.deleteAllByToken(contract);
            await Holder.deleteAllByToken(contract);
            await Token.updateDate(contract, getTodayString());
        } else {
            const tokenMetaData = await getTokenMetadata(contract);
            if (tokenMetaData == null) return res.sendStatus(400);

            const newToken = new Token({
                token_address: contract,
                name: tokenMetaData.name,
                symbol: tokenMetaData.symbol,
                decimals: parseInt(tokenMetaData.decimals),
                logo: tokenMetaData.logo,
                date_added: getTodayString(),
            });
            await Token.create(newToken);
            token = newToken;
        }

        // If either scraping or web requests fail, delete the token
        const holders = await scrapeHolders(contract)
            .then(holders => holders)
            .catch(async err => {
                await Token.delete(contract);
                throw err;
            });

        const realHolders = holders.filter(h => !h.is_contract && !h.name);

        const links = await getLinks(contract, realHolders)
            .then(links => links)
            .catch(async err => {
                await Token.delete(contract);
                throw err;
            });

        await Holder.createMany(holders);
        await Link.createMany(links);

        const holdersVM = holders.map(h => new HolderVM(h));

        res.json({ token, holders: holdersVM });
    } catch (e) {
        res.sendStatus(500);
        console.error(e);
    }
};

const getHoldersGraph = async (req, res) => {
    try {
        let contract = req.params.contract;
        if (!contract) return sendStatus(400);
        contract = contract.toLowerCase();

        let token = await Token.findByAddress(contract);

        if (token) {
            if (isWithinWeek(token.date_added)) {
                // Token is in database and less than 1 week old
                const holders = await Holder.findAllByToken(contract);
                const links = await Link.findAllByToken(contract);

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

            const newToken = new Token({
                token_address: contract,
                name: tokenMetaData.name,
                symbol: tokenMetaData.symbol,
                decimals: parseInt(tokenMetaData.decimals),
                logo: tokenMetaData.logo,
                date_added: getTodayString(),
            });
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

        const links = await getLinks(contract, realHolders)
            .then(links => links)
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

module.exports = { getHolders, getHoldersGraph };
