const Loan = require('../models/Loan');
const Product = require('../models/Product');
const User = require('../models/User');

module.exports = {
    // Lista de productos disponibles para préstamo (usuarios normales)
    listAvailableProducts: async (req, res) => {
        try {
            const products = await Product.find({ availableQuantity: { $gt: 0 } })
                .sort({ name: 1 });
            res.render('loans/available', { products });
        } catch (err) {
            console.error(err);
            req.flash('error', 'Error al cargar productos');
            res.redirect('/');
        }
    },

    // Crear préstamo
    createLoan: async (req, res) => {
        try {
            const { productId, quantity, notes } = req.body;
            const userId = req.session.user._id;

            const product = await Product.findById(productId);
            if (!product) {
                req.flash('error', 'Producto no encontrado');
                return res.redirect('/loans/available');
            }

            const requestedQty = parseInt(quantity) || 1;

            if (product.availableQuantity < requestedQty) {
                req.flash('error', `No hay suficientes productos disponibles. Solo quedan ${product.availableQuantity} unidades`);
                return res.redirect('/loans/available');
            }

            // Crear el préstamo
            await Loan.create({
                user: userId,
                product: productId,
                quantity: requestedQty,
                notes
            });

            // Disminuir cantidad disponible
            product.availableQuantity -= requestedQty;
            await product.save();

            req.flash('success', 'Préstamo realizado exitosamente');
            res.redirect('/loans/my-loans');
        } catch (err) {
            console.error(err);
            req.flash('error', 'Error al crear préstamo');
            res.redirect('/loans/available');
        }
    },

    // Mis préstamos activos (usuario)
    myActiveLoans: async (req, res) => {
        try {
            const userId = req.session.user._id;
            const activeLoans = await Loan.find({ 
                user: userId, 
                status: 'active' 
            })
            .populate('product')
            .sort({ loanDate: -1 });

            res.render('loans/my-loans', { loans: activeLoans });
        } catch (err) {
            console.error(err);
            req.flash('error', 'Error al cargar préstamos');
            res.redirect('/');
        }
    },

    // Historial completo de préstamos (usuario)
    myLoanHistory: async (req, res) => {
        try {
            const userId = req.session.user._id;
            const allLoans = await Loan.find({ user: userId })
                .populate('product')
                .populate('returnedBy', 'name')
                .sort({ loanDate: -1 });

            res.render('loans/my-history', { loans: allLoans });
        } catch (err) {
            console.error(err);
            req.flash('error', 'Error al cargar historial');
            res.redirect('/');
        }
    },

    // Panel de préstamos activos (almacenista)
    allActiveLoans: async (req, res) => {
        try {
            const activeLoans = await Loan.find({ status: 'active' })
                .populate('user', 'name username email')
                .populate('product')
                .sort({ loanDate: -1 });

            res.render('loans/admin-active', { loans: activeLoans });
        } catch (err) {
            console.error(err);
            req.flash('error', 'Error al cargar préstamos');
            res.redirect('/');
        }
    },

    // Buscar préstamos por nombre de usuario (almacenista)
    searchByUser: async (req, res) => {
        try {
            const { username } = req.query;
            
            if (!username || username.trim() === '') {
                return res.redirect('/loans/admin/active');
            }

            // Buscar usuarios que coincidan
            const users = await User.find({
                $or: [
                    { username: new RegExp(username, 'i') },
                    { name: new RegExp(username, 'i') }
                ]
            }).select('_id');

            const userIds = users.map(u => u._id);

            const loans = await Loan.find({ 
                user: { $in: userIds },
                status: 'active'
            })
            .populate('user', 'name username email')
            .populate('product')
            .sort({ loanDate: -1 });

            res.render('loans/admin-active', { 
                loans, 
                searchTerm: username 
            });
        } catch (err) {
            console.error(err);
            req.flash('error', 'Error en la búsqueda');
            res.redirect('/loans/admin/active');
        }
    },

    // Devolver préstamo (almacenista)
    returnLoan: async (req, res) => {
        try {
            const loanId = req.params.id;
            const loan = await Loan.findById(loanId).populate('product');

            if (!loan) {
                req.flash('error', 'Préstamo no encontrado');
                return res.redirect('/loans/admin/active');
            }

            if (loan.status === 'returned') {
                req.flash('error', 'Este préstamo ya fue devuelto');
                return res.redirect('/loans/admin/active');
            }

            // Marcar como devuelto
            loan.status = 'returned';
            loan.returnDate = new Date();
            loan.returnedBy = req.session.user._id;
            await loan.save();

            // Incrementar cantidad disponible
            const product = await Product.findById(loan.product._id);
            if (product) {
                product.availableQuantity += loan.quantity;
                await product.save();
            }

            req.flash('success', 'Préstamo marcado como devuelto');
            res.redirect('/loans/admin/active');
        } catch (err) {
            console.error(err);
            req.flash('error', 'Error al procesar devolución');
            res.redirect('/loans/admin/active');
        }
    }
};
