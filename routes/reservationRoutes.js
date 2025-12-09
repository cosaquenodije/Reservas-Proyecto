// routes/reservationRoutes.js
const express = require('express');
const router = express.Router();
const controller = require('../controllers/reservationController');

// --- DEBUG: CONFIRMACIÓN DE CARGA ---
console.log(" CHECK: reservationRoutes NUEVO cargado correctamente.");

// Si el controlador está vacío, detenemos todo aquí para que veas el error claro
if (!controller || !controller.list) {
    console.error(" ERROR CRÍTICO: El reservationController no cargó bien. Revisa el archivo controllers/reservationController.js");
    process.exit(1); // Detiene el servidor para que veas el error
}

// Rutas
router.get('/', controller.list);
router.get('/create', controller.createForm);
router.post('/', controller.create);

router.get('/:id/edit', controller.editForm);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

router.get('/api/user/:userId', controller.apiSearch);

module.exports = router;