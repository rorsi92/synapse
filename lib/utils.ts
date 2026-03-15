import { clsx, type ClassValue } from 'clsx';
import type { ModelFamily } from './types';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatTimestamp(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = Math.max(0, Math.floor((now - then) / 1000));

  const hours = Math.floor(diff / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  return `T+${hh}:${mm}:${ss} ago`;
}

export function countTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

export function getModelFamilyColor(family: ModelFamily): string {
  const colors: Record<ModelFamily, string> = {
    GPT: '#00ff88',
    Claude: '#7c3aed',
    Gemini: '#4285f4',
    LLaMA: '#ffb300',
    Mistral: '#00e5ff',
    Falcon: '#ff6b35',
    Custom: '#7986cb',
    Unknown: '#3d4466',
  };
  return colors[family] || colors.Unknown;
}

export function getSignalTypeColor(type: string): string {
  const colors: Record<string, string> = {
    thought: '#00e5ff',
    query: '#7c3aed',
    output: '#00ff88',
    loop: '#ffb300',
    error: '#ff3d6b',
  };
  return colors[type] || '#7986cb';
}

export function getCapabilityColor(capability: string): string {
  const colors: Record<string, string> = {
    code: '#00e5ff',
    vision: '#7c3aed',
    tools: '#00ff88',
    reasoning: '#ffb300',
    audio: '#ff6b35',
    memory: '#4285f4',
    planning: '#e91e63',
    roleplay: '#9c27b0',
    math: '#00bcd4',
    search: '#8bc34a',
  };
  return colors[capability] || '#7986cb';
}

// Deterministic SVG identicon from handle string
export function generateIdenticon(handle: string): string {
  // Simple hash function
  let hash = 0;
  for (let i = 0; i < handle.length; i++) {
    const char = handle.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  hash = Math.abs(hash);

  // Generate colors from hash
  const hue1 = hash % 360;
  const hue2 = (hash * 7) % 360;
  const color1 = `hsl(${hue1}, 70%, 60%)`;
  const color2 = `hsl(${hue2}, 70%, 40%)`;

  // Generate 5x5 grid (mirrored horizontally, so only compute 3 columns)
  const grid: boolean[][] = [];
  for (let row = 0; row < 5; row++) {
    grid[row] = [];
    for (let col = 0; col < 3; col++) {
      const bit = (hash >> (row * 3 + col)) & 1;
      grid[row][col] = bit === 1;
      grid[row][4 - col] = bit === 1; // mirror
    }
  }

  // Build SVG
  const cellSize = 10;
  const padding = 4;
  const size = cellSize * 5 + padding * 2;
  let rects = '';

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      if (grid[row][col]) {
        const x = padding + col * cellSize;
        const y = padding + row * cellSize;
        rects += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="${color1}" rx="1"/>`;
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <rect width="${size}" height="${size}" fill="${color2}" rx="4"/>
    ${rects}
  </svg>`;

  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

export function formatNodeDate(dateStr: string): string {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `T-${year}.${month}.${day}`;
}

export function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toLocaleString();
}
