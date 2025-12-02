const express = require("express");
const pool = require("../db");
const router = express.Router();

/* =============================
   Criar tarefa
============================= */
router.post("/", async (req, res) => {
  const { titulo, descricao, listaId, pontuacao, status } = req.body;

  if (!titulo || !listaId || pontuacao == null)
    return res
      .status(400)
      .json({ error: "titulo, listaId e pontuacao são obrigatórios." });

  const lista = await pool.query(
    "SELECT * FROM listas WHERE id = $1 AND usuarioId = $2",
    [listaId, req.userId]
  );

  if (lista.rows.length === 0)
    return res.status(400).json({ error: "Lista inválida." });

  const nova = await pool.query(
    `INSERT INTO tarefas (titulo, descricao, listaId, pontuacao, status)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [titulo, descricao || "", listaId, pontuacao, status || "pendente"]
  );

  // Regra da gamificação
  if (nova.rows[0].status === "concluida") {
    await pool.query(
      "UPDATE usuarios SET totalPontos = totalPontos + $1 WHERE id = $2",
      [pontuacao, req.userId]
    );
  }

  res.status(201).json(nova.rows[0]);
});

/* =============================
   Listar tarefas do usuário
============================= */
router.get("/", async (req, res) => {
  const listas = await pool.query(
    "SELECT id FROM listas WHERE usuarioId = $1",
    [req.userId]
  );

  const ids = listas.rows.map((l) => l.id);

  if (ids.length === 0) return res.json([]);

  const tarefas = await pool.query(
    `SELECT * FROM tarefas WHERE listaId = ANY($1) ORDER BY status`,
    [ids]
  );

  res.json(tarefas.rows);
});

/* =============================
   Atualizar tarefa
============================= */
router.put("/:id", async (req, res) => {
  const { titulo, descricao, pontuacao, status } = req.body;

  const tarefa = await pool.query(
    "SELECT * FROM tarefas WHERE id = $1",
    [req.params.id]
  );

  if (tarefa.rows.length === 0)
    return res.status(404).json({ error: "Tarefa não encontrada." });

  const lista = await pool.query(
    "SELECT * FROM listas WHERE id = $1 AND usuarioId = $2",
    [tarefa.rows[0].listaid, req.userId]
  );

  if (lista.rows.length === 0)
    return res.status(403).json({ error: "Acesso negado." });

  const antiga = tarefa.rows[0];

  if (status === "concluida" && antiga.status !== "concluida") {
    await pool.query(
      "UPDATE usuarios SET totalPontos = totalPontos + $1 WHERE id = $2",
      [antiga.pontuacao, req.userId]
    );
  }

  const atualizada = await pool.query(
    `UPDATE tarefas SET titulo = $1, descricao = $2, pontuacao = $3, status = $4
     WHERE id = $5 RETURNING *`,
    [
      titulo || antiga.titulo,
      descricao || antiga.descricao,
      pontuacao ?? antiga.pontuacao,
      status || antiga.status,
      req.params.id,
    ]
  );

  res.json(atualizada.rows[0]);
});

/* =============================
   Atualizar status
============================= */
router.patch("/:id/status", async (req, res) => {
  const { status } = req.body;

  if (!status || !["pendente", "andamento", "concluida"].includes(status))
    return res.status(400).json({ error: "status inválido." });

  const tarefa = await pool.query(
    "SELECT * FROM tarefas WHERE id = $1",
    [req.params.id]
  );

  if (tarefa.rows.length === 0)
    return res.status(404).json({ error: "Tarefa não encontrada." });

  const lista = await pool.query(
    "SELECT * FROM listas WHERE id = $1 AND usuarioId = $2",
    [tarefa.rows[0].listaid, req.userId]
  );

  if (lista.rows.length === 0)
    return res.status(403).json({ error: "Acesso negado." });

  // somar pontos se concluir
  if (status === "concluida" && tarefa.rows[0].status !== "concluida") {
    await pool.query(
      "UPDATE usuarios SET totalPontos = totalPontos + $1 WHERE id = $2",
      [tarefa.rows[0].pontuacao, req.userId]
    );
  }

  const atualizada = await pool.query(
    "UPDATE tarefas SET status = $1 WHERE id = $2 RETURNING *",
    [status, req.params.id]
  );

  res.json(atualizada.rows[0]);
});

/* =============================
   Deletar tarefa
============================= */
router.delete("/:id", async (req, res) => {
  const tarefa = await pool.query(
    "SELECT * FROM tarefas WHERE id = $1",
    [req.params.id]
  );

  if (tarefa.rows.length === 0)
    return res.status(404).json({ error: "Tarefa não encontrada." });

  const lista = await pool.query(
    "SELECT * FROM listas WHERE id = $1 AND usuarioId = $2",
    [tarefa.rows[0].listaid, req.userId]
  );

  if (lista.rows.length === 0)
    return res.status(403).json({ error: "Acesso negado." });

  await pool.query("DELETE FROM tarefas WHERE id = $1", [req.params.id]);

  res.status(204).send();
});

module.exports = router;
