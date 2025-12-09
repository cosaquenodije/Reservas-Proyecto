// server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const path = require('path');
const session = require('express-session');
const flash = require("connect-flash");

const app = express();

// ============================
// MIDDLEWARES
// ============================
app.use(express.urlencoded({ extended: true }));
app.use(express.json()); 
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

//  SESSION
app.use(session({
    secret: process.env.SESSION_SECRET || 'secretito',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax', 
        maxAge: 1000 * 60 * 60 * 24 * 7 // 1 semana
    }
}));


app.use(flash());


app.use((req, res, next) => {
    res.locals.currentUser = req.session.user; 
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});

// ============================
// RUTAS
// ============================
app.use('/', require('./routes/authRoutes'));
app.use('/users', require('./routes/userRoutes'));
app.use('/profile', require('./routes/profileRoutes'));
app.use('/products', require('./routes/productRoutes'));
app.use('/loans', require('./routes/loanRoutes'));
app.use('/reservations', require('./routes/reservationRoutes'));

app.get('/', (req, res) => {
    res.redirect('/login');
});

// ============================
// CONEXIÓN BD
// ============================
const PORT = process.env.PORT || 3000;
const MONGOURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/reservaspro';

mongoose.connect(MONGOURI)
    .then(() => {
        console.log(' MongoDB conectado');
        app.listen(PORT, () => console.log(` Server en http://localhost:${PORT}`));
    })
    .catch(err => console.error("❌ Error de conexión a MongoDB:", err));
