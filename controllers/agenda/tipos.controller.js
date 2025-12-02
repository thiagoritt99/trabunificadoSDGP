const pool = require("../../db");

/* -------------------------------------------------------
   Criar tipo de compromisso
--------------------------------------------------------*/
exports.criarTipo = async (req, res) => {
  const usuarioId = req.userId;
  const { nome, descricao } = req.body;

  if (!nome)
    return res.status(400).json({ error: "O nome é obrigatório." });

  try {
    const novo = await pool.query(
      `INSERT INTO agenda_tipos (usuarioId, nome, descricao)
       VALUES ($1, $2, $3) RETURNING *`,
      [usuarioId, nome, descricao || ""]
    );

    res.status(201).json(novo.rows[0]);
  } catch (e) {
    res.status(500).json(e);
  }
};

/* -------------------------------------------------------
   Listar tipos do usuário
--------------------------------------------------------*/
exports.listarTipos = async (req, res) => {
  try {
    const lista = await pool.query(
      "SELECT * FROM agenda_tipos WHERE usuarioId = $1",
      [req.userId]
    );

    res.json(lista.rows);
  } catch (e) {
    res.status(500).json(e);
  }
};

/* -------------------------------------------------------
   Deletar tipo
--------------------------------------------------------*/
exports.deletarTipo = async (req, res) => {
  const usuarioId = req.userId;
  const { id } = req.params;

  try {
    const existe = await pool.query(
      "SELECT * FROM agenda_tipos WHERE id = $1 AND usuarioId = $2",
      [id, usuarioId]
    );

    if (existe.rows.length === 0)
      return res.status(404).json({ error: "Tipo não encontrado." });

    await pool.query("DELETE FROM agenda_tipos WHERE id = $1", [id]);

    res.json({ message: "Tipo removido com sucesso." });
  } catch (e) {
    res.status(500).json(e);
  }
};
