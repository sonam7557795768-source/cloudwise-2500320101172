const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const { connectDb } = require("./config/db");

const express = require("express");
const cors = require("cors");
const healthRoute = require("./routes/health");
const calculateRoute = require("./routes/calculate");
const app = express();
app.use(cors());
app.use(express.json());

app.use("/", healthRoute);
app.use("/", calculateRoute);
app.use("/api", calculateRoute);
const PORT = process.env.PORT || 5000;

connectDb();

app.listen(PORT, () => {
  console.log(`Server listening on ${PORT}`);
});
