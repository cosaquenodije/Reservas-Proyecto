const express = require('express');
const router = express.Router();
const loanController = require('../controllers/loanController');
const { isLoggedIn, isAdmin } = require('../middlewares/auth');

// Rutas para usuarios normales
router.get('/available', isLoggedIn, loanController.listAvailableProducts);
router.post('/create', isLoggedIn, loanController.createLoan);
router.get('/my-loans', isLoggedIn, loanController.myActiveLoans);
router.get('/my-history', isLoggedIn, loanController.myLoanHistory);

// Rutas para almacenistas
router.get('/admin/active', isAdmin, loanController.allActiveLoans);
router.get('/admin/search', isAdmin, loanController.searchByUser);
router.post('/admin/:id/return', isAdmin, loanController.returnLoan);

module.exports = router;
