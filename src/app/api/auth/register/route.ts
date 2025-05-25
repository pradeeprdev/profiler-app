import { NextRequest, NextResponse } from 'next/server';
import connectToDB from '@/app/lib/mongodb';
import User from '@/app/lib/models/User';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
  const { name, email } = await req.json();

  if (!name || !email) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  await connectToDB();

  // Check if user exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return NextResponse.json({ error: 'Email already in use' }, { status: 400 });
  }

  // Create user
  const user = new User({ name, email });
  await user.save();

  return NextResponse.json({ message: 'User registered successfully' });
}
