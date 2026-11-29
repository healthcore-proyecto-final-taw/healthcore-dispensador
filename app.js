require('dotenv').config();
const path = require('path');
const express = require('express');
const webRoutes = require('./routes/web');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use((req, res, next) => {
  res.locals.modo = process.env.CORE_URL ? 'Conectado al núcleo' : 'Modo simulado';
  res.locals.paso = 0;
  next();
});

app.get('/healthz', (req, res) => res.json({ status: 'ok', servicio: 'dispensador' }));
app.use('/', webRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Dispensador escuchando en http://localhost:${PORT}`));
