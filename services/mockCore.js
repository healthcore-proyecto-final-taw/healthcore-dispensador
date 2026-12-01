const recetas = {
  '1001': {
    folio: '1001',
    codigo: 'A7F3K2',
    estado: 'vigente',
    paciente: { nombre: 'María López' },
    medicamentos: [
      { clave: 'MED-001', nombre: 'Paracetamol 500 mg', cantidad: 2 },
      { clave: 'MED-006', nombre: 'Clonazepam 2 mg', cantidad: 1 }
    ]
  },
  '1002': {
    folio: '1002',
    codigo: 'B9X4M1',
    estado: 'vigente',
    paciente: { nombre: 'Juan Pérez' },
    medicamentos: [
      { clave: 'MED-002', nombre: 'Ibuprofeno 400 mg', cantidad: 1 },
      { clave: 'MED-003', nombre: 'Amoxicilina 500 mg', cantidad: 1 }
    ]
  }
};

const resultados = {};

function error(status, mensaje) {
  const e = new Error(mensaje);
  e.status = status;
  return e;
}

function obtener(folio, codigo) {
  const receta = recetas[folio];
  if (!receta || receta.codigo !== codigo) throw error(404, 'Receta no encontrada. Revisa el folio y el código.');
  return receta;
}

async function consultar(folio, codigo) {
  const receta = obtener(folio, codigo);
  if (receta.estado === 'surtida') throw error(409, 'Esta receta ya fue surtida.');
  const { codigo: _, ...datos } = receta;
  return datos;
}

async function surtir(folio, codigo, clave) {
  if (resultados[clave]) return resultados[clave];
  const receta = obtener(folio, codigo);
  if (receta.estado === 'surtida') throw error(409, 'Esta receta ya fue surtida.');
  receta.estado = 'surtida';
  resultados[clave] = { folio, estado: 'surtida', surtida_en: new Date().toISOString() };
  return resultados[clave];
}

module.exports = { consultar, surtir };
