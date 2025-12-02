const express = require("express");
const pool = require("../db");
const router = express.Router();

/* =============================
   Criar lista
============================= */
router.post("/", async (req, res) => {
  const { nome } = req.body;

  if (!nome)
    return res.status(400).json({ error: "nome é obrigatório." });

  const nova = await pool.query(
    "INSERT INTO listas (nome, usuarioId) VALUES ($1, $2) RETURNING *",
    [nome, req.userId]
  );

  res.status(201).json(nova.rows[0]);
});

/* =============================
   Listar listas do usuário
============================= */
router.get("/", async (req, res) => {
  const listas = await pool.query(
    "SELECT * FROM listas WHERE usuarioId = $1",
    [req.userId]
  );

  for (let lista of listas.rows) {
    const tarefas = await pool.query(
      "SELECT * FROM tarefas WHERE listaId = $1 ORDER BY status",
      [lista.id]
    );
    lista.tarefas = tarefas.rows;
  }

  res.json(listas.rows);
});

/* =============================
   Buscar lista por ID
============================= */
router.get("/:id", async (req, res) => {
  const lista = await pool.query(
    "SELECT * FROM listas WHERE id = $1 AND usuarioId = $2",
    [req.params.id, req.userId]
  );

  if (lista.rows.length === 0)
    return res.status(404).json({ error: "Lista não encontrada." });

  const tarefas = await pool.query(
    "SELECT * FROM tarefas WHERE listaId = $1 ORDER BY status",
    [req.params.id]
  );

  res.json({ ...lista.rows[0], tarefas: tarefas.rows });
});

/* =============================
   Atualizar lista
============================= */
router.put("/:id", async (req, res) => {
  const { nome } = req.body;

  if (!nome)
    return res.status(400).json({ error: "nome é obrigatório." });

  const existe = await pool.query(
    "SELECT * FROM listas WHERE id = $1 AND usuarioId = $2",
    [req.params.id, req.userId]
  );

  if (existe.rows.length === 0)
    return res.status(404).json({ error: "Lista não encontrada." });

  const atualizada = await pool.query(
    "UPDATE listas SET nome = $1 WHERE id = $2 RETURNING *",
    [nome, req.params.id]
  );

  res.json(atualizada.rows[0]);
});

/* =============================
   Deletar lista
============================= */
router.delete("/:id", async (req, res) => {
  const existe = await pool.query(
    "SELECT * FROM listas WHERE id = $1 AND usuarioId = $2",
    [req.params.id, req.userId]
  );

  if (existe.rows.length === 0)
    return res.status(404).json({ error: "Lista não encontrada." });

  await pool.query("DELETE FROM listas WHERE id = $1", [req.params.id]);

  res.status(204).send();
});

module.exports = router;
