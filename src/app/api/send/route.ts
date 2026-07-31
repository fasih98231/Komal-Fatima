import { NextResponse } from 'next/server';
import { sendWhatsAppMessage } from '@/lib/services/whatsapp';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { recipientPhone, message, credentials } = body;

    let waResult = null;

    if (recipientPhone) {
      waResult = await sendWhatsAppMessage(
        credentials?.greenApiInstanceId,
        credentials?.greenApiToken,
        recipientPhone,
        message
      );
    }

    return NextResponse.json({
      success: true,
      whatsapp: waResult,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
