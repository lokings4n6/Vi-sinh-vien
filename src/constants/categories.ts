import {
  BookOpen,
  Coffee,
  Fuel,
  Gamepad2,
  Heart,
  Home,
  Package,
  Shirt,
  ShoppingBag,
  Tag,
  Utensils,
  type LucideIcon,
} from 'lucide-react';
import type {
  CategoryId,
  CustomCategory,
  CustomCategoryIconKey,
  DefaultCategoryId,
} from '../types/expense';

export interface CategoryConfig {
  id: CategoryId;
  label: string;
  shortLabel: string;
  color: string;
  softBg: string;
  textColor: string;
  icon: LucideIcon;
  placeholder: string;
  isCustom?: boolean;
}

export const DEFAULT_CATEGORIES: CategoryConfig[] = [
  {
    id: 'food',
    label: 'Ăn uống',
    shortLabel: 'Ăn uống',
    color: '#EA580C',
    softBg: 'bg-orange-50',
    textColor: 'text-orange-700',
    icon: Utensils,
    placeholder: 'VD: Cơm tấm, bún bò...',
  },
  {
    id: 'transport',
    label: 'Đi lại/Xăng xe',
    shortLabel: 'Đi lại',
    color: '#2563EB',
    softBg: 'bg-blue-50',
    textColor: 'text-blue-700',
    icon: Fuel,
    placeholder: 'VD: Đổ xăng, gửi xe, Grab...',
  },
  {
    id: 'drinks',
    label: 'Cà phê/Trà sữa',
    shortLabel: 'Trà sữa',
    color: '#DB2777',
    softBg: 'bg-pink-50',
    textColor: 'text-pink-700',
    icon: Coffee,
    placeholder: 'VD: Trà sữa, bạc xỉu...',
  },
  {
    id: 'study',
    label: 'Học tập',
    shortLabel: 'Học tập',
    color: '#0D9488',
    softBg: 'bg-teal-50',
    textColor: 'text-teal-700',
    icon: BookOpen,
    placeholder: 'VD: Photo tài liệu, giáo trình...',
  },
  {
    id: 'other',
    label: 'Khác',
    shortLabel: 'Khác',
    color: '#64748B',
    softBg: 'bg-slate-100',
    textColor: 'text-slate-700',
    icon: Package,
    placeholder: 'VD: Cắt tóc, đồ dùng trọ...',
  },
];

export const CATEGORIES = DEFAULT_CATEGORIES;

export const DEFAULT_CATEGORY_MAP: Record<DefaultCategoryId, CategoryConfig> =
  DEFAULT_CATEGORIES.reduce(
    (acc, item) => {
      acc[item.id as DefaultCategoryId] = item;
      return acc;
    },
    {} as Record<DefaultCategoryId, CategoryConfig>,
  );

export const CUSTOM_CATEGORY_ICONS: Record<
  CustomCategoryIconKey,
  { icon: LucideIcon; label: string }
> = {
  tag: { icon: Tag, label: 'Thẻ chung' },
  home: { icon: Home, label: 'Nhà trọ' },
  shopping: { icon: ShoppingBag, label: 'Mua sắm' },
  entertainment: { icon: Gamepad2, label: 'Giải trí' },
  health: { icon: Heart, label: 'Sức khỏe' },
  clothing: { icon: Shirt, label: 'Quần áo' },
};

export const CUSTOM_CATEGORY_COLORS = [
  { hex: '#7C3AED', label: 'Tím' },
  { hex: '#0284C7', label: 'Xanh biển' },
  { hex: '#16A34A', label: 'Xanh lá' },
  { hex: '#D97706', label: 'Vàng cam' },
  { hex: '#E11D48', label: 'Đỏ hồng' },
  { hex: '#4F46E5', label: 'Chàm' },
] as const;

export function buildAllCategories(
  customCategories: CustomCategory[],
): CategoryConfig[] {
  const customConfigs: CategoryConfig[] = customCategories.map((item) => {
    const iconEntry =
      CUSTOM_CATEGORY_ICONS[item.iconKey] ?? CUSTOM_CATEGORY_ICONS.tag;
    return {
      id: item.id,
      label: item.label,
      shortLabel: item.label,
      color: item.color,
      softBg: 'bg-slate-100',
      textColor: 'text-slate-700',
      icon: iconEntry.icon,
      placeholder: `VD: Chi tiêu cho ${item.label.toLowerCase()}...`,
      isCustom: true,
    };
  });

  return [...DEFAULT_CATEGORIES, ...customConfigs];
}

export function buildCategoryMap(
  categories: CategoryConfig[],
): Record<CategoryId, CategoryConfig> {
  return categories.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<CategoryId, CategoryConfig>,
  );
}

export const DEFAULT_MONTHLY_BUDGET = 3_000_000;

export const BUDGET_PRESETS = [2_000_000, 3_000_000, 4_000_000, 5_000_000];

export const QUICK_EXPENSE_AMOUNTS = [25_000, 35_000, 50_000, 100_000];
