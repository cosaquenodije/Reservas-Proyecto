const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { isAdmin } = require('../middlewares/auth');

// Todas las rutas requieren ser admin (almacenista)
router.get('/', isAdmin, productController.listProducts);
router.get('/create', isAdmin, productController.createForm);
router.post('/create', isAdmin, productController.createProduct);
router.get('/:id/edit', isAdmin, productController.editForm);
router.post('/:id/edit', isAdmin, productController.updateProduct);
router.post('/:id/delete', isAdmin, productController.deleteProduct);
router.post('/:id/add-quantity', isAdmin, productController.addQuantity);

module.exports = router;
