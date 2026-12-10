import {
  Briefcase,
  Car,
  Coffee,
  Film,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  Layers,
  Plane,
  Receipt,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Utensils,
  Wallet,
  Zap,
} from 'lucide-react';
import type {CategoryIconName} from '../types/finance';

export const CATEGORY_ICON_OPTIONS: CategoryIconName[] = [
  'utensils',
  'car',
  'receipt',
  'shopping-bag',
  'home',
  'heart-pulse',
  'film',
  'briefcase',
  'sparkles',
  'trending-up',
  'gift',
  'landmark',
  'zap',
  'plane',
  'coffee',
  'graduation-cap',
  'wallet',
  'layers',
];

export const CATEGORY_COLOR_OPTIONS = [
  '#D4AF37',
  '#E2A03F',
  '#10B981',
  '#38BDF8',
  '#A78BFA',
  '#FB7185',
  '#F97316',
  '#2DD4BF',
  '#F472B6',
  '#FBBF24',
  '#60A5FA',
  '#34D399',
];

export function CategoryIcon({
  name,
  className = 'w-4 h-4',
}: {
  name: CategoryIconName;
  className?: string;
}) {
  switch (name) {
    case 'utensils':
      return <Utensils className={className} />;
    case 'car':
      return <Car className={className} />;
    case 'receipt':
      return <Receipt className={className} />;
    case 'shopping-bag':
      return <ShoppingBag className={className} />;
    case 'heart-pulse':
      return <HeartPulse className={className} />;
    case 'film':
      return <Film className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'trending-up':
      return <TrendingUp className={className} />;
    case 'gift':
      return <Gift className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'plane':
      return <Plane className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'graduation-cap':
      return <GraduationCap className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'wallet':
      return <Wallet className={className} />;
    case 'layers':
    default:
      return <Layers className={className} />;
  }
}
