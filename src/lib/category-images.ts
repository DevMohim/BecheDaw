// Single source of truth for category card images stored in
// `public/images/categories/`. Every seeded category slug maps to the exact
// file committed to the repo so production never has to guess extensions.
const CATEGORY_IMAGE_FILES: Record<string, string> = {
  "baby-kids": "baby-kids.jpg",
  "beauty-health": "beauty-health.jpg",
  "books-education": "books-education.jpg",
  "computers-accessories": "computers-accessories.jpg",
  electronics: "electronics.jpg",
  "fashion-clothing": "fashion-clothing.jpg",
  furniture: "furniture.jpg",
  "home-living": "home-living.jpg",
  kitchen: "kitchen.jpg",
  "mobile-phones": "mobile-phones.jpg",
  other: "other.jpg",
  property: "property.jpg",
  "sports-fitness": "sports-fitness.jpg",
  vehicles: "vehicles.jpg",
};

export function getCategoryImage(slug: string): string | null {
  const file = CATEGORY_IMAGE_FILES[slug];
  return file ? `/images/categories/${file}` : null;
}
