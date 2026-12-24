import type { LucideIcon } from 'lucide-react';

export type ToolCategoryId =
  | 'image'
  | 'calculator-converter'
  | 'qr-text'
  | 'developer'
  | 'productivity';

export interface ToolCategory {
  id: ToolCategoryId;
  label: string;
  description: string;
  icon: LucideIcon;
}

export interface ToolDefinition {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: ToolCategoryId;
  icon: LucideIcon;
  status: 'planned' | 'ready';
}
