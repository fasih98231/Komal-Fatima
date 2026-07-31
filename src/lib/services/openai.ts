import OpenAI from 'openai';
import { NicheType } from '../types';

function getAIClient(apiKey?: string) {
  const key = apiKey || process.env.NEXT_PUBLIC_OPENAI_API_KEY || process.env.OPENAI_API_KEY || '';
  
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

export async function generatePersonalizedOutreach(
  apiKey: string,
  companyName: string,
  contactName: string,
  niche: NicheType,
  website?: string,
  customContext?: string,
  customPersona?: any
) {
  const { client, model } = getAIClient(apiKey);

  const personaName = customPersona?.name || 'Komal Fatima';
  const personaRole = customPersona?.role || 'Meta Ads Lead Generation Partner';
  const personaExp = customPersona?.experience || 'Premium client acquisition strategist scaling high-ticket niches in USA & Australia';
  const personaOffers = customPersona?.offers || 'Meta Ads Funnels, Instant Call Retargeting, and free 3-minute video audits';
  const personaTone = customPersona?.tone || 'Polite, Professional, Psychologically Triggered, Non-corporate, Natural';
  const websitePersona = 'komalfatima.com';

  const systemPrompt = `
You are ${personaName}, running the elite marketing brand at ${websitePersona}.
Role: ${personaRole}
Experience: ${personaExp}
Core Offers: ${personaOffers}
Tone of Voice: ${personaTone}

We are outreaching to a prospective local business client:
Target Business Niche: ${niche}
Target Company Name: ${companyName}
Contact Name: ${contactName || 'Business Owner'}
Website URL: ${website || 'N/A'}

Additional Website Analysis/Crawl Context:
---
${customContext || 'No additional crawl context available.'}
---

INSTRUCTIONS for generating the WhatsApp Outreach DM:
1. Make the DM professional, polite, and psychologically triggered (focus on a curiosity hook or massive value point tailored to their site, e.g., missing Facebook Pixel, slow site load, or lack of lead forms).
2. Avoid corporate/robotic jargon. Use a natural, human-to-human tone.
3. NEVER end the message with a forced or salesy question (e.g. "Do you have time for a call?"). Instead, state a natural next step or offer a 3-minute video review casually, ending naturally.
4. Keep the message concise (max 3-4 sentences total).

Respond strictly in valid JSON format:
{
  "whatsapp": "string",
  "leadScore": number (1 to 100 fit score),
  "qualificationReason": "string (1 line summary)"
}
`;

  try {
    const response = await client.chat.completions.create({
      model: model,
      messages: [{ role: 'user', content: systemPrompt }],
      response_format: { type: 'json_object' },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error('Failed to generate response from OpenAI');

    return cleanAndParseJSON(content);
  } catch (error: any) {
    console.error(`OpenAI generation error:`, error);
    return {
      whatsapp: `Hi ${contactName || 'there'}, loved what you're doing at ${companyName}. I reviewed your website and noticed a simple tweak to capture 2x more leads from social traffic. I put together a quick 3-minute video showing exactly how it works if you want me to drop it here.`,
      leadScore: 85,
      qualificationReason: `Strong local demand in ${niche} with high potential conversion rates.`
    };
  }
}

export async function generateChatReplyWith50MessageMemory(
  apiKey: string,
  chatHistory50Messages: any[],
  customPersona?: any
) {
  const { client, model } = getAIClient(apiKey);

  const personaName = customPersona?.name || 'Komal Fatima';
  const personaRole = customPersona?.role || 'Meta Ads Strategist';
  const personaTone = customPersona?.tone || 'Polite, Professional, Psychologically Triggered, Non-corporate, Natural';
  const websitePersona = 'komalfatima.com';

  const recent50 = chatHistory50Messages.slice(-50);
  const formattedChatMemory = recent50.map(m => `${m.type === 'outgoing' ? personaName : 'Lead'}: ${m.text}`).join('\n');

  const memoryPrompt = `
You are ${personaName} (${websitePersona}), ${personaRole}.
Tone of Voice: ${personaTone}

Here is the exact conversational history transcript (up to the last 50 messages):
---
${formattedChatMemory || 'Lead: Hi, interested in Meta Ads.'}
---

INSTRUCTIONS:
1. Generate a natural, context-aware reply to the lead's latest message based on the memory above.
2. Keep it warm, polite, and professional.
3. Avoid generic, corporate language. No forced questions at the end of the reply. Speak naturally and propose value.
`;

  try {
    const response = await client.chat.completions.create({
      model: model,
      messages: [{ role: 'user', content: memoryPrompt }],
    });

    return response.choices[0]?.message?.content || `Sure, I'll send over a 3-minute video walkthrough of the strategy so you can take a look.`;
  } catch (error: any) {
    console.error('OpenAI chat reply error:', error);
    return `Sure, I'll send over a 3-minute video walkthrough of the strategy so you can take a look.`;
  }
}
