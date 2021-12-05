const puppeteer = require("puppeteer");
const cheerio = require("cheerio");
const { BASE_URL, TOKEN, HOLDERS_TAB } = require("../config/config");
const Holder = require("../models/holder.model");

function getHoldersCurrentPage($) {
    let ids = [];
    let isContract = [];
    let names = [];
    let contracts = [];
    let quantities = [];
    let percentages = [];

    $("table > tbody > tr > td:nth-child(1)").each((i, element) => ids.push($(element).text()));
    $("table > tbody > tr > td:nth-child(2) span").each((i, element) => {
        let originalTitle = element.attribs["data-original-title"];
        if (originalTitle) {
            originalTitle = originalTitle.replace("Public Tag: ", "");
            const title = originalTitle.substring(0, originalTitle.lastIndexOf("("));
            const contract = originalTitle.substring(
                originalTitle.lastIndexOf("(") + 1,
                originalTitle.lastIndexOf(")")
            );

            names.push(title);
            contracts.push(contract);
        } else {
            names.push("");
            contracts.push($(element).text());
        }

        isContract.push(element.children.map(i => i.name).includes("i"));
    });
    $("table > tbody > tr > td:nth-child(3)").each((i, element) => quantities.push($(element).text()));
    $("table > tbody > tr > td:nth-child(4)").each((i, element) => percentages.push($(element).text()));

    ids = ids.map(n => parseFloat(n));
    names = names.map(t => t.trim());
    contracts = contracts.map(c => c.trim());
    quantities = quantities.map(q => parseFloat(q.split(",").join("")));
    percentages = percentages.map(p => parseFloat(p.replace("%", "")));

    let holders = [];
    for (let i = 0; i < ids.length; i++) {
        holders.push({
            id: ids[i],
            is_contract: isContract[i],
            name: names[i],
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

async function getHoldersCurrentPageHelper(frame) {
    await frame.waitForSelector("table tbody");
    let frameBody = await frame.$eval("body", body => body.innerHTML);
    let $ = cheerio.load(frameBody);
    return getHoldersCurrentPage($);
}

async function getHolders(frame, n) {
    let holders = await getHoldersCurrentPageHelper(frame);

    if (n <= 50) return holders;
    await clickNext(frame);
    holders.push(...(await getHoldersCurrentPageHelper(frame)));

    if (n <= 100) return holders;
    await clickNext(frame);
    holders.push(...(await getHoldersCurrentPageHelper(frame)));

    return holders;
}

async function scrapeHolders(contract) {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.goto(BASE_URL + TOKEN + contract + HOLDERS_TAB);

    const [holdersElement] = await page.$x('//*[@id="ContentPlaceHolder1_tr_tokenHolders"]/div/div[2]/div/div');
    const holdersText = await page.evaluate(el => el.textContent, holdersElement);
    const numberOfHolders = parseInt(holdersText.trim().split(" ")[0].replace(",", ""));

    await page.waitForSelector("#tokeholdersiframe");
    const framehandle = await page.$("#tokeholdersiframe");
    const frame = await framehandle.contentFrame();

    await frame.waitForSelector("body");
    await frame.waitForSelector("table");

    let holders = await getHolders(frame, numberOfHolders);
    holders = holders.map(h => new Holder({ token_address: contract, ...h }));

    await browser.close();

    return holders;
}

module.exports = scrapeHolders;
