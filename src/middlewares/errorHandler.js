function notFound(req, res) {
  res.status(404).render('erro', { title: 'Pagina nao encontrada', message: 'A pagina solicitada nao existe.' });
}

function errorHandler(error, req, res, next) { // eslint-disable-line no-unused-vars
  console.error(error);
  const status = error.statusCode || 500;
  const message = process.env.NODE_ENV === 'production'
    ? 'Ocorreu um erro inesperado. Tente novamente mais tarde.'
    : (error.message || 'Ocorreu um erro inesperado.');
  res.status(status).render('erro', { title: 'Erro', message });
}

module.exports = { notFound, errorHandler };
