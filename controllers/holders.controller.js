const scrapeHolders = require("../util/scraper");
const getLinks = require("../util/bscscan-api");

const Token = require("../models/token.model");
const Holder = require("../models/holder.model");
const e = require("express");

const isWithinWeek = date_added => {
    console.log(date_added);
};

// Flow: check database, if scraped within a week return the database version
const getHolders = async (req, res) => {
    const contract = req.params.contract;

    Token.findByAddress(contract, async (err, token) => {
        if (err) {
            const holders = await scrapeHolders(contract);

            const holdersWithContract = holders.map(h => Holder({ token_address: contract, ...h }));
            Holder.createMany(holdersWithContract, (err, res) => {
                if (err) {
                    res.json(holders);
                }
            });

            res.json(holders);
        }

        console.log("token: ", token);

        if (isWithinWeek(token.date_added)) {
            Holder.findAllByToken(token.token_address, (err, holders) => {
                if (err) res.send(err);

                res.json(holders);
            });
        }

        const holders = await scrapeHolders(contract);

        const today = new Date();
        const today_string = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
        const newToken = Token({ token_address: contract, date_added: today_string });

        Token.create(newToken, async (err, _) => {
            if (err) {
                const holders = await scrapeHolders(contract);
                res.json(holders);
            }
        });

        res.json(holders);
    });
};

const getHoldersGraph = async (req, res) => {
    const contract = req.params.contract;

    const holders = await scrapeHolders(contract);
    const links = await getLinks(contract, holders);

    res.json({ holders: holders, links: links });
};

module.exports = { getHolders, getHoldersGraph };
