const path = require('path');
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/authRoutes');
const eventoRoutes = require('./routes/eventoRoutes');
const inscricaoRoutes = require('./routes/inscricaoRoutes');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 24) {
  throw new Error('SESSION_SECRET deve ser definido e ter ao menos 24 caracteres.');
}

const app = express();
const production = process.env.NODE_ENV === 'production';
if (production) app.set('trust proxy', 1);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(helmet());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.urlencoded({ extended: false, limit: '20kb' }));
app.use(cookieParser());
app.use(session({
  name: 'eventhub.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, secure: production, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 8 }
}));

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  res.locals.formatDate = (date) => new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Sao_Paulo'
  }).format(new Date(date));
  res.locals.toInputDate = (date) => {
    const value = new Date(date);
    const offset = value.getTimezoneOffset() * 60000;
    return new Date(value - offset).toISOString().slice(0, 16);
  };
  next();
});

app.get('/', (req, res) => res.redirect('/eventos'));
app.use(authRoutes);
app.use(eventoRoutes);
app.use(inscricaoRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
