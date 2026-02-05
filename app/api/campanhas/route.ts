import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const campanhas = await prisma.campanha.findMany({
      orderBy: { dataReferencia: 'desc' }
    });
    return NextResponse.json(campanhas);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}