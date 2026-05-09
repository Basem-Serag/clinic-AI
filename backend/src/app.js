"use strict";
const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors({ origin: "http://localhost:4200" }));
app.use(express.json());
app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
});
module.exports = { app };
//# sourceMappingURL=app.js.map