const Moralis = require("moralis/node");

const { isAfterToday } = require("../util/date");

const getPrice = (type, plan) => {
    if (type === "monthly" && plan === "standard") return 0.01;
    else if (type === "monthly" && plan === "pro") return 0.02;
    else if (type === "yearly" && plan === "standard") return 0.1;
    else if (type === "yearly" && plan === "pro") return 0.2;
};

const subscription = async (req, res) => {
    const sessionToken = req.get("Session");
    if (!sessionToken) return res.sendStatus(401);

    if (!req.body || !req.body.plan || !req.body.type || !req.body.transaction) return res.sendStatus(400);

    // Check transaction

    Moralis.User.enableUnsafeCurrentUser();
    Moralis.User.become(sessionToken).then(
        async user => {
            const subTypeCheck = user.get("subscriptionType");
            const subDateCheck = user.get("subscriptionDate");

            // TODO: upgrade and extend functionality
            if (subTypeCheck !== 0 && isAfterToday(subDateCheck)) return res.sendStatus(400);

            // Check if transaction has been used already
            const usedTransQuery = new Moralis.Query("UsedTransaction");
            usedTransQuery.equalTo("transaction_hash", req.body.transaction);
            const usedTransactions = await usedTransQuery.find();
            if (usedTransactions.length !== 0) return res.sendStatus(400);

            // Check if transaction exists
            const transactionQuery = new Moralis.Query("BscTransactions");
            transactionQuery.equalTo("hash", req.body.transaction);
            const transactions = await transactionQuery.find();
            if (transactions.length !== 1) return res.sendStatus(400);
            const transaction = transactions[0];

            // Check that the details of the transactions are correct
            const fromAddress = transaction.get("from_address");
            const toAddress = transaction.get("to_address");
            const value = parseFloat(transaction.get("value")) / Math.pow(10, 18); // 18 decimals

            if (fromAddress !== user.get("ethAddress")) return res.sendStatus(400);
            if (toAddress !== process.env.TO_ADDRESS) return res.sendStatus(400);
            if (value !== getPrice(req.body.type, req.body.plan)) return res.sendStatus(400);

            // Add transaction to used transactions
            const usedTransaction = new Moralis.Object("UsedTransaction", {
                transaction_hash: req.body.transaction,
            });
            await usedTransaction.save();

            // Set subType and subDate
            const today = new Date();
            if (req.body.type === "monthly") today.setMonth(today.getMonth() + 1);
            else if (req.body.type === "yearly") today.setFullYear(today.getFullYear() + 1);

            const subType = req.body.plan === "standard" ? 2 : 3;

            user.set("subscriptionDate", today);
            user.set("subscriptionType", subType);
            user.save();

            return res.sendStatus(200);
        },
        () => res.sendStatus(401)
    );
};

const trial = async (req, res) => {
    const sessionToken = req.get("Session");

    if (!sessionToken) return res.sendStatus(401);

    Moralis.User.enableUnsafeCurrentUser();
    Moralis.User.become(sessionToken).then(
        async user => {
            const usedTrial = user.get("usedTrial");
            if (usedTrial) return res.sendStatus(400);

            const subType = user.get("subscriptionType");
            const subDate = user.get("subscriptionDate");

            // If user has active subscription, don't activate trial.
            if (subType !== 0 && isAfterToday(subDate)) return res.sendStatus(400);

            const today = new Date();
            today.setDate(today.getDate() + 7);

            user.set("usedTrial", true);
            user.set("subscriptionType", 1);
            user.set("subscriptionDate", today);
            await user.save();

            res.sendStatus(200);
        },
        () => res.sendStatus(401)
    );
};

module.exports = { trial, subscription };
