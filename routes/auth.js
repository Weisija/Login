// routes/auth.js
const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// POST /api/auth/register -> Crear nuevo usuario
router.post("/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ ok: false, msg: "Email y contraseña son obligatorios" });
    }

    // Verificar si ya existe
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ ok: false, msg: "El correo ya está registrado" });

    // Hashear contraseña
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = new User({ email, passwordHash, name });
    await newUser.save();

    res.status(201).json({ ok: true, msg: "Usuario registrado con éxito" });
  } catch (err) {
    res.status(500).json({ ok: false, msg: "Error del servidor" });
  }
});

// POST /api/auth/login -> Autenticación
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Buscar usuario
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ ok: false, msg: "Credenciales incorrectas" });

    // Comparar contraseña
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(401).json({ ok: false, msg: "Credenciales incorrectas" });

    // Generar token
    const token = jwt.sign({ uid: user._id, email: user.email }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN
    });

    res.json({ ok: true, msg: "Inicio de sesión correcto", token, name: user.name });
  } catch (err) {
    res.status(500).json({ ok: false, msg: "Error del servidor" });
  }
});

module.exports = router;