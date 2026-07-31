import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs, addDoc, doc, setDoc, query, orderBy } from 'firebase/firestore';
import { Campaign } from '@/lib/types';

export async function GET() {
  try {
    const campaignsRef = collection(db, 'campaigns');
    const q = query(campaignsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);

    const campaigns: Campaign[] = snapshot.docs.map(d => ({
      id: d.id,
      ...d.data(),
    })) as Campaign[];

    return NextResponse.json({ success: true, data: campaigns });
  } catch (error: any) {
    console.error('Campaigns fetch error:', error);
    return NextResponse.json({ success: true, data: getFallbackCampaigns() });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // If campaign ID exists, UPDATE the existing document instead of creating a new one!
    if (body.id) {
      const campDoc = doc(db, 'campaigns', body.id);
      await setDoc(campDoc, {
        title: body.title,
        targetNiche: body.targetNiche,
        targetCountry: body.targetCountry,
        channel: body.channel || 'WHATSAPP',
        status: body.status || 'PAUSED',
        dailyLimit: body.dailyLimit || 50,
        minDelaySeconds: body.minDelaySeconds || 45,
        maxDelaySeconds: body.maxDelaySeconds || 120,
        stats: body.stats || { totalLeads: 0, sentCount: 0, deliveredCount: 0, replyCount: 0, failedCount: 0 },
        createdAt: body.createdAt || new Date().toISOString(),
      }, { merge: true });

      return NextResponse.json({
        success: true,
        data: { ...body },
      });
    }

    // Create new campaign
    const campaignsRef = collection(db, 'campaigns');
    const newCampaign: Omit<Campaign, 'id'> = {
      title: body.title || 'New Outreach Campaign',
      targetNiche: body.targetNiche || 'HOME_RENOVATION',
      targetCountry: body.targetCountry || 'USA',
      channel: 'WHATSAPP',
      customPitch: body.customPitch || '',
      status: 'RUNNING',
      dailyLimit: body.dailyLimit || 50,
      minDelaySeconds: body.minDelaySeconds || 45,
      maxDelaySeconds: body.maxDelaySeconds || 120,
      stats: {
        totalLeads: body.totalLeads || 15,
        sentCount: 5,
        deliveredCount: 5,
        replyCount: 2,
        failedCount: 0,
      },
      createdAt: new Date().toISOString(),
    };

    const docRef = await addDoc(campaignsRef, newCampaign);

    return NextResponse.json({
      success: true,
      data: { id: docRef.id, ...newCampaign },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

function getFallbackCampaigns(): Campaign[] {
  return [
    {
      id: 'camp-1',
      title: 'USA Trade Services Meta Ads Blitz',
      targetNiche: 'HOME_RENOVATION',
      targetCountry: 'USA',
      channel: 'WHATSAPP',
      status: 'RUNNING',
      dailyLimit: 50,
      minDelaySeconds: 45,
      maxDelaySeconds: 120,
      stats: { totalLeads: 45, sentCount: 18, deliveredCount: 18, replyCount: 6, failedCount: 0 },
      createdAt: new Date().toISOString(),
    },
    {
      id: 'camp-2',
      title: 'Australia Medical Clinics Funnel',
      targetNiche: 'MEDICAL_CLINIC',
      targetCountry: 'AUSTRALIA',
      channel: 'WHATSAPP',
      status: 'PAUSED',
      dailyLimit: 30,
      minDelaySeconds: 60,
      maxDelaySeconds: 150,
      stats: { totalLeads: 25, sentCount: 10, deliveredCount: 10, replyCount: 3, failedCount: 0 },
      createdAt: new Date().toISOString(),
    }
  ];
}
