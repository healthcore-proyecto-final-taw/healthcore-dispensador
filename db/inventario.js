const path = require('path');
const Database = require('better-sqlite3');

const db = new Database(path.join(__dirname, 'inventario.sqlite'));

db.exec(`
  CREATE TABLE IF NOT EXISTS inventario (
    clave TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    existencia INTEGER NOT NULL CHECK (existencia >= 0)
  )
`);

const iniciales = [
  ['MED-001', 'Paracetamol 500 mg', 40],
  ['MED-002', 'Amoxicilina 500 mg', 25],
  ['MED-003', 'Ibuprofeno 400 mg', 30],
  ['MED-004', 'Clonazepam 2 mg', 10],
  ['MED-005', 'Tramadol 50 mg', 8],
  ['MED-006', 'Loratadina 10 mg', 0]
];

const total = db.prepare('SELECT COUNT(*) AS n FROM inventario').get().n;
if (total === 0) {
  const insertar = db.prepare('INSERT INTO inventario (clave, nombre, existencia) VALUES (?, ?, ?)');
  db.transaction(filas => filas.forEach(f => insertar.run(...f)))(iniciales);
}

function listar() {
  return db.prepare('SELECT clave, nombre, existencia FROM inventario ORDER BY clave').all();
}

function buscar(clave) {
  return db.prepare('SELECT clave, nombre, existencia FROM inventario WHERE clave = ?').get(clave);
}

function descontar(items) {
  const restar = db.prepare('UPDATE inventario SET existencia = existencia - ? WHERE clave = ? AND existencia >= ?');
  db.transaction(lista => {
    for (const { clave, cantidad } of lista) {
      if (restar.run(cantidad, clave, cantidad).changes === 0) {
        throw new Error(`Sin existencia suficiente de ${clave}`);
      }
    }
  })(items);
}

module.exports = { listar, buscar, descontar };
