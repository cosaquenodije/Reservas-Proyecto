const Product = require('../models/Product');
const Loan = require('../models/Loan');

module.exports = {
    // Listar productos (para almacenistas)
    listProducts: async (req, res) => {
        try {
            const products = await Product.find().sort({ name: 1 });
            res.render('products/list', { products });
        } catch (err) {
            console.error(err);
            req.flash('error', 'Error al cargar productos');
            res.redirect('/');
        }
    },

    // Formulario para crear producto
    createForm: (req, res) => {
        res.render('products/form', { product: {}, action: 'create' });
    },

    // Crear producto
    createProduct: async (req, res) => {
        try {
            const { name, description, category, availableQuantity, location } = req.body;
            
            const quantity = parseInt(availableQuantity) || 0;
            
            await Product.create({
                name,
                description,
                category,
                availableQuantity: quantity,
                totalQuantity: quantity,
                location
            });

            req.flash('success', 'Producto creado correctamente');
            res.redirect('/products');
        } catch (err) {
            console.error(err);
            req.flash('error', 'Error al crear producto');
            res.redirect('/products');
        }
    },

    // Formulario para editar producto
    editForm: async (req, res) => {
        try {
            const product = await Product.findById(req.params.id);
            if (!product) {
                req.flash('error', 'Producto no encontrado');
                return res.redirect('/products');
            }
            res.render('products/form', { product, action: 'edit' });
        } catch (err) {
            console.error(err);
            req.flash('error', 'Error al cargar producto');
            res.redirect('/products');
        }
    },

    // Actualizar producto
    updateProduct: async (req, res) => {
        try {
            const { name, description, category, availableQuantity, location } = req.body;
            
            await Product.findByIdAndUpdate(req.params.id, {
                name,
                description,
                category,
                availableQuantity: parseInt(availableQuantity) || 0,
                location
            });

            req.flash('success', 'Producto actualizado correctamente');
            res.redirect('/products');
        } catch (err) {
            console.error(err);
            req.flash('error', 'Error al actualizar producto');
            res.redirect('/products');
        }
    },

    // Eliminar producto
    deleteProduct: async (req, res) => {
        try {
            // Verificar si hay préstamos activos
            const activeLoans = await Loan.countDocuments({ 
                product: req.params.id, 
                status: 'active' 
            });

            if (activeLoans > 0) {
                req.flash('error', 'No se puede eliminar: hay préstamos activos de este producto');
                return res.redirect('/products');
            }

            await Product.findByIdAndDelete(req.params.id);
            req.flash('success', 'Producto eliminado correctamente');
            res.redirect('/products');
        } catch (err) {
            console.error(err);
            req.flash('error', 'Error al eliminar producto');
            res.redirect('/products');
        }
    },

    // Agregar más cantidad al mismo producto
    addQuantity: async (req, res) => {
        try {
            const { quantity } = req.body;
            const product = await Product.findById(req.params.id);
            
            if (!product) {
                req.flash('error', 'Producto no encontrado');
                return res.redirect('/products');
            }

            const addQty = parseInt(quantity) || 0;
            if (addQty <= 0) {
                req.flash('error', 'Cantidad inválida');
                return res.redirect('/products');
            }

            product.availableQuantity += addQty;
            product.totalQuantity += addQty;
            await product.save();

            req.flash('success', `Se agregaron ${addQty} unidades al inventario`);
            res.redirect('/products');
        } catch (err) {
            console.error(err);
            req.flash('error', 'Error al agregar cantidad');
            res.redirect('/products');
        }
    }
};
