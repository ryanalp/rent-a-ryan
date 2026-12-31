'use client';

import {
  BookOpen,
  Brain,
  CakeSlice,
  ChefHat,
  Film,
  GraduationCap,
  Hand,
  MessageSquare,
  Mountain,
  Utensils,
} from 'lucide-react';
import type { QuestIconName } from '@/lib/data';

interface QuestIconProps {
  name: QuestIconName;
  className?: string;
}

export function QuestIcon({ name, className = 'w-6 h-6 text-light-primary' }: QuestIconProps) {
  switch (name) {
    case 'hand':
      return <Hand className={className} aria-hidden="true" />;
    case 'cake':
      return <CakeSlice className={className} aria-hidden="true" />;
    case 'utensils':
      return <Utensils className={className} aria-hidden="true" />;
    case 'film':
      return <Film className={className} aria-hidden="true" />;
    case 'chef':
      return <ChefHat className={className} aria-hidden="true" />;
    case 'message':
      return <MessageSquare className={className} aria-hidden="true" />;
    case 'brain':
      return <Brain className={className} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'graduation':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'mountain':
      return <Mountain className={className} aria-hidden="true" />;
    default:
      return <Hand className={className} aria-hidden="true" />;
  }
}
