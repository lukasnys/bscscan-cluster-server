const Moralis = require("moralis/node");

const { isAfterToday } = require("../util/date");

const trial = async (req, res) => {
    const sessionToken = req.get("Session");

    if (!sessionToken) return res.sendStatus(401);

    Moralis.User.enableUnsafeCurrentUser();
    Moralis.User.become(sessionToken).then(
        async user => {
            const usedTrial = user.get("usedTrial");
            if (usedTrial) return res.sendStatus(401);

            const subType = user.get("subscriptionType");
            const subDate = user.get("subscriptionDate");

            // If user has active subscription, don't activate trial.
            if (subType !== 0 || isAfterToday(subDate)) return res.sendStatus(400);

            const today = new Date();
            today.setDate(today.getDate() + 7);

            user.set("usedTrial", true);
            user.set("subscriptionType", 1);
            user.set("subscriptionDate", today);
            await user.save();

            res.sendStatus(200);
        },
        () => {
            return res.sendStatus(401);
        }
    );
};

module.exports = { trial };
