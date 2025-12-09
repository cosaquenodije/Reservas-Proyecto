const User = require("../models/User");
const Loan = require("../models/Loan");
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

module.exports = {

    listUsers: async (req, res) => {
        const users = await User.find();
        res.render("users/list", { users });
    },

    createForm: (req, res) => {
        res.render("users/form", { user: {}, action: 'create' });
    },

    createUser: async (req, res) => {
        try {
            const { name, username, password, email, phone } = req.body;

            // Verificar si ya existe el usuario
            const existingUser = await User.findOne({ username });
            if (existingUser) {
                req.flash("error", "El nombre de usuario ya existe");
                return res.redirect("/users");
            }

            await User.create({
                name,
                username,
                password, // El pre-save hook lo encripta
                email,
                phone,
                role: "user"
            });

            req.flash("success", "Usuario creado correctamente");
            res.redirect("/users");

        } catch (err) {
            console.log(err);
            req.flash("error", "Error al crear usuario");
            res.redirect("/users");
        }
    },

    // Formulario de edición
    editForm: async (req, res) => {
        try {
            const user = await User.findById(req.params.id);
            if (!user) {
                req.flash("error", "Usuario no encontrado");
                return res.redirect("/users");
            }
            res.render("users/form", { user, action: 'edit' });
        } catch (err) {
            console.log(err);
            req.flash("error", "Error al cargar usuario");
            res.redirect("/users");
        }
    },

    // Actualizar usuario
    updateUser: async (req, res) => {
        try {
            const { name, email, phone, password } = req.body;
            const user = await User.findById(req.params.id);

            if (!user) {
                req.flash("error", "Usuario no encontrado");
                return res.redirect("/users");
            }

            user.name = name;
            user.email = email;
            user.phone = phone;

            // Solo actualizar contraseña si se proporciona una nueva
            if (password && password.trim() !== '') {
                user.password = password; // El hook pre-save lo encripta
            }

            await user.save();

            req.flash("success", "Usuario actualizado correctamente");
            res.redirect("/users");

        } catch (err) {
            console.log(err);
            req.flash("error", "Error al actualizar usuario");
            res.redirect("/users");
        }
    },

    deleteUser: async (req, res) => {
        try {
            const user = await User.findById(req.params.id);
            
            if (!user) {
                req.flash("error", "Usuario no encontrado");
                return res.redirect("/users");
            }

            // Verificar si tiene préstamos activos
            const activeLoans = await Loan.countDocuments({ 
                user: req.params.id, 
                status: 'active' 
            });

            if (activeLoans > 0) {
                req.flash("error", "No se puede eliminar: el usuario tiene préstamos activos");
                return res.redirect("/users");
            }

            // Eliminar foto de perfil si existe
            if (user.profilePhoto) {
                const photoPath = path.join(__dirname, '../public/uploads/profiles', user.profilePhoto);
                if (fs.existsSync(photoPath)) {
                    fs.unlinkSync(photoPath);
                }
            }

            await User.findByIdAndDelete(req.params.id);
            req.flash("success", "Usuario eliminado");
            res.redirect("/users");
        } catch (err) {
            console.log(err);
            req.flash("error", "Error al eliminar");
            res.redirect("/users");
        }
    },

    // Perfil del usuario
    profileView: async (req, res) => {
        try {
            const userId = req.session.user._id;
            const user = await User.findById(userId);
            
            if (!user) {
                req.flash("error", "Usuario no encontrado");
                return res.redirect("/");
            }

            res.render("users/profile", { user });
        } catch (err) {
            console.log(err);
            req.flash("error", "Error al cargar perfil");
            res.redirect("/");
        }
    },

    // Actualizar perfil (con foto)
    updateProfile: async (req, res) => {
        try {
            const userId = req.session.user._id;
            const user = await User.findById(userId);

            if (!user) {
                req.flash("error", "Usuario no encontrado");
                return res.redirect("/");
            }

            const { name, email, phone, password } = req.body;

            user.name = name;
            user.email = email;
            user.phone = phone;

            // Actualizar contraseña si se proporciona
            if (password && password.trim() !== '') {
                user.password = password;
            }

            // Manejar foto de perfil
            if (req.file) {
                // Eliminar foto anterior si existe
                if (user.profilePhoto) {
                    const oldPhotoPath = path.join(__dirname, '../public/uploads/profiles', user.profilePhoto);
                    if (fs.existsSync(oldPhotoPath)) {
                        fs.unlinkSync(oldPhotoPath);
                    }
                }
                user.profilePhoto = req.file.filename;
            }

            await user.save();

            // Actualizar sesión
            req.session.user = {
                _id: user._id,
                name: user.name,
                username: user.username,
                email: user.email,
                role: user.role,
                profilePhoto: user.profilePhoto
            };

            req.flash("success", "Perfil actualizado correctamente");
            res.redirect("/profile");

        } catch (err) {
            console.log(err);
            req.flash("error", "Error al actualizar perfil");
            res.redirect("/profile");
        }
    },

    // Eliminar foto de perfil
    deleteProfilePhoto: async (req, res) => {
        try {
            const userId = req.session.user._id;
            const user = await User.findById(userId);

            if (!user) {
                req.flash("error", "Usuario no encontrado");
                return res.redirect("/profile");
            }

            if (user.profilePhoto) {
                const photoPath = path.join(__dirname, '../public/uploads/profiles', user.profilePhoto);
                if (fs.existsSync(photoPath)) {
                    fs.unlinkSync(photoPath);
                }
                user.profilePhoto = null;
                await user.save();

                // Actualizar sesión
                req.session.user.profilePhoto = null;

                req.flash("success", "Foto de perfil eliminada");
            } else {
                req.flash("error", "No hay foto de perfil para eliminar");
            }

            res.redirect("/profile");

        } catch (err) {
            console.log(err);
            req.flash("error", "Error al eliminar foto");
            res.redirect("/profile");
        }
    },

    // Convertir usuario a admin
    toggleAdmin: async (req, res) => {
        try {
            const user = await User.findById(req.params.id);
            
            if (!user) {
                req.flash("error", "Usuario no encontrado");
                return res.redirect("/users");
            }

            // Cambiar el rol
            user.role = user.role === 'admin' ? 'user' : 'admin';
            await user.save();

            req.flash("success", `Usuario ${user.role === 'admin' ? 'promovido a almacenista' : 'convertido a usuario normal'}`);
            res.redirect("/users");

        } catch (err) {
            console.log(err);
            req.flash("error", "Error al cambiar rol");
            res.redirect("/users");
        }
    }

};
