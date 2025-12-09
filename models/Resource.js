const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ResourceSchema = new Schema({
  name: { type: String, required: true },
  capacity: { type: Number, default: 1 },
  location: String
});

module.exports = mongoose.model('Resource', ResourceSchema);
