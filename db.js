const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "missoes",
  password: "apitrab1",
  port: 5432,
});

// Teste simples de conexão (opcional, útil para debug)
pool.connect()
  .then(() => console.log("📌 Conectado ao PostgreSQL com sucesso!"))
  .catch(err => console.error("❌ Erro ao conectar ao PostgreSQL:", err));

module.exports = pool;
