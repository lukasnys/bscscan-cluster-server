const Moralis = require("moralis/node");

const { isAfterToday } = require("../util/date");

const subscription = async (req, res) => {
    const sessionToken = req.get("Session");
    if (!sessionToken) return res.sendStatus(401);

    if (!req.body || !req.body.plan || !req.body.type) return res.sendStatus(400);

    // Check transaction

    Moralis.User.enableUnsafeCurrentUser();
    Moralis.User.become(sessionToken).then(
        async user => {
            const subType = user.get("subscriptionType");
            const subDate = user.get("subscriptionDate");

            // TODO: upgrade and extend functionality
            if (subType !== 0 && isAfterToday(subDate)) return res.sendStatus(400);

            // TODO: check if user actually paid us correctly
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
