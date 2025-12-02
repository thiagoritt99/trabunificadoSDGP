const express = require("express");
const pool = require("../db");
const router = express.Router();

/* =============================
   Criar usuário
============================= */
router.post("/", async (req, res) => {
  const { nomeCompleto, email, senha } = req.body;

  if (!nomeCompleto || !email || !senha)
    return res
      .status(400)
      .json({ error: "nomeCompleto, email e senha são obrigatórios." });

  try {
    const existe = await pool.query(
      "SELECT id FROM usuarios WHERE email = $1",
      [email]
    );

    if (existe.rows.length > 0)
      return res.status(409).json({ error: "E-mail já cadastrado." });

    const novo = await pool.query(
      `INSERT INTO usuarios (nomeCompleto, email, senha, totalPontos)
       VALUES ($1, $2, $3, 0) RETURNING *`,
      [nomeCompleto, email, senha]
    );

    res.status(201).json(novo.rows[0]);
  } catch (e) {
    res.status(500).json(e);
  }
});

/* =============================
   Listar usuários
============================= */
router.get("/", async (req, res) => {
  const result = await pool.query("SELECT * FROM usuarios ORDER BY id");
  res.json(result.rows);
});

/* =============================
   Buscar usuário por ID
============================= */
router.get("/:id", async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM usuarios WHERE id = $1",
    [req.params.id]
  );

  if (result.rows.length === 0)
    return res.status(404).json({ error: "Usuário não encontrado." });

  res.json(result.rows[0]);
});

/* =============================
   Atualizar usuário
============================= */
router.put("/:id", async (req, res) => {
  const { nomeCompleto, email, senha } = req.body;

  const usuario = await pool.query(
    "SELECT * FROM usuarios WHERE id = $1",
    [req.params.id]
  );

  if (usuario.rows.length === 0)
    return res.status(404).json({ error: "Usuário não encontrado." });

  const atual = usuario.rows[0];

  if (email && email !== atual.email) {
    const emailExiste = await pool.query(
      "SELECT id FROM usuarios WHERE email = $1",
      [email]
    );
    if (emailExiste.rows.length > 0)
      return res.status(409).json({ error: "E-mail já está em uso." });
  }

  const result = await pool.query(
    `UPDATE usuarios
     SET nomeCompleto = $1, email = $2, senha = $3
     WHERE id = $4
     RETURNING *`,
    [
      nomeCompleto || atual.nomecompleto,
      email || atual.email,
      senha || atual.senha,
      req.params.id,
    ]
  );

  res.json(result.rows[0]);
});

/* =============================
   Deletar usuário
============================= */
router.delete("/:id", async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM usuarios WHERE id = $1",
    [req.params.id]
  );

  if (result.rows.length === 0)
    return res.status(404).json({ error: "Usuário não encontrado." });

  await pool.query("DELETE FROM usuarios WHERE id = $1", [req.params.id]);

  res.status(204).send();
});

module.exports = router;
