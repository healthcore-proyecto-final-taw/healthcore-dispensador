const express = require('express');
const inventarioController = require('../controllers/inventarioController');

const router = express.Router();

router.get('/', (req, res) => res.redirect('/inventario'));
router.get('/inventario', inventarioController.mostrar);

module.exports = router;
