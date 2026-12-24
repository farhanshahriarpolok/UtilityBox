import {
  ArrowLeftRight,
  Braces,
  Calculator,
  Calendar,
  Code2,
  FileText,
  Image,
  Keyboard,
  Maximize2,
  Minimize2,
  QrCode,
  Zap,
} from 'lucide-react';
import type { ToolCategory, ToolCategoryId, ToolDefinition } from '@/types/tool';

export const TOOL_CATEGORIES: readonly ToolCategory[] = [
  {
    id: 'image',
    label: 'Image Tools',
    description: 'Compress and resize images directly in your browser without uploading files.',
    icon: Image,
  },
  {
    id: 'calculator-converter',
    label: 'Calculator & Converter',
    description: 'Quickly calculate dates and convert everyday measurement units.',
    icon: Calculator,
  },
  {
    id: 'qr-text',
    label: 'QR & Text Tools',
    description: 'Generate scannable QR codes and analyze text metrics cleanly.',
    icon: QrCode,
  },
  {
    id: 'developer',
    label: 'Developer Tools',
    description: 'Format, validate, and inspect structured developer data.',
    icon: Code2,
  },
  {
    id: 'productivity',
    label: 'Productivity Tools',
    description: 'Focused utilities to measure and improve everyday workflow speed.',
    icon: Zap,
  },
] as const;

export const TOOLS: readonly ToolDefinition[] = [
  {
    id: 'image-compressor',
    slug: 'image-compressor',
    name: 'Image Compressor',
    description: 'Reduce image file size in your browser while balancing visual quality.',
    category: 'image',
    icon: Minimize2,
    status: 'planned',
  },
  {
    id: 'image-resizer',
    slug: 'image-resizer',
    name: 'Image Resizer',
    description: 'Resize images to exact pixel dimensions or aspect ratios client-side.',
    category: 'image',
    icon: Maximize2,
    status: 'planned',
  },
  {
    id: 'qr-generator',
    slug: 'qr-generator',
    name: 'QR Code Generator',
    description: 'Create downloadable QR codes for URLs, text, and quick sharing.',
    category: 'qr-text',
    icon: QrCode,
    status: 'planned',
  },
  {
    id: 'word-counter',
    slug: 'word-counter',
    name: 'Word Counter',
    description: 'Count words, characters, sentences, and reading time in real time.',
    category: 'qr-text',
    icon: FileText,
    status: 'planned',
  },
  {
    id: 'json-formatter',
    slug: 'json-formatter',
    name: 'JSON Formatter',
    description: 'Format, minify, and validate JSON payloads with clear syntax feedback.',
    category: 'developer',
    icon: Braces,
    status: 'planned',
  },
  {
    id: 'age-calculator',
    slug: 'age-calculator',
    name: 'Age Calculator',
    description: 'Calculate exact age in years, months, and days from any birth date.',
    category: 'calculator-converter',
    icon: Calendar,
    status: 'planned',
  },
  {
    id: 'unit-converter',
    slug: 'unit-converter',
    name: 'Unit Converter',
    description: 'Convert length, weight, temperature, and common measurement units.',
    category: 'calculator-converter',
    icon: ArrowLeftRight,
    status: 'planned',
  },
  {
    id: 'typing-speed-test',
    slug: 'typing-speed-test',
    name: 'Typing Speed Test',
    description: 'Measure typing speed in WPM and accuracy with clean timed passages.',
    category: 'productivity',
    icon: Keyboard,
    status: 'planned',
  },
] as const;

export function getCategoryById(id: ToolCategoryId): ToolCategory | undefined {
  return TOOL_CATEGORIES.find((category) => category.id === id);
}

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}

export function getToolsByCategory(category: ToolCategoryId): ToolDefinition[] {
  return TOOLS.filter((tool) => tool.category === category);
}

export function isValidCategoryId(value: string): value is ToolCategoryId {
  return TOOL_CATEGORIES.some((category) => category.id === value);
}

export function filterTools(
  query: string,
  category: ToolCategoryId | 'all',
): ToolDefinition[] {
  const normalizedQuery = query.trim().toLowerCase();

  return TOOLS.filter((tool) => {
    const matchesCategory = category === 'all' || tool.category === category;
    if (!matchesCategory) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      tool.name.toLowerCase().includes(normalizedQuery) ||
      tool.description.toLowerCase().includes(normalizedQuery)
    );
  });
}
