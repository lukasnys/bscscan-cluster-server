const Holder = require("../models/holder.model");

exports.getHolders = async (req, res) => {
    const contract = req.params.contract;

    const holders = await scrapeHolders(contract);

    res.json(holders);
};
