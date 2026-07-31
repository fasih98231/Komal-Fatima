import { NextResponse } from 'next/server';
import { getGreenApiChatHistory, sendWhatsAppMessage, sendWhatsAppFileByUrl } from '@/lib/services/whatsapp';
import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, query, where, orderBy } from 'firebase/firestore';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const phone = searchParams.get('phone');

  if (!phone) {
    return NextResponse.json({ success: false, error: 'Phone number required' }, { status: 400 });
  }

  try {
    // 1. Try to fetch history from Firestore first
    const msgRef = collection(db, 'whatsapp_messages');
    const q = query(
      msgRef,
      where('phone', '==', phone)
    );
    const querySnapshot = await getDocs(q);
    const localMessages: any[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      localMessages.push({
        id: doc.id,
        type: data.type,
        text: data.text,
        timestampRaw: data.timestamp,
        timestamp: new Date(data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    });

    if (localMessages.length > 0) {
      // Sort in-memory by timestampRaw asc
      localMessages.sort((a, b) => {
        return new Date(a.timestampRaw).getTime() - new Date(b.timestampRaw).getTime();
      });
      return NextResponse.json({ success: true, data: localMessages });
    }

    // 2. Fallback to Green API if Firestore is empty
    const messages = await getGreenApiChatHistory(phone);
    return NextResponse.json({ success: true, data: messages });
  } catch (error: any) {
    console.error('WhatsApp chat GET error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { phone, message, fileUrl, fileName, caption } = await req.json();

    if (!phone) {
      return NextResponse.json({ success: false, error: 'Phone required' }, { status: 400 });
    }

    // 1. Dispatch file or message via Green API
    let result;
    if (fileUrl) {
      result = await sendWhatsAppFileByUrl(phone, fileUrl, fileName || 'attachment', caption || '');
    } else if (message) {
      result = await sendWhatsAppMessage('', '', phone, message);
    } else {
      return NextResponse.json({ success: false, error: 'Message or fileUrl required' }, { status: 400 });
    }

    // 2. Save outgoing message to Firestore if Green API was successful
    if (result.success) {
      try {
        const msgRef = collection(db, 'whatsapp_messages');
        await addDoc(msgRef, {
          phone,
          type: 'outgoing',
          text: message || `Sent file: ${fileName || 'attachment'}`,
          timestamp: new Date().toISOString(),
        });
      } catch (e) {
        console.warn('Failed to save outgoing message to Firestore', e);
      }
    }

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
