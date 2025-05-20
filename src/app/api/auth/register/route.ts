import { NextRequest, NextResponse } from 'next/server';
import connectToDB from '@/app/lib/mongodb';
import User from '@/app/lib/models/User';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
  const { firstName, email, password } = await req.json();

  if (!firstName || !email || !password) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  await connectToDB();

  // Check if user exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return NextResponse.json({ error: 'Email already in use' }, { status: 400 });
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const user = new User({ name, email, password: hashedPassword });
  await user.save();

  return NextResponse.json({ message: 'User registered successfully' });
}
