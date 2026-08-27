const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const Usuario = require('../models/usuarioModel');

const SALT_ROUNDS = 12;

function validationMessages(req) {
  return validationResult(req).array().map((item) => item.msg);
}

function establishSession(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) return reject(error);
      req.session.user = { id: user.id, nome: user.nome, tipo: user.tipo };
      return req.session.save((saveError) => (saveError ? reject(saveError) : resolve()));
    });
  });
}

/**
 * Renderiza o formulario de cadastro.
 * @async
 * @param {import('express').Request} req - Requisicao HTTP.
 * @param {import('express').Response} res - Resposta HTTP.
 * @returns {Promise<void>}
 * @throws {Error} Caso a renderizacao falhe.
 */
async function showRegister(req, res) {
  res.render('auth/registro', { title: 'Criar conta', errors: [], form: {} });
}

/**
 * Cria um usuario, protege a senha com bcrypt e inicia uma sessao autenticada.
 * @async
 * @param {import('express').Request} req - Requisicao contendo nome, e-mail, senha e tipo.
 * @param {import('express').Response} res - Resposta usada para renderizar ou redirecionar.
 * @returns {Promise<void>}
 * @throws {Error} Caso a consulta ou a criacao da sessao falhe.
 */
async function register(req, res, next) {
  try {
    const errors = validationMessages(req);
    const form = { nome: req.body.nome, email: req.body.email, tipo: req.body.tipo };
    if (errors.length) return res.status(422).render('auth/registro', { title: 'Criar conta', errors, form });

    const existing = await Usuario.findByEmail(req.body.email);
    if (existing) {
      return res.status(409).render('auth/registro', {
        title: 'Criar conta', errors: ['Este e-mail ja esta cadastrado.'], form
      });
    }
    const senhaHash = await bcrypt.hash(req.body.senha, SALT_ROUNDS);
    const user = await Usuario.create({ ...form, senhaHash });
    await establishSession(req, user);
    req.session.flash = { type: 'success', text: 'Conta criada com sucesso. Boas-vindas!' };
    return res.redirect(user.tipo === 'organizador' ? '/painel' : '/eventos');
  } catch (error) {
    return next(error);
  }
}

/**
 * Renderiza o formulario de login.
 * @async
 * @param {import('express').Request} req - Requisicao HTTP.
 * @param {import('express').Response} res - Resposta HTTP.
 * @returns {Promise<void>}
 * @throws {Error} Caso a renderizacao falhe.
 */
async function showLogin(req, res) {
  res.render('auth/login', { title: 'Entrar', errors: [], form: {} });
}

/**
 * Autentica credenciais validas e renova a sessao para evitar fixation.
 * @async
 * @param {import('express').Request} req - Requisicao com e-mail e senha.
 * @param {import('express').Response} res - Resposta usada para renderizar ou redirecionar.
 * @returns {Promise<void>}
 * @throws {Error} Caso o banco ou a sessao falhe.
 */
async function login(req, res, next) {
  try {
    const errors = validationMessages(req);
    const form = { email: req.body.email };
    if (errors.length) return res.status(422).render('auth/login', { title: 'Entrar', errors, form });
    const user = await Usuario.findByEmail(req.body.email);
    const valid = user && await bcrypt.compare(req.body.senha, user.senha_hash);
    if (!valid) {
      return res.status(401).render('auth/login', {
        title: 'Entrar', errors: ['E-mail ou senha invalidos.'], form
      });
    }
    await establishSession(req, user);
    req.session.flash = { type: 'success', text: 'Login realizado com sucesso.' };
    return res.redirect(user.tipo === 'organizador' ? '/painel' : '/eventos');
  } catch (error) {
    return next(error);
  }
}

/**
 * Encerra a sessao autenticada e remove o cookie associado.
 * @async
 * @param {import('express').Request} req - Requisicao com a sessao atual.
 * @param {import('express').Response} res - Resposta usada para redirecionar.
 * @returns {Promise<void>}
 * @throws {Error} Caso a destruicao da sessao falhe.
 */
async function logout(req, res, next) {
  try {
    await new Promise((resolve, reject) => req.session.destroy((error) => (error ? reject(error) : resolve())));
    res.clearCookie('connect.sid');
    return res.redirect('/eventos');
  } catch (error) {
    return next(error);
  }
}

module.exports = { showRegister, register, showLogin, login, logout };
