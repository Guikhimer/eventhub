require('dotenv').config();

const app = require('./src/app');

const port = Number(process.env.PORT);
if (!Number.isInteger(port) || port <= 0) {
  throw new Error('PORT deve ser definido como um numero inteiro positivo.');
}

app.listen(port, () => {
  console.log(`EventHub em execucao na porta ${port}`);
});
