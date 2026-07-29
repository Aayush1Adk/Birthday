import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from './db/db.js';
import User from './models/user.js';

dotenv.config();

async function seed() {
  await connectDB();

  const username = process.argv[2] || 'birthday';
  const password = process.argv[3] || 'surprise';

  const passwordHash = await bcrypt.hash(password, 10);

  await User.findOneAndUpdate(
    { username },
    { username, passwordHash },
    { upsert: true, new: true }
  );

  console.log(`Seeded user: ${username} / ${password}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});