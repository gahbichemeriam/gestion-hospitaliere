import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import User from './models/userModel.js';

const { ADMIN_EMAIL, ADMIN_PASSWORD, MONGO_URI } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('ADMIN_EMAIL et ADMIN_PASSWORD requis');

await connectDB(MONGO_URI);
if (await User.findOne({ email: ADMIN_EMAIL.toLowerCase() })) {
  console.log('Cet email existe deja');
} else {
  const password = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await User.create({ nom: 'Administrateur', email: ADMIN_EMAIL, password, role: 'admin' });
  console.log('Admin cree');
}
await mongoose.disconnect();