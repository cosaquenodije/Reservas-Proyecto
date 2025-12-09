// middlewares/auth.js (CORREGIDO Y REFORZADO)

module.exports.isLoggedIn = (req, res, next) => {
    // Asegura que tanto la sesión como el objeto 'user' dentro existan.
    if (!req.session || !req.session.user) {
        req.flash("error", "Debes iniciar sesión");
        return res.redirect("/login");
    }
    next();
};

module.exports.isAdmin = (req, res, next) => {
    //  Asegura que exista el usuario Y que su rol sea "admin".
    if (!req.session || !req.session.user || req.session.user.role !== "admin") {
        req.flash("error", "Acceso denegado: No tienes permisos de administrador.");
        return res.redirect("/users");
    }
    next();
};