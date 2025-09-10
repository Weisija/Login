// app.js
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
require("dotenv").config();
dotenv.config();
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");

const app = express();

// Conexión BD
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public"))); // servir archivos HTML

// Rutas
app.use("/api/auth", authRoutes);

// Puerto
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor en http://localhost:${PORT}`);
});