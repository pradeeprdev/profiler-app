// app/api/user/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/app/lib/mongodb';
import User from '@/app/lib/models/User';

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();

    const newUser = new User(body);
    const savedUser = await newUser.save();

    return NextResponse.json({ message: 'User created', user: savedUser }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
