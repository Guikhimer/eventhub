const db = require('../config/database');

const eventFields = `e.id, e.titulo, e.descricao, e.data_evento, e.local, e.vagas_totais,
  e.organizador_id, e.criado_em, u.nome AS organizador_nome`;

async function findPublic() {
  const [rows] = await db.execute(
    `SELECT ${eventFields},
      COALESCE(SUM(i.status = 'confirmada'), 0) AS inscricoes_confirmadas
     FROM eventos e
     JOIN usuarios u ON u.id = e.organizador_id
     LEFT JOIN inscricoes i ON i.evento_id = e.id
     GROUP BY e.id, e.titulo, e.descricao, e.data_evento, e.local, e.vagas_totais, e.organizador_id, e.criado_em, u.nome
     ORDER BY e.data_evento ASC`
  );
  return rows;
}

async function findById(id) {
  const [rows] = await db.execute(
    `SELECT ${eventFields},
      COALESCE(SUM(i.status = 'confirmada'), 0) AS inscricoes_confirmadas
     FROM eventos e
     JOIN usuarios u ON u.id = e.organizador_id
     LEFT JOIN inscricoes i ON i.evento_id = e.id
     WHERE e.id = ?
     GROUP BY e.id, e.titulo, e.descricao, e.data_evento, e.local, e.vagas_totais, e.organizador_id, e.criado_em, u.nome`,
    [id]
  );
  return rows[0] || null;
}

async function findByOrganizer(organizadorId) {
  const [rows] = await db.execute(
    `SELECT ${eventFields},
      COALESCE(SUM(i.status = 'confirmada'), 0) AS inscricoes_confirmadas
     FROM eventos e
     JOIN usuarios u ON u.id = e.organizador_id
     LEFT JOIN inscricoes i ON i.evento_id = e.id
     WHERE e.organizador_id = ?
     GROUP BY e.id, e.titulo, e.descricao, e.data_evento, e.local, e.vagas_totais, e.organizador_id, e.criado_em, u.nome
     ORDER BY e.data_evento ASC`,
    [organizadorId]
  );
  return rows;
}

async function create({ titulo, descricao, dataEvento, local, vagasTotais, organizadorId }) {
  const [result] = await db.execute(
    `INSERT INTO eventos (titulo, descricao, data_evento, local, vagas_totais, organizador_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [titulo, descricao, dataEvento, local, vagasTotais, organizadorId]
  );
  return { id: result.insertId };
}

async function update(id, organizadorId, { titulo, descricao, dataEvento, local, vagasTotais }) {
  const [result] = await db.execute(
    `UPDATE eventos SET titulo = ?, descricao = ?, data_evento = ?, local = ?, vagas_totais = ?
     WHERE id = ? AND organizador_id = ?`,
    [titulo, descricao, dataEvento, local, vagasTotais, id, organizadorId]
  );
  return result.affectedRows > 0;
}

async function remove(id, organizadorId) {
  const [result] = await db.execute(
    'DELETE FROM eventos WHERE id = ? AND organizador_id = ?',
    [id, organizadorId]
  );
  return result.affectedRows > 0;
}

module.exports = { findPublic, findById, findByOrganizer, create, update, remove };
