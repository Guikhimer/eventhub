const db = require('../config/database');

class RegistrationError extends Error {}

async function register(eventoId, usuarioId) {
  const client = await db.getConnection();
  try {
    await client.beginTransaction();
    // O bloqueio impede que duas transacoes confirmem a ultima vaga ao mesmo tempo.
    const [eventRows] = await client.execute(
      'SELECT id, vagas_totais FROM eventos WHERE id = ? FOR UPDATE',
      [eventoId]
    );
    if (!eventRows.length) throw new RegistrationError('Evento nao encontrado.');

    const [existingRows] = await client.execute(
      'SELECT id, status FROM inscricoes WHERE evento_id = ? AND usuario_id = ? FOR UPDATE',
      [eventoId, usuarioId]
    );
    if (existingRows.length && existingRows[0].status === 'confirmada') {
      throw new RegistrationError('Voce ja possui uma inscricao confirmada neste evento.');
    }

    const [occupiedRows] = await client.execute(
      "SELECT COUNT(*) AS total FROM inscricoes WHERE evento_id = ? AND status = 'confirmada'",
      [eventoId]
    );
    if (occupiedRows[0].total >= eventRows[0].vagas_totais) {
      throw new RegistrationError('As vagas deste evento se esgotaram.');
    }

    if (existingRows.length) {
      await client.execute(
        "UPDATE inscricoes SET status = 'confirmada', data_inscricao = CURRENT_TIMESTAMP WHERE id = ?",
        [existingRows[0].id]
      );
    } else {
      await client.execute(
        "INSERT INTO inscricoes (evento_id, usuario_id, status) VALUES (?, ?, 'confirmada')",
        [eventoId, usuarioId]
      );
    }
    await client.commit();
  } catch (error) {
    await client.rollback();
    throw error;
  } finally {
    client.release();
  }
}

async function findByUser(usuarioId) {
  const [rows] = await db.execute(
    `SELECT i.id, i.data_inscricao, i.status, e.id AS evento_id, e.titulo, e.data_evento, e.local,
      u.nome AS organizador_nome
     FROM inscricoes i
     JOIN eventos e ON e.id = i.evento_id
     JOIN usuarios u ON u.id = e.organizador_id
     WHERE i.usuario_id = ?
     ORDER BY e.data_evento ASC`,
    [usuarioId]
  );
  return rows;
}

async function cancel(id, usuarioId) {
  const [result] = await db.execute(
    "UPDATE inscricoes SET status = 'cancelada' WHERE id = ? AND usuario_id = ? AND status = 'confirmada'",
    [id, usuarioId]
  );
  return result.affectedRows > 0;
}

module.exports = { RegistrationError, register, findByUser, cancel };
