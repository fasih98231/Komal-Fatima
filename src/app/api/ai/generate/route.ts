import { NextResponse } from 'next/server';
import { generatePersonalizedOutreach } from '@/lib/services/openai';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';

export async function POST(req: Request) {
  try {
    const { apiKey, companyName, contactName, niche, website, customContext } = await req.json();

    // Fetch trained AI persona from Firestore
    let customPersona = null;
    try {
      const ref = collection(db, 'ai_persona');
      const snapshot = await getDocs(ref);
      if (!snapshot.empty) {
        customPersona = snapshot.docs[0].data();
      }
    } catch (e) {
      console.warn('Persona fetch fallback to defaults');
    }

    const result = await generatePersonalizedOutreach(
      apiKey,
      companyName || 'Target Business',
      contactName || 'Business Owner',
      niche || 'HOME_RENOVATION',
      website,
      customContext,
      customPersona
    );

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
