const pool = require("../../db");

/* -------------------------------------------------------
   Criar compromisso
--------------------------------------------------------*/
exports.criarCompromisso = async (req, res) => {
  const usuarioId = req.userId;
  const { tipoId, titulo, descricao, data, horaInicio, horaFim } = req.body;

  if (!tipoId || !titulo || !data || !horaInicio || !horaFim)
    return res
      .status(400)
      .json({ error: "Campos obrigatórios faltando." });

  try {
    // Verifica se tipo pertence ao usuário
    const tipo = await pool.query(
      "SELECT * FROM agenda_tipos WHERE id = $1 AND usuarioId = $2",
      [tipoId, usuarioId]
    );

    if (tipo.rows.length === 0)
      return res.status(400).json({ error: "Tipo inválido." });

    // Verifica conflito
    const conflito = await pool.query(
      `SELECT *
       FROM agenda_compromissos
       WHERE usuarioId = $1
         AND data = $2
         AND NOT ($3 >= horaFim OR $4 <= horaInicio)`,
      [usuarioId, data, horaInicio, horaFim]
    );

    if (conflito.rows.length > 0)
      return res.status(400).json({ error: "Conflito de horário." });

    const novo = await pool.query(
      `INSERT INTO agenda_compromissos
       (usuarioId, tipoId, titulo, descricao, data, horaInicio, horaFim)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        usuarioId,
        tipoId,
        titulo,
        descricao || "",
        data,
        horaInicio,
        horaFim,
      ]
    );

    res.status(201).json(novo.rows[0]);
  } catch (e) {
    res.status(500).json(e);
  }
};

/* -------------------------------------------------------
   Listar compromissos do usuário
--------------------------------------------------------*/
exports.listarCompromissos = async (req, res) => {
  try {
    const lista = await pool.query(
      `SELECT *
       FROM agenda_compromissos
       WHERE usuarioId = $1
       ORDER BY data ASC, horaInicio ASC`,
      [req.userId]
    );

    res.json(lista.rows);
  } catch (e) {
    res.status(500).json(e);
  }
};

/* -------------------------------------------------------
   Agenda da semana
--------------------------------------------------------*/
exports.listarSemana = async (req, res) => {
  const hoje = new Date();
  const inicio = new Date(hoje);
  inicio.setDate(hoje.getDate() - hoje.getDay());
  const fim = new Date(inicio);
  fim.setDate(inicio.getDate() + 7);

  try {
    const lista = await pool.query(
      `SELECT *
       FROM agenda_compromissos
       WHERE usuarioId = $1
         AND data BETWEEN $2 AND $3
       ORDER BY data ASC, horaInicio ASC`,
      [req.userId, inicio, fim]
    );

    res.json(lista.rows);
  } catch (e) {
    res.status(500).json(e);
  }
};

/* -------------------------------------------------------
   Atualizar compromisso
--------------------------------------------------------*/
exports.atualizarCompromisso = async (req, res) => {
  const usuarioId = req.userId;
  const { id } = req.params;

  const { tipoId, titulo, descricao, data, horaInicio, horaFim } = req.body;

  if (!tipoId || !titulo || !data || !horaInicio || !horaFim)
    return res
      .status(400)
      .json({ error: "Campos obrigatórios faltando." });

  try {
    // Verifica se existe
    const existe = await pool.query(
      "SELECT * FROM agenda_compromissos WHERE id = $1 AND usuarioId = $2",
      [id, usuarioId]
    );

    if (existe.rows.length === 0)
      return res.status(404).json({ error: "Compromisso não encontrado." });

    const atualizado = await pool.query(
      `UPDATE agenda_compromissos
       SET tipoId = $1, titulo = $2, descricao = $3,
           data = $4, horaInicio = $5, horaFim = $6
       WHERE id = $7
       RETURNING *`,
      [tipoId, titulo, descricao || "", data, horaInicio, horaFim, id]
    );

    res.json(atualizado.rows[0]);
  } catch (e) {
    res.status(500).json(e);
  }
};

/* -------------------------------------------------------
   Deletar compromisso
--------------------------------------------------------*/
exports.deletarCompromisso = async (req, res) => {
  const usuarioId = req.userId;
  const { id } = req.params;

  try {
    const existe = await pool.query(
      "SELECT * FROM agenda_compromissos WHERE id = $1 AND usuarioId = $2",
      [id, usuarioId]
    );

    if (existe.rows.length === 0)
      return res.status(404).json({ error: "Compromisso não encontrado." });

    await pool.query("DELETE FROM agenda_compromissos WHERE id = $1", [id]);

    res.json({ message: "Compromisso removido com sucesso." });
  } catch (e) {
    res.status(500).json(e);
  }
};
