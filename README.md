# BscScan Cluster — Server

> Backend for **BscScan Cluster**, a side project I built and ran in late 2021. It found hidden wallet clusters behind BEP-20 tokens on the BNB Smart Chain.
> Front end: [bscscan-cluster-client-react](https://github.com/lukasnys/bscscan-cluster-client-react)

**Status:** archived. The original app is no longer live. The front end runs as a **[live demo](https://bscscan-cluster.netlify.app/)** with mock data, standing in for this server.

![Cluster graph for a token: the selected cluster of 14 wallets controls 15% of the supply](docs/graph.png)

<sub>Screenshot from the demo. The data is randomly generated.</sub>

## The problem

On BscScan, a token's holder list looks like a set of independent wallets. In practice, a few "holders" are often the same person or team. Developers and early buyers spread their supply over many wallets so the token looks decentralised. Those wallets give themselves away because they fund each other.

BscScan Cluster took a token contract, looked at its top 150 holders and found every BNB transfer between them. The result was a graph where linked wallets formed visible clusters, so you could see at a glance how concentrated a token really was.

## What the server does

```
client ──► GET /holders/graph/:contract
             │
             ├─ cached in MySQL and < 7 days old? ──► return it
             │
             ├─ 1. fetch token metadata                  (Moralis Web3 API)
             ├─ 2. scrape top 150 holders from BscScan   (Puppeteer + Cheerio)
             ├─ 3. fetch each holder's transactions       (Moralis, rate-limited at 20 req/s)
             ├─ 4. keep transfers where both sides are top holders,
             │     sum incoming and outgoing BNB per pair  ──► graph edges
             └─ 5. store holders and links, return { token, holders, links }
```

It also ran the business side of the app.

- **Wallet-based auth.** Users logged in with MetaMask or WalletConnect through Moralis. Every request carries a session token, which the server checks with the Moralis server.
- **Crypto subscriptions.** Users paid for plans in BNB, straight from their wallet. The server verified the transaction on-chain before it activated the plan. It checked:
  - the sender is the user's wallet
  - the receiver is the project wallet
  - the amount matches the plan price
  - the transaction hasn't been used before
- **Tiered access.** There was a 7-day trial, a Standard plan and a Pro plan. Pro users could force a fresh scrape instead of the 7-day cache.

## Technical highlights

- **Scraping a live, JS-rendered site.** BscScan renders the holder table inside an iframe, so plain HTTP requests got nothing back. The scraper drives a headless browser, switches into the iframe and pages through it. It works for tokens with fewer than 150 holders too.
- **Staying inside API limits.** Building one graph takes up to 150 Moralis calls. Bottleneck throttles them while they still run concurrently, and a failed call returns an empty result instead of failing the whole graph.
- **Caching expensive work.** One graph takes minutes to build, so results are cached in MySQL and later views of the same token are served instantly. Visit counts per token were recorded to find popular tokens.
- **Iterating on architecture.** The project began with its own auth server: bcrypt, JWT refresh tokens and email verification. I replaced it with wallet-based login through Moralis once it was clear users only wanted to connect a wallet. The original version is still on the `self-auth` branch.

## Tech stack

Node.js · Express · MySQL · Puppeteer · Cheerio · Moralis (Web3 API + auth) · Axios · Bottleneck · Let's Encrypt HTTPS on a self-managed VPS

## Project structure

```
server.js                     Express app, auth and subscription middleware, routes
controllers/
  holders.controller.js       Graph pipeline: cache → scrape → link → store
  subscription.controller.js  Trial and on-chain payment verification
util/
  scraper.js                  Puppeteer/Cheerio BscScan holder scraper
  moralis-api.js              Rate-limited transaction fetching, link building
models/                       MySQL data access (token, holder, link)
viewmodels/                   API response shapes
db.sql                        Schema
```

## API

| Method | Path | Access |
| ------ | ---- | ------ |
| `POST` | `/subscription/trial` | Logged in |
| `POST` | `/subscription` | Logged in. Body: `{ plan, type, transaction }` |
| `GET`  | `/holders/graph/:contract` | Active subscription |
| `GET`  | `/holders/graph/force/:contract` | Pro |

## Running it locally

The external services the app depended on have since changed, so it won't run out of the box. The rough setup was:

1. Run `npm install`, then load `db.sql` into MySQL.
2. Create a `.env` with these variables:
   - `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_DB`
   - `MORALIS_SERVER_URL`, `MORALIS_APP_ID`, `MORALIS_MASTER_KEY`, `MORALIS_API_TOKEN`
   - `TO_ADDRESS` (the payment wallet)
   - `ORIGIN` (the CORS origin)
   - `ENVIRONMENT=DEVELOPMENT`
3. Run `npm run nodemon`. The server listens on `http://localhost:4444`.
