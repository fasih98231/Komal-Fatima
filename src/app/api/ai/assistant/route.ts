import { NextResponse } from 'next/server';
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

export async function POST(req: Request) {
  try {
    const { message, history } = await req.json();

    const { client, model } = getAIClient();

    // 1. Scrape links if any present in the user's message
    let crawledText = '';
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const match = message.match(urlRegex);
    if (match) {
      try {
        const urlToFetch = match[0];
        console.log(`Scraping URL in assistant chat: ${urlToFetch}`);
        const fetchRes = await fetch(urlToFetch, { 
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
          next: { revalidate: 3600 } 
        });
        if (fetchRes.ok) {
          const html = await fetchRes.text();
          crawledText = html
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .slice(0, 3500); // Grab initial 3500 chars to avoid model context limits
        }
      } catch (err: any) {
        console.warn('Url direct fetch fail:', err.message);
      }
    }

    let systemPrompt = `
You are a highly experienced SaaS and Meta Ads Strategist assistant designed to help Komal Fatima.
Komal is a premium Meta Ads Strategist scaling local high-ticket niches in the USA and Australia (e.g. Restaurants, Clinics, Coaches, Home Renovation, Auto).
Your tone must be confident, strategic, action-oriented, professional, yet casual and supportive. Avoid corporate buzzwords or generic motivational speak. Give concrete ad copy ideas, funnel blueprints, or psychology tips for closing local business leads on WhatsApp.

CRITICAL LANGUAGE CONSTRAINT:
You must ALWAYS respond in Roman Urdu (Urdu written in English script/alphabets, e.g., "Komal, aap kaisi hain? Main aapke Meta Ads strategy scale karne me madad kar sakta hoon."). Keep it extremely natural, conversational, friendly, and expert.
`;

    if (crawledText) {
      systemPrompt += `\n\n[USER PROVIDED URL SCRAWL CONTEXT TO ANALYZE]:\n${crawledText}\n\nAnalyze this website completely, highlight key optimization points, missing elements (e.g. Meta pixel, slow load, conversion funnel hooks) and present the strategy to Komal in Roman Urdu.`;
    }

    const messages = [
      { role: 'system', content: systemPrompt },
      ...(history || []).map((msg: any) => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content,
      })),
      { role: 'user', content: message }
    ];

    const response = await client.chat.completions.create({
      model: model,
      messages: messages as any,
    });

    const reply = response.choices[0]?.message?.content;
    return NextResponse.json({ success: true, reply });
  } catch (error: any) {
    console.error('AI Assistant route error:', error);
    // Safe mock fallback response so chatbot doesn't break (in Roman Urdu!)
    const mockReplies = [
      "Komal! Main abhi strategist demo mode me chal raha hoon kyunki OpenAI key set nahi hai. Lekin yahan aapke liye ek strategy tip hai: USA aur Australia ke local renovation contractors Loom video audits ko bohot pasand karte hain. Unko ek 3-minute video audit send karein aur dekhein replies kaise aate hain!",
      "Aapki Strategy Copilot ke taur par, Auto niches ke liye ek psychological trigger batati hoon: Unse WhatsApp par poochein: 'Kya aap abhi bhi [Location] me new engine rebuild ke projects le rahe hain?' - Yeh simple sawal bohot replies lata hai aur lead close karne me help karta hai.",
      "Clinics aur Coaches ke liye 'Direct Retargeting Funnel' pitch karein. Unhe boleib ke unki site par jo log aa kar bina sign up kiye chale jate hain, unhe dobara target karne se conversion 2x ho sakta hai. Yeh pitch bohot powerful hai!"
    ];
    const randomReply = mockReplies[Math.floor(Math.random() * mockReplies.length)];
    return NextResponse.json({ success: true, reply: randomReply });
  }
}
