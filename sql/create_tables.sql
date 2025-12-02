/* =======================================================
   TABELA DE USUÁRIOS (Thiago)
   ======================================================= */
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nomeCompleto VARCHAR(200) NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    senha VARCHAR(200) NOT NULL,
    totalPontos INT DEFAULT 0
);

/* =======================================================
   TABELA DE LISTAS (Thiago)
   Cada usuário pode ter várias listas
   ======================================================= */
CREATE TABLE IF NOT EXISTS listas (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(200) NOT NULL,
    usuarioId INT NOT NULL,
    FOREIGN KEY (usuarioId) REFERENCES usuarios(id) ON DELETE CASCADE
);

/* =======================================================
   TABELA DE TAREFAS (Thiago)
   Cada tarefa pertence a UMA lista
   ======================================================= */
CREATE TABLE IF NOT EXISTS tarefas (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    descricao TEXT,
    pontuacao INT NOT NULL,
    status VARCHAR(20) DEFAULT 'pendente',
    listaId INT NOT NULL,
    FOREIGN KEY (listaId) REFERENCES listas(id) ON DELETE CASCADE
);

/* =======================================================
   AGENDA - TABELA TIPOS (Jean adaptado)
   Tipos de compromissos criados pelo usuário
   ======================================================= */
CREATE TABLE IF NOT EXISTS agenda_tipos (
    id SERIAL PRIMARY KEY,
    usuarioId INT NOT NULL,
    nome VARCHAR(200) NOT NULL,
    descricao TEXT,
    FOREIGN KEY (usuarioId) REFERENCES usuarios(id) ON DELETE CASCADE
);

/* =======================================================
   AGENDA - TABELA COMPROMISSOS (Jean adaptado)
   Cada compromisso pertence a um tipo e um usuário
   ======================================================= */
CREATE TABLE IF NOT EXISTS agenda_compromissos (
    id SERIAL PRIMARY KEY,
    usuarioId INT NOT NULL,
    tipoId INT NOT NULL,
    titulo VARCHAR(200) NOT NULL,
    descricao TEXT,
    data DATE NOT NULL,
    horaInicio TIME NOT NULL,
    horaFim TIME NOT NULL,
    FOREIGN KEY (usuarioId) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (tipoId) REFERENCES agenda_tipos(id) ON DELETE CASCADE
);
