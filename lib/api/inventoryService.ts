import { InventoryItem, FoodBatch, LocationInfo } from '../types';
import { INITIAL_INVENTORY, INITIAL_FOOD_BATCHES, INITIAL_LOCATIONS } from '../mock/initialData';

let inventoryState: InventoryItem[] = [...INITIAL_INVENTORY];
let batchState: FoodBatch[] = [...INITIAL_FOOD_BATCHES];
let locationState: LocationInfo[] = [...INITIAL_LOCATIONS];

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export async function getInventory(filters?: { locationId?: string; search?: string; category?: string }): Promise<InventoryItem[]> {
  try {
    const params = new URLSearchParams();
    if (filters?.locationId) params.append('location_id', filters.locationId);
    if (filters?.category) params.append('category', filters.category);
    if (filters?.search) params.append('search', filters.search);

    const res = await fetch(`${API_BASE_URL}/inventory?${params.toString()}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        inventoryState = data;
        return data;
      }
    }
  } catch (err) {
    console.warn('Backend unavailable, falling back to local inventory state:', err);
  }

  let items = [...inventoryState];
  if (filters?.locationId && filters.locationId !== 'all') {
    items = items.filter(i => i.locationId === filters.locationId);
  }
  if (filters?.category && filters.category !== 'all') {
    items = items.filter(i => i.category.toLowerCase() === filters.category?.toLowerCase());
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    items = items.filter(i => i.sku.toLowerCase().includes(q) || i.batchId.toLowerCase().includes(q) || i.locationName.toLowerCase().includes(q));
  }
  return items;
}

export async function getBatchById(batchId: string): Promise<FoodBatch | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/batches/${batchId}`, { cache: 'no-store' });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn(`Backend fetch failed for batch ${batchId}:`, err);
  }

  const batch = batchState.find(b => b.batchId.toLowerCase() === batchId.toLowerCase());
  if (batch) return batch;

  const inv = inventoryState.find(i => i.batchId.toLowerCase() === batchId.toLowerCase());
  if (inv) {
    return {
      batchId: inv.batchId,
      sku: inv.sku,
      category: inv.category,
      origin: inv.origin,
      currentLocation: inv.locationName,
      quantity: inv.quantity,
      unit: inv.unit,
      productionDate: inv.productionDate,
      expiryDate: inv.expiryDate,
      remainingShelfLifeHours: inv.shelfLifeHours,
      currentValue: inv.quantity * inv.unitPrice,
      wastageProbability: inv.wastageRisk,
      demandVelocity: inv.demandPerDay,
      recommendedDestination: inv.recommendedAction,
      matchScore: 92
    };
  }
  return null;
}

export async function getLocations(): Promise<LocationInfo[]> {
  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${API_BASE_URL}/locations`, { cache: 'no-store', signal: controller.signal });
    clearTimeout(id);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        locationState = data;
        return data;
      }
    }
  } catch (err) {
    console.warn('Backend unavailable, falling back to local location state:', err);
  }
  return [...locationState];
}

export function updateMockInventoryState(updater: (prev: InventoryItem[]) => InventoryItem[]) {
  inventoryState = updater(inventoryState);
}

export function updateMockLocationState(updater: (prev: LocationInfo[]) => LocationInfo[]) {
  locationState = updater(locationState);
}
