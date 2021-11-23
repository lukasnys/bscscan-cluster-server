const { API_BASE_URL, API_MODULE, API_MODULE_ACCOUNT, API_ACTION, API_ACTION_TXLIST, API_ADDRESS } = require("../config/config");
const axios = require("axios");
const Link = require("../models/link.model");

function getURL(contract) {
    return API_BASE_URL + API_MODULE + API_MODULE_ACCOUNT + API_ACTION + API_ACTION_TXLIST + API_ADDRESS + contract;
}

async function getTransactionsJson(contract) {
    const URL = getURL(contract);

    const response = await axios.get(URL);

    if (response.data.status != 1) {
        throw new Error("An error occured: " + response.data.message);
    }

    return response.data.result;
}

function getHoldersMap(holders) {
    const map = new Map();

    for (const holder of holders) {
        map.set(holder.contract, holder.id);
    }

    return map;
}

function getUniqueLinks(links) {
    return links.filter((link, index, self) => index === self.findIndex(t => t.source === link.source && t.target === link.target));
}

function getLinksHelper(transactions, holdersMap) {
    const links = [];

    for (const t of transactions) {
        const fromAddress = t.from;
        const toAddress = t.to;

        if (holdersMap.has(fromAddress) && holdersMap.has(toAddress)) {
            let fromId = holdersMap.get(fromAddress);
            let toId = holdersMap.get(toAddress);

            // Always insert using lowest index first
            if (fromId > toId) {
                [fromId, toId] = [toId, fromId];
            }

            links.push({
                source: fromId,
                target: toId,
            });
        }
    }

    return getUniqueLinks(links);
}

async function getLinks(contract, holders) {
    // let transactions = await getTransactionsJson(contract);

    // const holdersMap = getHoldersMap(holders);

    // let links = getLinksHelper(transactions, holdersMap);
    // links = getUniqueLinks(links);

    let links = [
        { source: 2, target: 5 },
        { source: 2, target: 20 },
        { source: 2, target: 7 },
        { source: 2, target: 9 },
        { source: 2, target: 4 },
        { source: 50, target: 70 },
        { source: 60, target: 80 },
    ];

    links = links.map(l => new Link({ token_address: contract, ...l }));

    return links;
}

module.exports = getLinks;
