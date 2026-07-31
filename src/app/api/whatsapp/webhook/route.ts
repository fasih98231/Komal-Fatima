import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, doc, getDoc, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import { sendWhatsAppMessage } from '@/lib/services/whatsapp';
import { generateChatReplyWith50MessageMemory } from '@/lib/services/openai';

export async function POST(req: Request) {
  try {
    const payload = await req.json();

    // Check if the event type is incoming message received
    if (payload.typeWebhook === 'incomingMessageReceived') {
      const senderPhone = payload.senderData?.sender?.replace('@c.us', '');
      const senderName = payload.senderData?.senderName || 'Lead';
      const textMessage = payload.messageData?.textMessageData?.textMessage || '';

      if (!senderPhone || !textMessage) {
        return NextResponse.json({ success: true, reason: 'Empty sender or text' });
      }

      // 1. Save incoming message to Firestore history
      const msgRef = collection(db, 'whatsapp_messages');
      await addDoc(msgRef, {
        phone: senderPhone,
        type: 'incoming',
        text: textMessage,
        senderName: senderName,
        timestamp: new Date().toISOString(),
      });

      // 2. Read auto-reply setting from Firestore
      const settingsDocRef = doc(db, 'app_settings', 'global');
      const settingsSnap = await getDoc(settingsDocRef);
      const settingsData = settingsSnap.exists() ? settingsSnap.data() : { autoReplyEnabled: false };

      if (settingsData.autoReplyEnabled) {
        // 3. Fetch last 50 messages from Firestore to pass as memory context
        const q = query(
          msgRef,
          where('phone', '==', senderPhone)
        );
        const querySnapshot = await getDocs(q);
        const history: any[] = [];
        querySnapshot.forEach((doc) => {
          history.push(doc.data());
        });
        
        // Sort history in-memory by timestamp asc
        history.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

        // 4. Generate AI reply
        const aiReply = await generateChatReplyWith50MessageMemory('', history.slice(-50));

        // 5. Send WhatsApp auto-reply message
        const sendResult = await sendWhatsAppMessage('', '', senderPhone, aiReply);

        if (sendResult.success) {
          // 6. Save outgoing AI reply to Firestore history
          await addDoc(msgRef, {
            phone: senderPhone,
            type: 'outgoing',
            text: aiReply,
            senderName: 'AI Receptionist',
            timestamp: new Date().toISOString(),
          });
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
