"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app = require("./app");
const PORT = process.env.PORT || 3000;
app.app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
});
//# sourceMappingURL=server.js.map