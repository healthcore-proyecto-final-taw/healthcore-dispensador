const inventario = require('../db/inventario');
const tecnico = require('../middlewares/tecnico');
const conexion = require('./conexionController');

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

function anaqueles() {
  const filas = ['A', 'B', 'C'];
  return inventario.listar().map((m, i) => ({
    ...m,
    posicion: `${filas[Math.floor(i / 3)]}${(i % 3) + 1}`
  }));
}

function pantalla(res, extras = {}) {
  res.render('inventario', {
    titulo: 'Modo técnico',
    anaqueles: anaqueles(),
    key: conexion.resumen(),
    aviso: null,
    resultado: null,
    ...extras
  });
}

function mostrar(req, res) {
  pantalla(res);
}

function mostrarConexion(req, res) {
  pantalla(res.status(req.conexion.ok ? 200 : 400), { resultado: req.conexion });
}

function reabastecer(req, res) {
  const cantidad = Number(req.body.cantidad);
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 100) {
    return pantalla(res.status(400), { aviso: 'La cantidad debe ser un número entero entre 1 y 100.' });
  }
  if (!inventario.reabastecer(req.body.clave, cantidad)) {
    return pantalla(res.status(404), { aviso: 'Ese medicamento no está en los anaqueles.' });
  }
  res.redirect('/tecnico');
}

module.exports = { acceso, entrar, salir, mostrar, mostrarConexion, reabastecer };
