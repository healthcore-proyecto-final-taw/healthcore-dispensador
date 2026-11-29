const inventario = require('../db/inventario');

function mostrar(req, res) {
  const filas = ['A', 'B', 'C'];
  const anaqueles = inventario.listar().map((m, i) => ({
    ...m,
    posicion: `${filas[Math.floor(i / 3)]}${(i % 3) + 1}`
  }));
  res.render('inventario', { titulo: 'Modo técnico', paso: 0, anaqueles });
}

module.exports = { mostrar };
