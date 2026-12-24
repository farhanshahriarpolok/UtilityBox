export type ToolCategory = 'image' | 'text' | 'developer' | 'converter' | 'productivity';

export interface ToolDefinition {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: ToolCategory;
  status: 'planned' | 'ready';
}
