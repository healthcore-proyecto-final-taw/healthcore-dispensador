const inventario = require('../db/inventario');

function mostrar(req, res) {
  res.render('inventario', { titulo: 'Inventario local', medicamentos: inventario.listar() });
}

module.exports = { mostrar };
