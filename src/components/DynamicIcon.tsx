import {
  Briefcase,
  Car,
  Circle,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  Home,
  Target,
  TrendingUp,
  Utensils,
  Wallet,
  Landmark,
  CreditCard,
  PiggyBank,
  LineChart,
  Sparkles,
  Plane,
  Gift,
  ShoppingBag,
  Zap,
  type LucideProps,
} from 'lucide-react';
import type { ComponentType } from 'react';

const icons: Record<string, ComponentType<LucideProps>> = {
  Briefcase,
  Car,
  Circle,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  Home,
  Target,
  TrendingUp,
  Utensils,
  Wallet,
  Landmark,
  CreditCard,
  PiggyBank,
  LineChart,
  Sparkles,
  Plane,
  Gift,
  ShoppingBag,
  Zap,
};

export const ICON_NAMES = Object.keys(icons);

export function DynamicIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = icons[name] ?? Circle;
  return <Icon {...props} />;
}
