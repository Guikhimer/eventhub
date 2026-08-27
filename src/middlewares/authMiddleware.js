function requireAuth(req, res, next) {
  if (!req.session.user) {
    req.session.flash = { type: 'error', text: 'Faca login para acessar esta pagina.' };
    return res.redirect('/login');
  }
  return next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.session.user || req.session.user.tipo !== role) {
      req.session.flash = { type: 'error', text: 'Voce nao tem permissao para esta acao.' };
      return res.redirect('/eventos');
    }
    return next();
  };
}

module.exports = { requireAuth, requireRole };
