const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');
const Resource = require('./models/Resource');

async function run(){
  const MONGOURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/reservaspro';
  await mongoose.connect(MONGOURI);
  await User.deleteMany({});
  await Resource.deleteMany({});
  await User.create([{name:'Alice',email:'alice@example.com'},{name:'Bob',email:'bob@example.com'}]);
  await Resource.create([{name:'Sala A',capacity:10,location:'Piso 1'},{name:'Sala B',capacity:6,location:'Piso 2'}]);
  console.log('Seed done');
  process.exit(0);
}
run().catch(e=>{console.error(e); process.exit(1);});
