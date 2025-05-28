import Register from '@/app/lib/models/Register';
import dbConnect from '@/app/lib/mongodb';
import { NextRequest, NextResponse } from 'next/server';

// const JWT_SECRET = process.env.JWT_SECRET!;

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();

  if (!email || !password) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  await dbConnect();

  const user = await Register.findOne({ email });
  if (!user) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }

  // Check password
  // const isMatch = await bcrypt.compare(password, user.password);
  // if (!isMatch) {
  //   return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  // }

  // Create JWT token
  // const token = jwt.sign(
  //   { id: user._id, email: user.email, name: user.name },
  //   // JWT_SECRET,
  //   { expiresIn: '1h' }
  // );

  // Return token and user info
  return NextResponse.json({
    // token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  });
}
