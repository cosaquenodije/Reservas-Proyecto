// controllers/reservationController.js
// VERSIÓN A PRUEBA DE FALLOS
const Reservation = require('../models/Reservation');
const User = require('../models/User');

// Definimos funciones directamente en exports para evitar errores de objeto
exports.list = async (req, res) => {
    try {
        const reservations = await Reservation.find().populate('user');
        res.render('reservations/list', { reservations });
    } catch (e) { res.send(e.message); }
};

exports.createForm = async (req, res) => {
    const users = await User.find();
    res.render('reservations/create', { users, error: null, data: {} });
};

exports.create = async (req, res) => {
    try {
        await Reservation.create(req.body);
        res.redirect('/reservations');
    } catch (e) { res.send(e.message); }
};

exports.editForm = async (req, res) => {
    const r = await Reservation.findById(req.params.id);
    const u = await User.find();
    res.render('reservations/edit', { reservation: r, users: u, error: null });
};

exports.update = async (req, res) => {
    await Reservation.findByIdAndUpdate(req.params.id, req.body);
    res.redirect('/reservations');
};

exports.remove = async (req, res) => {
    await Reservation.findByIdAndDelete(req.params.id);
    res.redirect('/reservations');
};

exports.apiSearch = async (req, res) => {
    res.json({ mensaje: "API funcionando" });
};