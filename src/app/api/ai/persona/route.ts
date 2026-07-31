import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs, doc, setDoc } from 'firebase/firestore';

export async function GET() {
  try {
    const ref = collection(db, 'ai_persona');
    const snapshot = await getDocs(ref);
    if (!snapshot.empty) {
      const data = snapshot.docs[0].data();
      return NextResponse.json({ success: true, data: { id: snapshot.docs[0].id, ...data } });
    }
    return NextResponse.json({ success: true, data: getDefaultPersona() });
  } catch (error: any) {
    return NextResponse.json({ success: true, data: getDefaultPersona() });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const personaDoc = doc(db, 'ai_persona', 'komal_fatima_persona');

    const updatedData = {
      name: body.name || 'Komal Fatima',
      role: body.role || 'Meta Ads Strategist & Client Acquisition Specialist',
      experience: body.experience || '7+ years scaling high-ticket trade services, clinics & e-commerce with Meta ad funnels',
      offers: body.offers || 'High-Ticket Client Acquisition, Daily Lead Instant-Call Retargeting, Custom Audit Loom Videos',
      tone: body.tone || 'Professional, Confident, Data-Driven, Results-Oriented',
      caseStudies: body.caseStudies || 'Scaled a Sydney Roofing client to 4.2x ROAS generating $420k revenue in 90 days.',
      objections: body.objections || 'For "Too expensive": We guarantee minimum 3x ROI on ad spend. For "Already have an agency": Offer a 3-minute free Loom audit to highlight missed lead retargeting opportunities.',
      customKnowledge: body.customKnowledge || 'Primary targets are USA and Australia businesses in Home Renovation, Auto Services, Restaurants, Medical Clinics, and Coaches.',
      selectedModel: body.selectedModel || 'gpt-4o',
      updatedAt: new Date().toISOString(),
    };

    await setDoc(personaDoc, updatedData, { merge: true });

    return NextResponse.json({ success: true, data: updatedData });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

function getDefaultPersona() {
  return {
    name: 'Komal Fatima',
    role: 'Meta Ads Strategist & Client Acquisition Specialist',
    experience: '7+ years scaling high-ticket trade services, clinics & e-commerce with Meta ad funnels',
    offers: 'High-Ticket Client Acquisition, Daily Lead Instant-Call Retargeting, Custom Audit Loom Videos',
    tone: 'Professional, Confident, Data-Driven, Results-Oriented',
    caseStudies: 'Scaled a Sydney Roofing client to 4.2x ROAS generating $420k revenue in 90 days.',
    objections: 'For "Too expensive": We guarantee minimum 3x ROI on ad spend. For "Already have an agency": Offer a 3-minute free Loom audit to highlight missed lead retargeting opportunities.',
    customKnowledge: 'Primary targets are USA and Australia businesses in Home Renovation, Auto Services, Restaurants, Medical Clinics, and Coaches.',
    selectedModel: 'gpt-4o',
  };
}
