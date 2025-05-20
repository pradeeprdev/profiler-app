// app/api/test/route.ts
import { NextResponse } from 'next/server';
import connectToDB from '@/app/lib/mongodb';

export async function GET() {
  try {
    await connectToDB();
    return NextResponse.json({ message: 'Connected to MongoDB!' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Connection failed' }, { status: 500 });
  }
}