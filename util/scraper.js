const puppeteer = require("puppeteer");
const cheerio = require("cheerio");
const { BASE_URL, TOKEN, HOLDERS_TAB } = require("../config/config");
const Holder = require("../models/holder.model");

const CC = "0x10e24a15bb2b49f6211401af82f0f3ebed05bf71";

function getHoldersCurrentPage($) {
    let ids = [];
    let contracts = [];
    let quantities = [];
    let percentages = [];

    $("table > tbody > tr > td:nth-child(1)").each((i, element) => ids.push($(element).text()));
    $("table > tbody > tr > td:nth-child(2)").map((i, element) => contracts.push($(element).text()));
    $("table > tbody > tr > td:nth-child(3)").map((i, element) => quantities.push($(element).text()));
    $("table > tbody > tr > td:nth-child(4)").map((i, element) => percentages.push($(element).text()));

    ids = ids.map(n => parseFloat(n));
    contracts = contracts.map(c => c.trim());
    quantities = quantities.map(q => parseFloat(q.split(",").join("")));
    percentages = percentages.map(p => parseFloat(p.replace("%", "")));

    let holders = [];
    for (let i = 0; i < ids.length; i++) {
        holders.push({
            id: ids[i],
            holder_address: contracts[i],
            quantity: quantities[i],
            percentage: percentages[i],
        });
    }

    return holders;
}

async function clickNext(frame) {
    await frame.waitForSelector('#maintable nav > ul > li > a.page-link[aria-label="Next"]');
    await frame.waitForTimeout(1000);
    await frame.click('#maintable nav > ul > li > a.page-link[aria-label="Next"]');
    await frame.waitForTimeout(1000);
    return true;
}

async function getHolders(frame) {
    // Get first 50 holders
    await frame.waitForSelector("table tbody");
    let frameBody = await frame.$eval("body", body => body.innerHTML);
    let $ = cheerio.load(frameBody);
    let holders = getHoldersCurrentPage($);

    await clickNext(frame);

    // Get next 50 holders
    await frame.waitForSelector("table tbody");
    frameBody = await frame.$eval("body", body => body.innerHTML);
    $ = cheerio.load(frameBody);
    holders.push(...getHoldersCurrentPage($));

    await clickNext(frame);

    // Get last 50 holders
    await frame.waitForSelector("table tbody");
    frameBody = await frame.$eval("body", body => body.innerHTML);
    $ = cheerio.load(frameBody);
    holders.push(...getHoldersCurrentPage($));

    return holders;
}

async function scrapeHolders(contract) {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.goto(BASE_URL + TOKEN + contract + HOLDERS_TAB);

    await page.waitForSelector("#tokeholdersiframe");
    const framehandle = await page.$("#tokeholdersiframe");
    const frame = await framehandle.contentFrame();

    await frame.waitForSelector("body");
    await frame.waitForSelector("table");

    let holders = await getHolders(frame);
    holders = holders.map(h => new Holder({ token_address: contract, ...h }));

    await browser.close();

    return holders;
}

module.exports = scrapeHolders;
