const express = require('express');
const recetaController = require('../controllers/recetaController');
const inventarioController = require('../controllers/inventarioController');

const router = express.Router();

router.get('/', recetaController.inicio);
router.post('/receta', recetaController.consultar);
router.post('/surtir', recetaController.surtir);
router.get('/tecnico', inventarioController.mostrar);

module.exports = router;
