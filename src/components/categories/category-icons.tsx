import { createElement, type ComponentProps } from "react";
import {
  Baby,
  BookOpen,
  Building2,
  CarFront,
  Cpu,
  Dumbbell,
  FolderOpen,
  Lamp,
  Laptop,
  PackageOpen,
  Shirt,
  Smartphone,
  Sofa,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  electronics: Cpu,
  "mobile-phones": Smartphone,
  "computers-accessories": Laptop,
  vehicles: CarFront,
  property: Building2,
  "fashion-clothing": Shirt,
  "home-living": Lamp,
  furniture: Sofa,
  "books-education": BookOpen,
  "sports-fitness": Dumbbell,
  "beauty-health": Sparkles,
  "baby-kids": Baby,
  other: PackageOpen,
};

/** Maps a category slug to its Lucide icon, with a safe generic fallback. */
export function getCategoryIcon(slug: string): LucideIcon {
  return CATEGORY_ICONS[slug.trim().toLowerCase()] ?? FolderOpen;
}

type CategoryGlyphProps = ComponentProps<typeof FolderOpen> & { slug: string };

/**
 * Renders the mapped icon from a stable component reference. Kept as a
 * dedicated component so callers never create a component during render.
 */
export function CategoryGlyph({ slug, ...iconProps }: CategoryGlyphProps) {
  return createElement(getCategoryIcon(slug), iconProps);
}
