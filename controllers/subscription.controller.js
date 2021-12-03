const Moralis = require("moralis/node");

const { isAfterToday } = require("../util/date");

const getPrice = (type, plan) => {
    if (type === "monthly" && plan === "standard") return 0.01;
    else if (type === "monthly" && plan === "pro") return 0.02;
    else if (type === "yearly" && plan === "standard") return 0.1;
    else if (type === "yearly" && plan === "pro") return 0.2;
};

const getSubscription = async _user => {
    const query = new Moralis.Query("Subscription");
    query.equalTo("user", _user);
    const data = await query.find();

    if (data.length === 1) return data[0];

    const subscriptionACL = new Moralis.ACL();
    subscriptionACL.setReadAccess(_user.id, true);

    const subscription = new Moralis.Object("Subscription", {
        user: _user,
    });
    subscription.setACL(subscriptionACL);
    await subscription.save(null, { useMasterKey: true });
    return subscription;
};

const hasTransactionBeenUsed = async _transaction_hash => {
    const query = new Moralis.Query("UsedTransaction");
    query.equalTo("transaction_hash", _transaction_hash);
    const usedTransactions = await query.find(null, { useMasterKey: true });
    return usedTransactions.length !== 0;
};

const getTransaction = async _transaction_hash => {
    const query = new Moralis.Query("BscTransactions");
    query.equalTo("hash", _transaction_hash);
    const transactions = await query.find();

    return transactions.length === 1 ? transactions[0] : null;
};

const isTransactionValid = (_transaction, _user, _type, _plan) => {
    const [fromAddress, toAddress, value] = [
        _transaction.get("from_address"),
        _transaction.get("to_address"),
        parseFloat(_transaction.get("value")) / Math.pow(10, 18),
    ];

    if (fromAddress !== _user.get("ethAddress")) return false;
    if (toAddress !== process.env.TO_ADDRESS) return false;
    if (value !== getPrice(_type, _plan)) return false;

    return true;
};

const addUsedTransaction = async _transaction_hash => {
    const usedTransaction = new Moralis.Object("UsedTransaction", {
        transaction_hash: _transaction_hash,
    });

    await usedTransaction.save(null, { useMasterKey: true });
};

const subscription = async (req, res) => {
    const sessionToken = req.get("Session");
    if (!sessionToken) return res.sendStatus(401);

    if (!req.body || !req.body.plan || !req.body.type || !req.body.transaction) return res.sendStatus(400);

    Moralis.User.enableUnsafeCurrentUser();
    Moralis.User.become(sessionToken).then(
        async user => {
            const subscription = await getSubscription(user);

            const subTypeCheck = subscription.get("subscriptionType");
            const subDateCheck = subscription.get("subscriptionDate");

            // TODO: upgrade and extend functionality
            if (subTypeCheck !== 0 && isAfterToday(subDateCheck)) return res.sendStatus(400);

            if (await hasTransactionBeenUsed(req.body.transaction)) return res.sendStatus(400);

            const transaction = await getTransaction(req.body.transaction);
            if (!transaction) return res.sendStatus(400);

            if (!isTransactionValid(transaction, user, req.body.type, req.body.plan)) return res.sendStatus(400);

            // Add transaction to used transactions
            await addUsedTransaction();

            // Set subType and subDate
            const today = new Date();
            if (req.body.type === "monthly") today.setMonth(today.getMonth() + 1);
            else if (req.body.type === "yearly") today.setFullYear(today.getFullYear() + 1);

            const subType = req.body.plan === "standard" ? 2 : 3;

            subscription.set("subscriptionDate", today);
            subscription.set("subscriptionType", subType);
            await subscription.save(null, { useMasterKey: true });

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
            const subscription = await getSubscription(user);

            const usedTrial = subscription.get("usedTrial");
            if (usedTrial) return res.sendStatus(400);

            const subType = subscription.get("subscriptionType");
            const subDate = subscription.get("subscriptionDate");

            // If user has active subscription, don't activate trial.
            if (subType !== 0 && isAfterToday(subDate)) return res.sendStatus(400);

            const today = new Date();
            today.setDate(today.getDate() + 7);

            subscription.set("usedTrial", true);
            subscription.set("subscriptionType", 1);
            subscription.set("subscriptionDate", today);
            await subscription.save(null, { useMasterKey: true });

            res.sendStatus(200);
        },
        () => res.sendStatus(401)
    );
};

module.exports = { trial, subscription };
