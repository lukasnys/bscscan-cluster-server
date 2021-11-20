const express = require("express");
const cors = require("cors");

const { PORT } = require("./config/config");
const { getHolders, getHoldersGraph } = require("./controllers/holders.controller");

const app = express();
app.use(cors());

app.get("/holders/:contract", getHolders);

app.get("/holders/graph/:contract", getHoldersGraph);

app.listen(PORT, () => {
    console.log(`Example app listening at http://localhost:${PORT}`);
});
