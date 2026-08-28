import { PricingRecommendation } from '../types';
import { INITIAL_PRICING } from '../mock/initialData';

let pricingState: PricingRecommendation[] = [...INITIAL_PRICING];
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export async function getPricingRecommendations(): Promise<PricingRecommendation[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/pricing/recommendations`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        pricingState = data;
        return data;
      }
    }
  } catch (err) {
    console.warn('Backend pricing recommendations unavailable:', err);
  }
  return [...pricingState];
}

export async function simulateDiscount(batchId: string, markdownPct: number): Promise<PricingRecommendation> {
  try {
    const params = new URLSearchParams({ batch_id: batchId, markdown_pct: markdownPct.toString() });
    const res = await fetch(`${API_BASE_URL}/pricing/simulate?${params.toString()}`, {
      method: 'POST'
    });
    if (res.ok) {
      const data = await res.json();
      const rec = pricingState.find(p => p.batchId === batchId) || pricingState[0];
      return {
        ...rec,
        recommendedMarkdownPct: data.recommendedMarkdownPct || markdownPct,
        recommendedPrice: data.recommendedPrice,
        expectedSellThroughPct: data.expectedSellThroughPct,
        expectedWasteWithDiscount: data.expectedWasteWithDiscount,
        expectedRevenueRecovered: data.expectedRevenueRecovered,
        priceElasticityData: data.priceElasticityData || rec.priceElasticityData
      };
    }
  } catch (err) {
    console.warn('Backend pricing simulation failed:', err);
  }

  const rec = pricingState.find(p => p.batchId === batchId) || pricingState[0];
  const newPrice = Math.round(rec.currentPrice * (1 - markdownPct / 100));
  const newSellThrough = Math.min(99, Math.round(40 + markdownPct * 2.1));
  const wasteWithDisc = Math.max(10, Math.round(rec.inventoryUnits * (1 - newSellThrough / 100)));
  const revRecovered = Math.round((rec.inventoryUnits - wasteWithDisc) * newPrice);

  return {
    ...rec,
    recommendedMarkdownPct: markdownPct,
    recommendedPrice: newPrice,
    expectedSellThroughPct: newSellThrough,
    expectedWasteWithDiscount: wasteWithDisc,
    expectedRevenueRecovered: revRecovered
  };
}
