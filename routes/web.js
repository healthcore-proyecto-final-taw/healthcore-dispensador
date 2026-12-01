const express = require('express');
const recetaController = require('../controllers/recetaController');
const inventarioController = require('../controllers/inventarioController');
const { requiereTecnico } = require('../middlewares/tecnico');

const router = express.Router();

router.get('/', recetaController.inicio);
router.post('/receta', recetaController.consultar);
router.post('/surtir', recetaController.surtir);
router.get('/tecnico/acceso', inventarioController.acceso);
router.post('/tecnico/acceso', inventarioController.entrar);
router.post('/tecnico/salir', inventarioController.salir);
router.get('/tecnico', requiereTecnico, inventarioController.mostrar);
router.post('/tecnico/reabastecer', requiereTecnico, inventarioController.reabastecer);

module.exports = router;
