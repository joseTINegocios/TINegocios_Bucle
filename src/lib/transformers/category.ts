import type { ApiCategory } from '@/lib/types/api-types';

export function transformCategory(apiCat: ApiCategory) {
  return { id: apiCat._id, name: apiCat.name, icon: apiCat.icon };
}