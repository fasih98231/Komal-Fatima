import { NextResponse } from 'next/server';
import { getGreenApiChatHistory } from '@/lib/services/whatsapp';
import { db } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import OpenAI from 'openai';

function getAIClient() {
  const key = process.env.NEXT_PUBLIC_OPENAI_API_KEY || process.env.OPENAI_API_KEY || '';
  
  if (key.includes('sk-oBNfoOx') || !key.startsWith('sk-proj-')) {
    return {
      client: new OpenAI({
        baseURL: 'https://agentrouter.org/v1',
        apiKey: key,
        defaultHeaders: {
          'User-Agent': 'claude-cli/2.1.119 (external, cli)',
          'x-app': 'cli',
          'anthropic-version': '2023-06-01',
          'anthropic-beta': 'interleaved-thinking-2025-05-14,redact-thinking-2026-02-12,context-management-2025-06-27,prompt-caching-scope-2026-01-05,claude-code-20250219'
        }
      }),
      model: 'claude-opus-4-8'
    };
  }

  return {
    client: new OpenAI({ apiKey: key }),
    model: 'gpt-4o-mini'
  };
}

function cleanAndParseJSON(content: string) {
  let cleaned = content.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
  }
  return JSON.parse(cleaned);
}

export async function POST(req: Request) {
  try {
    const { phone, name } = await req.json();

    if (!phone) {
      return NextResponse.json({ success: false, error: 'Phone number required' }, { status: 400 });
    }

    // 1. Fetch real chat history
    const history = await getGreenApiChatHistory(phone, 30);
    const chatMemoryText = history
      .map((m: any) => `${m.type === 'outgoing' ? 'Komal' : name || 'Lead'}: ${m.text}`)
      .join('\n');

    // 2. Setup AI Client
    const { client, model } = getAIClient();

    const systemPrompt = `
You are an expert Sales CRM AI. Analyze the following WhatsApp conversation between Komal Fatima (Meta Ads Strategist) and a prospective business client.
Based on the conversation content, evaluate:
1. Interest level / Readiness (Score from 1 to 10)
2. Lead Status ('HOT', 'WARM', or 'COLD')
3. Conversation Summary (1-2 sentences in Roman Urdu)
4. Key Pain Points mentioned or implied (1 sentence in Roman Urdu)
5. Actionable closing call tip for Komal to close this client (1 sentence in Roman Urdu)

Provide the response strictly in JSON format:
{
  "score": number,
  "status": "HOT" | "WARM" | "COLD",
  "summary": "string",
  "painPoints": "string",
  "closingTip": "string"
}
`;

    const userPrompt = `
Here is the conversation history:
---
${chatMemoryText || 'No conversation history available.'}
---
Please evaluate the lead readiness score, status, and summary details.
`;

    const response = await client.chat.completions.create({
      model: model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: 'json_object' }
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Empty response from AI Router');
    }

    const analysis = cleanAndParseJSON(content);

    // 3. Save to Firestore under whatsapp_leads collection
    const leadRef = doc(db, 'whatsapp_leads', phone);
    await setDoc(leadRef, {
      phone,
      name: name || `+${phone}`,
      score: analysis.score || 5,
      status: analysis.status || 'WARM',
      summary: analysis.summary || 'No summary generated.',
      painPoints: analysis.painPoints || 'No pain points detected.',
      closingTip: analysis.closingTip || 'No tip generated.',
      updatedAt: new Date().toISOString()
    });

    return NextResponse.json({
      success: true,
      data: {
        phone,
        ...analysis
      }
    });

  } catch (error: any) {
    console.error('AI Rescore API error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
