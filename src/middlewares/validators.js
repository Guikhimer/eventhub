const { body } = require('express-validator');

const registerValidation = [
  body('nome').trim().isLength({ min: 3, max: 120 }).withMessage('Informe um nome entre 3 e 120 caracteres.'),
  body('email').trim().isEmail().normalizeEmail().withMessage('Informe um e-mail valido.'),
  body('senha').isLength({ min: 8, max: 72 }).withMessage('A senha deve ter entre 8 e 72 caracteres.'),
  body('tipo').isIn(['organizador', 'participante']).withMessage('Selecione um tipo de conta valido.')
];

const loginValidation = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Informe um e-mail valido.'),
  body('senha').isLength({ min: 1, max: 72 }).withMessage('Informe sua senha.')
];

const eventValidation = [
  body('titulo').trim().isLength({ min: 3, max: 180 }).withMessage('O titulo deve ter entre 3 e 180 caracteres.'),
  body('descricao').trim().isLength({ min: 10, max: 5000 }).withMessage('A descricao deve ter entre 10 e 5000 caracteres.'),
  body('data_evento').isISO8601().toDate().withMessage('Informe uma data e horario validos.'),
  body('local').trim().isLength({ min: 3, max: 180 }).withMessage('O local deve ter entre 3 e 180 caracteres.'),
  body('vagas_totais').toInt().isInt({ min: 1, max: 100000 }).withMessage('Informe de 1 a 100000 vagas.')
];

const registrationValidation = [body('evento_id').toInt().isInt({ min: 1 }).withMessage('Evento invalido.')];

module.exports = { registerValidation, loginValidation, eventValidation, registrationValidation };
