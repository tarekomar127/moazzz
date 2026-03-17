require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../modules/users/user.model');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const existing = await User.findOne({ email: 'admin@zomor.com' });
  if (existing) {
    console.log('Admin user already exists');
    await mongoose.disconnect();
    return;
  }

  const admin = await User.create({
    name: 'Admin',
    nameAr: 'المسؤول',
    email: 'admin@zomor.com',
    password: 'Admin@1234',
    role: 'admin',
    isActive: true,
  });

  console.log('Admin user created:', admin.email);
  console.log('Password: Admin@1234');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
