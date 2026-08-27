const { validationResult } = require('express-validator');
const Evento = require('../models/eventoModel');

const formData = (body = {}) => ({
  titulo: body.titulo || '', descricao: body.descricao || '', data_evento: body.data_evento || '',
  local: body.local || '', vagas_totais: body.vagas_totais || ''
});
const validationMessages = (req) => validationResult(req).array().map((item) => item.msg);

/**
 * Lista publicamente os eventos cadastrados e a ocupacao de cada um.
 * @async
 * @param {import('express').Request} req - Requisicao HTTP.
 * @param {import('express').Response} res - Resposta que renderiza a lista.
 * @returns {Promise<void>}
 * @throws {Error} Caso a consulta dos eventos falhe.
 */
async function list(req, res, next) {
  try {
    const eventos = await Evento.findPublic();
    return res.render('eventos/lista', { title: 'Eventos', eventos, dashboard: false });
  } catch (error) { return next(error); }
}

/**
 * Exibe os detalhes de um evento especifico.
 * @async
 * @param {import('express').Request} req - Requisicao com o id do evento.
 * @param {import('express').Response} res - Resposta que renderiza os detalhes.
 * @returns {Promise<void>}
 * @throws {Error} Caso a consulta do evento falhe.
 */
async function details(req, res, next) {
  try {
    const evento = await Evento.findById(req.params.id);
    if (!evento) return res.status(404).render('erro', { title: 'Evento nao encontrado', message: 'Este evento nao existe ou foi removido.' });
    return res.render('eventos/detalhes', { title: evento.titulo, evento });
  } catch (error) { return next(error); }
}

/**
 * Mostra apenas os eventos pertencentes ao organizador autenticado.
 * @async
 * @param {import('express').Request} req - Requisicao com o organizador na sessao.
 * @param {import('express').Response} res - Resposta que renderiza o painel.
 * @returns {Promise<void>}
 * @throws {Error} Caso a consulta falhe.
 */
async function dashboard(req, res, next) {
  try {
    const eventos = await Evento.findByOrganizer(req.session.user.id);
    return res.render('eventos/lista', { title: 'Meu painel', eventos, dashboard: true });
  } catch (error) { return next(error); }
}

/**
 * Renderiza o formulario para criacao de um evento.
 * @async
 * @param {import('express').Request} req - Requisicao HTTP.
 * @param {import('express').Response} res - Resposta que renderiza o formulario.
 * @returns {Promise<void>}
 * @throws {Error} Caso a renderizacao falhe.
 */
async function showCreate(req, res) {
  res.render('eventos/form', { title: 'Novo evento', errors: [], evento: formData(), action: '/eventos', editing: false });
}

/**
 * Cria um evento vinculado ao organizador autenticado.
 * @async
 * @param {import('express').Request} req - Requisicao contendo os dados do evento.
 * @param {import('express').Response} res - Resposta usada para redirecionar ou renderizar.
 * @returns {Promise<void>}
 * @throws {Error} Caso a insercao no banco falhe.
 */
async function create(req, res, next) {
  try {
    const errors = validationMessages(req);
    const evento = formData(req.body);
    if (errors.length) return res.status(422).render('eventos/form', { title: 'Novo evento', errors, evento, action: '/eventos', editing: false });
    const result = await Evento.create({
      titulo: req.body.titulo, descricao: req.body.descricao, dataEvento: req.body.data_evento,
      local: req.body.local, vagasTotais: req.body.vagas_totais, organizadorId: req.session.user.id
    });
    req.session.flash = { type: 'success', text: 'Evento criado com sucesso.' };
    return res.redirect(`/eventos/${result.id}`);
  } catch (error) { return next(error); }
}

/**
 * Renderiza a edicao de um evento se ele pertencer ao organizador autenticado.
 * @async
 * @param {import('express').Request} req - Requisicao com id do evento e sessao.
 * @param {import('express').Response} res - Resposta usada para renderizar ou negar acesso.
 * @returns {Promise<void>}
 * @throws {Error} Caso a busca no banco falhe.
 */
async function showEdit(req, res, next) {
  try {
    const evento = await Evento.findById(req.params.id);
    if (!evento || Number(evento.organizador_id) !== Number(req.session.user.id)) {
      return res.status(403).render('erro', { title: 'Acesso negado', message: 'Voce nao pode editar este evento.' });
    }
    return res.render('eventos/form', { title: 'Editar evento', errors: [], evento, action: `/eventos/${evento.id}/editar`, editing: true });
  } catch (error) { return next(error); }
}

/**
 * Atualiza um evento somente quando o organizador autenticado e seu proprietario.
 * @async
 * @param {import('express').Request} req - Requisicao com dados atualizados, id e sessao.
 * @param {import('express').Response} res - Resposta usada para renderizar ou redirecionar.
 * @returns {Promise<void>}
 * @throws {Error} Caso a atualizacao no banco falhe.
 */
async function update(req, res, next) {
  try {
    const errors = validationMessages(req);
    const evento = { ...formData(req.body), id: req.params.id };
    if (errors.length) return res.status(422).render('eventos/form', { title: 'Editar evento', errors, evento, action: `/eventos/${req.params.id}/editar`, editing: true });
    const updated = await Evento.update(req.params.id, req.session.user.id, {
      titulo: req.body.titulo, descricao: req.body.descricao, dataEvento: req.body.data_evento,
      local: req.body.local, vagasTotais: req.body.vagas_totais
    });
    if (!updated) return res.status(403).render('erro', { title: 'Acesso negado', message: 'Voce nao pode alterar este evento.' });
    req.session.flash = { type: 'success', text: 'Evento atualizado com sucesso.' };
    return res.redirect(`/eventos/${req.params.id}`);
  } catch (error) { return next(error); }
}

/**
 * Exclui um evento somente quando o organizador autenticado e seu proprietario.
 * @async
 * @param {import('express').Request} req - Requisicao com id do evento e sessao.
 * @param {import('express').Response} res - Resposta usada para redirecionar.
 * @returns {Promise<void>}
 * @throws {Error} Caso a exclusao no banco falhe.
 */
async function remove(req, res, next) {
  try {
    const deleted = await Evento.remove(req.params.id, req.session.user.id);
    if (!deleted) return res.status(403).render('erro', { title: 'Acesso negado', message: 'Voce nao pode excluir este evento.' });
    req.session.flash = { type: 'success', text: 'Evento excluido com sucesso.' };
    return res.redirect('/painel');
  } catch (error) { return next(error); }
}

module.exports = { list, details, dashboard, showCreate, create, showEdit, update, remove };
