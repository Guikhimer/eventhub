const express = require('express');
const inscricao = require('../controllers/inscricaoController');
const { requireAuth, requireRole } = require('../middlewares/authMiddleware');
const { registrationValidation } = require('../middlewares/validators');

const router = express.Router();

router.post('/inscricoes', requireAuth, requireRole('participante'), registrationValidation, inscricao.register);
router.get('/minhas-inscricoes', requireAuth, requireRole('participante'), inscricao.mine);
router.post('/inscricoes/:id/cancelar', requireAuth, requireRole('participante'), inscricao.cancel);

module.exports = router;
