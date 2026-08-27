const { validationResult } = require('express-validator');
const Inscricao = require('../models/inscricaoModel');

/**
 * Confirma a inscricao do participante, respeitando vagas e unicidade.
 * @async
 * @param {import('express').Request} req - Requisicao com o id do evento e a sessao do participante.
 * @param {import('express').Response} res - Resposta usada para redirecionar.
 * @returns {Promise<void>}
 * @throws {Error} Caso a transacao no banco falhe.
 */
async function register(req, res, next) {
  try {
    const errors = validationResult(req).array();
    if (errors.length) {
      req.session.flash = { type: 'error', text: 'Evento invalido.' };
      return res.redirect('/eventos');
    }
    await Inscricao.register(req.body.evento_id, req.session.user.id);
    req.session.flash = { type: 'success', text: 'Inscricao confirmada com sucesso.' };
    return res.redirect('/minhas-inscricoes');
  } catch (error) {
    if (error instanceof Inscricao.RegistrationError) {
      req.session.flash = { type: 'error', text: error.message };
      return res.redirect(`/eventos/${req.body.evento_id}`);
    }
    return next(error);
  }
}

/**
 * Lista as inscricoes do participante autenticado.
 * @async
 * @param {import('express').Request} req - Requisicao com a sessao do participante.
 * @param {import('express').Response} res - Resposta que renderiza as inscricoes.
 * @returns {Promise<void>}
 * @throws {Error} Caso a consulta no banco falhe.
 */
async function mine(req, res, next) {
  try {
    const inscricoes = await Inscricao.findByUser(req.session.user.id);
    return res.render('inscricoes/minhas-inscricoes', { title: 'Minhas inscricoes', inscricoes });
  } catch (error) { return next(error); }
}

/**
 * Cancela uma inscricao pertencente ao participante autenticado.
 * @async
 * @param {import('express').Request} req - Requisicao com id da inscricao e sessao.
 * @param {import('express').Response} res - Resposta usada para redirecionar.
 * @returns {Promise<void>}
 * @throws {Error} Caso a atualizacao no banco falhe.
 */
async function cancel(req, res, next) {
  try {
    const cancelled = await Inscricao.cancel(req.params.id, req.session.user.id);
    req.session.flash = cancelled
      ? { type: 'success', text: 'Inscricao cancelada.' }
      : { type: 'error', text: 'Inscricao nao encontrada ou ja cancelada.' };
    return res.redirect('/minhas-inscricoes');
  } catch (error) { return next(error); }
}

module.exports = { register, mine, cancel };
