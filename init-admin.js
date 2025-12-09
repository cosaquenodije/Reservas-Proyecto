// Script para crear un usuario administrador por defecto
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const MONGOURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/reservaspro';

async function createAdmin() {
    try {
        await mongoose.connect(MONGOURI);
        console.log('Conectado a MongoDB');

        // Verificar si ya existe un admin
        const existingAdmin = await User.findOne({ username: 'admin' });
        
        if (existingAdmin) {
            console.log(' Ya existe un usuario admin');
            process.exit(0);
        }

        // Crear admin por defecto
        const admin = await User.create({
            name: 'Administrador',
            username: 'admin',
            password: 'admin123', // El pre-save hook lo encripta
            email: 'admin@reservaspro.com',
            role: 'admin'
        });

        console.log(' Usuario administrador creado exitosamente');
        console.log(' Usuario: admin');
        console.log(' Contraseña: admin123');
        console.log(' IMPORTANTE: Cambia la contraseña después del primer inicio de sesión');
        
        process.exit(0);
    } catch (err) {
        console.error(' Error:', err);
        process.exit(1);
    }
}

createAdmin();
