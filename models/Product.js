const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true 
    },
    description: { 
        type: String 
    },
    category: { 
        type: String,
        default: 'General'
    },
    availableQuantity: { 
        type: Number, 
        required: true,
        min: 0,
        default: 0
    },
    totalQuantity: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    location: {
        type: String,
        default: 'Almacén principal'
    }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
