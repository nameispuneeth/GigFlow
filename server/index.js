const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");

dotenv.config();
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth.routes");
const gigRoutes = require("./routes/gig.routes");
const bidRoutes = require("./routes/bid.routes");

const app = express();
const port = process.env.PORT || 8000;

app.use(cors({ origin: ["http://localhost:5173"], credentials: true }));
app.use(cookieParser());
app.use(express.json());
connectDB();

app.use("/api", authRoutes);
app.use("/api", gigRoutes);
app.use("/api", bidRoutes);

app.get("/", (req, res) => {
  res.send("GigFlow API");
});

app.listen(port, () => console.log(`Server is running on port ${port}`));
