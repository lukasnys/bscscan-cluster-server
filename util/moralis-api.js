require("dotenv").config();

const { MORALIS_HOLDER_TRANSACTION_URL, MORALIS_TOKEN_METADATA_URL, MORALIS_HOLDER_MINTIME } = require("../config/config");
const axios = require("axios");
const Link = require("../models/link.model");
const Bottleneck = require("bottleneck");

const limiter = new Bottleneck({
    minTime: MORALIS_HOLDER_MINTIME,
});

async function getTransaction(url) {
    return axios.get(url, {
        headers: {
            "X-API-Key": process.env.MORALIS_API_TOKEN,
        },
    });
}

const throttledGetTransaction = limiter.wrap(getTransaction);

async function getTransactions(holders) {
    // Filter out the non addresses (which we can leave out later)
    const holdersFiltered = holders.filter(h => h.holder_address[0] === "0" && h.holder_address[1] === "x");

    const requestUrls = holdersFiltered.map(h => MORALIS_HOLDER_TRANSACTION_URL.replace(":holder", h.holder_address));

    const allThePromises = requestUrls.map(url => {
        return throttledGetTransaction(url);
    });

    return Promise.all(allThePromises).then(data => {
        const transactionArrays = data.map(res => res.data.result);
        return transactionArrays.flat();
    });
}

function getHoldersMap(holders) {
    const map = new Map();

    for (const holder of holders) {
        map.set(holder.holder_address, holder.id);
    }

    return map;
}

function getUniqueLinks(links) {
    const filteredLinks = links.filter((link, index, self) => index === self.findIndex(t => t.source === link.source && t.target === link.target));
    return filteredLinks.filter(l => l.source !== l.target);
}

function getLinksHelper(transactions, holdersMap) {
    const links = [];

    for (const t of transactions) {
        const fromAddress = t.from_address;
        const toAddress = t.to_address;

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
    const transactions = await getTransactions(holders);
    const holdersMap = getHoldersMap(holders);

    let links = getLinksHelper(transactions, holdersMap);
    links = getUniqueLinks(links);

    links = links.map(l => new Link({ token_address: contract, ...l }));

    return links;
}

async function getTokenMetadata(contract) {
    return await axios
        .get(MORALIS_TOKEN_METADATA_URL.replace(":contract", contract), {
            headers: {
                "X-API-Key": process.env.MORALIS_API_TOKEN,
            },
        })
        .then(res => res.data[0])
        .catch(err => null);
}

module.exports = { getLinks, getTokenMetadata };
