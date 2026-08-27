const db = require('../config/database');

const columns = 'id, nome, email, senha_hash, tipo, criado_em';

async function findByEmail(email) {
  const [rows] = await db.execute(`SELECT ${columns} FROM usuarios WHERE email = ?`, [email]);
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await db.execute(`SELECT ${columns} FROM usuarios WHERE id = ?`, [id]);
  return rows[0] || null;
}

async function create({ nome, email, senhaHash, tipo }) {
  const [result] = await db.execute(
    `INSERT INTO usuarios (nome, email, senha_hash, tipo)
     VALUES (?, ?, ?, ?)`,
    [nome, email, senhaHash, tipo]
  );
  return { id: result.insertId, nome, email, tipo };
}

module.exports = { findByEmail, findById, create };
