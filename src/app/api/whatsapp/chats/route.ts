import { NextResponse } from 'next/server';
import { getGreenApiChats } from '@/lib/services/whatsapp';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';

export async function GET() {
  try {
    const chats = await getGreenApiChats();

    // Fetch custom AI leads metadata from Firestore
    let firestoreLeadsMap: Record<string, any> = {};
    try {
      const ref = collection(db, 'whatsapp_leads');
      const snap = await getDocs(ref);
      snap.forEach((doc) => {
        const data = doc.data();
        if (data.phone) {
          firestoreLeadsMap[data.phone] = data;
        }
      });
    } catch (e) {
      console.warn('Failed to fetch whatsapp_leads from Firestore, using Green API defaults:', e);
    }

    // Merge custom scores/statuses
    const mergedChats = chats.map((chat) => {
      const customData = firestoreLeadsMap[chat.phone];
      if (customData) {
        return {
          ...chat,
          score: customData.score,
          status: customData.status,
          summary: customData.summary,
          painPoints: customData.painPoints,
          closingTip: customData.closingTip,
        };
      }
      return chat;
    });

    return NextResponse.json({ success: true, data: mergedChats });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
