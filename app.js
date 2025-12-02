const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const pool = require("./db");

const usuariosRoutes = require("./routes/usuarios.routes");
const listasRoutes = require("./routes/listas.routes");
const tarefasRoutes = require("./routes/tarefas.routes");

// Rotas Agenda (Jean)
const agendaTiposRoutes = require("./routes/agenda/tipos.routes");
const agendaCompromissosRoutes = require("./routes/agenda/compromissos.routes");
const agendaAuthRoutes = require("./routes/agenda/auth.routes");

const app = express();
app.use(cors());
app.use(express.json());

/* -------------------------------------------------------
    🔐 JWT MIDDLEWARE UNIFICADO
--------------------------------------------------------*/
const SECRET = "seu-segredo-super-seguro";

function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader)
    return res.status(401).json({ error: "Token não informado." });

  const [scheme, token] = authHeader.split(" ");
  if (scheme !== "Bearer")
    return res.status(401).json({ error: "Token mal formatado." });

  jwt.verify(token, SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: "Token inválido." });
    req.userId = decoded.id;
    next();
  });
}

/* -------------------------------------------------------
    🔐 LOGIN UNIFICADO
--------------------------------------------------------*/
app.post("/login", async (req, res) => {
  const { email, senha } = req.body;

  const user = await pool.query(
    "SELECT * FROM usuarios WHERE email = $1 AND senha = $2",
    [email, senha]
  );

  if (user.rows.length === 0)
    return res.status(401).json({ error: "Credenciais inválidas." });

  const token = jwt.sign({ id: user.rows[0].id }, SECRET, {
    expiresIn: "1h",
  });

  res.json({
    message: "Login realizado com sucesso",
    token,
    usuarioId: user.rows[0].id,
    nome: user.rows[0].nomecompleto,
  });
});

/* -------------------------------------------------------
    👤 ROTAS THIAGO
--------------------------------------------------------*/
app.use("/usuarios", usuariosRoutes);
app.use("/listas", authMiddleware, listasRoutes);
app.use("/tarefas", authMiddleware, tarefasRoutes);

/* -------------------------------------------------------
    📅 ROTAS AGENDA (Jean adaptadas)
--------------------------------------------------------*/

// login da agenda usa MESMO JWT
app.use("/agenda/auth", agendaAuthRoutes);

// tipos de compromissos (JWT obrigatório)
app.use("/agenda/tipos", authMiddleware, agendaTiposRoutes);

// compromissos (JWT obrigatório)
app.use("/agenda/compromissos", authMiddleware, agendaCompromissosRoutes);

module.exports = app;
