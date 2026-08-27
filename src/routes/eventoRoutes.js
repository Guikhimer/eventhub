const express = require('express');
const evento = require('../controllers/eventoController');
const { requireAuth, requireRole } = require('../middlewares/authMiddleware');
const { eventValidation } = require('../middlewares/validators');

const router = express.Router();

router.get('/painel', requireAuth, requireRole('organizador'), evento.dashboard);
router.get('/eventos', evento.list);
router.get('/eventos/novo', requireAuth, requireRole('organizador'), evento.showCreate);
router.post('/eventos', requireAuth, requireRole('organizador'), eventValidation, evento.create);
router.get('/eventos/:id', evento.details);
router.get('/eventos/:id/editar', requireAuth, requireRole('organizador'), evento.showEdit);
router.post('/eventos/:id/editar', requireAuth, requireRole('organizador'), eventValidation, evento.update);
router.post('/eventos/:id/excluir', requireAuth, requireRole('organizador'), evento.remove);

module.exports = router;
