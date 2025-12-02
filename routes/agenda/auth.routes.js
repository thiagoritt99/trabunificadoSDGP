const express = require("express");
const jwt = require("jsonwebtoken");
const pool = require("../../db");

const router = express.Router();
const SECRET = "seu-segredo-super-seguro";

// Login da AGENDA (mesmo login da API principal)
router.post("/login", async (req, res) => {
  const { email, senha } = req.body;

  const user = await pool.query(
    "SELECT id, nomeCompleto FROM usuarios WHERE email = $1 AND senha = $2",
    [email, senha]
  );

  if (user.rows.length === 0)
    return res.status(401).json({ error: "Credenciais inválidas." });

  const token = jwt.sign({ id: user.rows[0].id }, SECRET, {
    expiresIn: "1h",
  });

  res.json({
    message: "Login agenda realizado com sucesso",
    token,
    usuarioId: user.rows[0].id,
    nome: user.rows[0].nomecompleto,
  });
});

module.exports = router;
