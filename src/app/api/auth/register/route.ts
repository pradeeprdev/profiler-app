import Register from '@/app/lib/models/Register';
import dbConnect from '@/app/lib/mongodb';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    console.log('Received request:', req.method, req.url);
    const body = await req.json();
    console.log('Received body:', body);

    const { username, email, password, confirmPassword } = body;

    if (!username || !email || !password || !confirmPassword) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    await dbConnect();

    const existingUser = await Register.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 400 });
    }

    const regis = new Register({ username, email, password, confirmPassword });
    await regis.save();

    return NextResponse.json({ message: 'User registered successfully' });

  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
