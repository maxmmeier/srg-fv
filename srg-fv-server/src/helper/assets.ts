import path from 'path';

// Both src/ (development) and out/ (production) are next to src/assets
export function assetPath(name: string): string {
  return path.join(__dirname, '../../src/assets', name);
}
