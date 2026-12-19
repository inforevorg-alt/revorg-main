const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Admin = require('../models/Admin');

const [, , email, password, name = 'REVORG Master Admin'] = process.argv;

if (!email || !password) {
  console.error('Usage: node src/scripts/createAdmin.js <email> <password> [name]');
  process.exit(1);
}

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);

  let admin = await Admin.findOne({ email: email.toLowerCase() });
  if (admin) {
    admin.password = password;
    admin.isActive = true;
    await admin.save();
    console.log(`Updated password for admin: ${admin.email}`);
  } else {
    admin = await Admin.create({
      name,
      email: email.toLowerCase(),
      password,
      role: 'superadmin',
      isActive: true,
    });
    console.log(`Created new superadmin: ${admin.email}`);
  }

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error('Failed to create/update admin:', err.message);
  process.exit(1);
});
