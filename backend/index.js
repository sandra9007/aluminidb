const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./src/config/db");
const resumeRoutes = require("./src/routes/resumeRoutes");
const authRoutes = require("./src/routes/authRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("src/uploads"));

connectDB();

// ✅ MATCH FRONTEND ROUTES
app.use("/api/resumes", resumeRoutes);
app.use("/api/auth", authRoutes);

app.listen(process.env.PORT || 5002, () =>
  console.log(`Server running on port ${process.env.PORT || 5002}`)
);
