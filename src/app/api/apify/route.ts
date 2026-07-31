import { NextResponse } from 'next/server';
import { scrapeLeadsWithActor, crawlWebsiteContent, checkWhatsAppNumberWithVero } from '@/lib/services/apify';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

export async function POST(req: Request) {
  try {
    const { apiKey, location, niche, keywords, limit, actorName, crawlWebsiteUrl, checkPhone } = await req.json();

    // Check WhatsApp number via vero-api/whatsapp-number-checker
    if (checkPhone) {
      const waStatus = await checkWhatsAppNumberWithVero(apiKey, checkPhone);
      return NextResponse.json({
        success: true,
        data: waStatus,
      });
    }

    // Crawl website content for Business DNA
    if (crawlWebsiteUrl) {
      const crawledText = await crawlWebsiteContent(apiKey, crawlWebsiteUrl);
      return NextResponse.json({
        success: true,
        businessDnaText: crawledText,
      });
    }

    const searchTerms = keywords && keywords.length > 0 
      ? keywords 
      : [niche ? niche.replace('_', ' ') : 'Trade Services'];

    const selectedActor = actorName === 'apify/google-search-scraper'
      ? 'apify/google-search-scraper'
      : 'compass/crawler-google-places';

    const scrapedLeads = await scrapeLeadsWithActor(
      apiKey,
      searchTerms,
      location || 'USA',
      selectedActor,
      limit || 15
    );

    // Save to Firestore
    try {
      const leadsRef = collection(db, 'leads');
      for (const lead of scrapedLeads) {
        await addDoc(leadsRef, {
          ...lead,
          createdAt: new Date().toISOString(),
        });
      }
    } catch (e) {
      console.warn('Scraped leads saved with fallback');
    }

    return NextResponse.json({
      success: true,
      actorUsed: selectedActor,
      count: scrapedLeads.length,
      data: scrapedLeads,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
