const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/auth"));
app.use("/api/donors", require("./routes/donor"));
app.use("/api/requests", require("./routes/request"));
app.use("/api/admin", require("./routes/admin"));

app.get("/", (req, res) => res.send("RaktaBondhu API Running ✅"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));