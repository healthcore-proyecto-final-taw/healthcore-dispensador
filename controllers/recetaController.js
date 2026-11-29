const crypto = require('crypto');
const recetas = require('../services/recetas');
const inventario = require('../db/inventario');

function iconoDe(status) {
  if (status === 409) return 'ya-surtida';
  if (status === 404) return 'no-encontrada';
  if (status === 502) return 'sin-conexion';
  return 'error';
}

function mostrarError(res, e) {
  res.status(e.status || 500).render('error', {
    titulo: 'Aviso',
    mensaje: e.message,
    icono: iconoDe(e.status)
  });
}

function conExistencia(medicamentos) {
  return medicamentos.map(m => {
    const local = inventario.buscar(m.clave);
    const existencia = local ? local.existencia : 0;
    return { ...m, existencia, disponible: existencia >= m.cantidad };
  });
}

function inicio(req, res) {
  res.render('identificar', { titulo: 'Inicio', paso: 1, folio: '', codigo: '', aviso: null });
}

async function consultar(req, res) {
  const folio = (req.body.folio || '').trim().toUpperCase();
  const codigo = (req.body.codigo || '').trim().toUpperCase();
  if (!folio || !codigo) {
    return res.status(400).render('identificar', { titulo: 'Inicio', paso: 1, folio, codigo, aviso: 'Escribe el folio y el código de tu receta.' });
  }
  try {
    const receta = await recetas.consultar(folio, codigo);
    const medicamentos = conExistencia(receta.medicamentos);
    res.render('receta', {
      titulo: 'Tu receta',
      paso: 2,
      receta,
      codigo,
      medicamentos,
      completa: medicamentos.every(m => m.disponible),
      clave: crypto.randomUUID()
    });
  } catch (e) {
    mostrarError(res, e);
  }
}

async function surtir(req, res) {
  const { folio, codigo, clave } = req.body;
  try {
    const receta = await recetas.consultar(folio, codigo);
    const medicamentos = conExistencia(receta.medicamentos);
    if (!medicamentos.every(m => m.disponible)) {
      const e = new Error('Este dispensador no tiene todos tus medicamentos. Acude a otro punto de entrega.');
      e.status = 422;
      throw e;
    }
    await recetas.surtir(folio, codigo, clave);
    inventario.descontar(medicamentos.map(m => ({ clave: m.clave, cantidad: m.cantidad })));
    res.render('entrega', { titulo: 'Entrega', paso: 3, medicamentos });
  } catch (e) {
    mostrarError(res, e);
  }
}

module.exports = { inicio, consultar, surtir };
