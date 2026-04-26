const express = require('express');
const cors    = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth',          require('./routes/auth.routes'));
app.use('/api/usuarios',      require('./routes/usuarios.routes'));
app.use('/api/talleres',      require('./routes/talleres.routes'));
app.use('/api/inscripciones', require('./routes/inscripciones.routes'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use(require('./middlewares/error.middleware'));

module.exports = app;
