const User = require('../models/User');

const controller = {};

// --- LOGIN ---
controller.loginForm = (req, res) => res.render('auth/login', { error: null });

controller.login = async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username });
        if (!user) return res.render('auth/login', { error: "Usuario no encontrado" });

        const isMatch = await user.comparePassword(password);
        if (!isMatch) return res.render('auth/login', { error: "Contraseña incorrecta" });

        // Guardar sesión completa con todos los datos
        req.session.user = {
            _id: user._id,
            name: user.name,
            username: user.username,
            email: user.email,
            role: user.role,
            profilePhoto: user.profilePhoto
        };

        // Redirigir según rol
        const redirectUrl = user.role === "admin" ? '/products' : '/loans/available';
        res.redirect(redirectUrl);
    } catch (err) {
        console.error(err);
        res.render('auth/login', { error: "Error de servidor" });
    }
};

// --- REGISTRO ---
controller.registerForm = (req, res) => res.render('auth/register', { error: null });

controller.register = async (req, res) => {
    const { name, username, password, email } = req.body;
    try {
        const existing = await User.findOne({ username });
        if (existing) return res.render('auth/register', { error: "El usuario ya existe" });

        // Todos los registros son usuarios normales
        await User.create({ 
            name, 
            username, 
            password, 
            email,
            role: 'user' 
        });
        
        // Al registrarse, mandamos al Login
        req.flash('success', 'Registro exitoso. Ahora puedes iniciar sesión');
        res.redirect('/login');
    } catch (err) {
        console.error(err);
        res.render('auth/register', { error: "Error al registrarse" });
    }
};

// --- LOGOUT ---
controller.logout = (req, res) => {
    req.session.destroy(() => res.redirect('/login'));
};

module.exports = controller;
