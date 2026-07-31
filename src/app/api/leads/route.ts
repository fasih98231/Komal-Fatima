import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs, addDoc, query, orderBy } from 'firebase/firestore';
import { Lead } from '@/lib/types';

export async function GET() {
  try {
    const leadsRef = collection(db, 'leads');
    const q = query(leadsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);

    const leads: Lead[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Lead[];

    return NextResponse.json({ success: true, data: leads });
  } catch (error: any) {
    console.error('Leads fetch error:', error);
    return NextResponse.json({ success: true, data: [] });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const leadsRef = collection(db, 'leads');

    const newLead: Omit<Lead, 'id'> = {
      name: body.name || 'Owner',
      companyName: body.companyName || 'Business',
      niche: body.niche || 'HOME_RENOVATION',
      country: body.country || 'USA',
      email: body.email || '',
      phone: body.phone || '',
      website: body.website || '',
      status: body.status || 'NEW',
      score: body.score || 80,
      qualificationSummary: body.qualificationSummary || 'Imported Lead',
      aiPersonalizedNote: body.aiPersonalizedNote || '',
      source: body.source || 'CSV_IMPORT',
      createdAt: new Date().toISOString(),
    };

    const docRef = await addDoc(leadsRef, newLead);

    return NextResponse.json({
      success: true,
      data: { id: docRef.id, ...newLead },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
