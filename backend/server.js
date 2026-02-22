const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();

/* ==========================
   GLOBAL MIDDLEWARES
========================== */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* ==========================
   ROUTES IMPORT
========================== */
const authRoutes = require("./routes/authRoutes");
const evidenceRoutes = require("./routes/evidenceRoutes");

/* ==========================
   ROUTES USE
========================== */
app.use("/api/auth", authRoutes);
app.use("/api/evidence", evidenceRoutes);

/* ==========================
   ROOT TEST ROUTE
========================== */
app.get("/", (req, res) => {
   res.send("🚀 TruthChain Backend Running Successfully");
});

/* ==========================
   DATABASE CONNECTION
========================== */
mongoose
   .connect(process.env.MONGO_URI)
   .then(() => {
      console.log("✅ MongoDB Connected");
   })
   .catch((err) => {
      console.log("❌ DB Error:", err);
   });


const adminRoutes = require("./routes/adminRoutes");

app.use("/api/admin", adminRoutes);

/* ==========================
   START SERVER
========================== */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
   console.log(`🔥 Server running on port ${PORT}`);
});