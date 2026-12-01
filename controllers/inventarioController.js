const inventario = require('../db/inventario');
const tecnico = require('../middlewares/tecnico');

function acceso(req, res) {
  const aviso = tecnico.pinConfigurado() ? null : 'El modo técnico no está configurado en este dispensador.';
  res.render('tecnico-acceso', { titulo: 'Modo técnico', aviso });
}

function entrar(req, res) {
  if (!tecnico.pinCorrecto(req.body.pin || '')) {
    return res.status(401).render('tecnico-acceso', { titulo: 'Modo técnico', aviso: 'PIN incorrecto.' });
  }
  tecnico.abrirSesion(res);
  res.redirect('/tecnico');
}

function salir(req, res) {
  tecnico.cerrarSesion(res);
  res.redirect('/');
}

function mostrar(req, res) {
  const filas = ['A', 'B', 'C'];
  const anaqueles = inventario.listar().map((m, i) => ({
    ...m,
    posicion: `${filas[Math.floor(i / 3)]}${(i % 3) + 1}`
  }));
  res.render('inventario', { titulo: 'Modo técnico', paso: 0, anaqueles });
}

module.exports = { acceso, entrar, salir, mostrar };
