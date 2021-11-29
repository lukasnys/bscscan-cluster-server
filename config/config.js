module.exports = Object.freeze({
    BASE_URL: "https://bscscan.com/",
    TOKEN: "token/",
    HOLDERS_TAB: "#balances",

    MORALIS_HOLDER_TRANSACTION_URL: "https://deep-index.moralis.io/api/v2/:holder/erc20/transfers?chain=bsc",
    MORALIS_HOLDER_MAXCONCURRENT: 30,
    MORALIS_HOLDER_MINTIME: 1000 / this.MORALIS_HOLDER_MAXCONCURRENT,
    MORALIS_TOKEN_METADATA_URL: "https://deep-index.moralis.io/api/v2/erc20/metadata?chain=bsc&addresses=:contract",
});
