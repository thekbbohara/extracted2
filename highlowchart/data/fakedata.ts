import { ChartData } from '../types/chartTypes';

const now = Math.floor(Date.now() / 1000);
const hour = 3600;

export const FAKE_DATA: ChartData[] = [
  { x: now - 24 * hour, y: 150.25 },
  { x: now - 23 * hour, y: 152.10 },
  { x: now - 22 * hour, y: 151.50 },
  { x: now - 21 * hour, y: 153.00 },
  { x: now - 20 * hour, y: 155.20 },
  { x: now - 19 * hour, y: 154.80 },
  { x: now - 18 * hour, y: 156.10 },
  { x: now - 17 * hour, y: 157.50 },
  { x: now - 16 * hour, y: 156.90 },
  { x: now - 15 * hour, y: 158.20 },
  { x: now - 14 * hour, y: 159.00 },
  { x: now - 13 * hour, y: 158.50 },
  { x: now - 12 * hour, y: 160.10 },
  { x: now - 11 * hour, y: 162.30 },
  { x: now - 10 * hour, y: 161.80 },
  { x: now - 9 * hour, y: 163.50 },
  { x: now - 8 * hour, y: 162.90 },
  { x: now - 7 * hour, y: 164.20 },
  { x: now - 6 * hour, y: 163.80 },
  { x: now - 5 * hour, y: 165.50 },
  { x: now - 4 * hour, y: 166.10 },
  { x: now - 3 * hour, y: 164.90 },
  { x: now - 2 * hour, y: 163.50 },
  { x: now - 1 * hour, y: 162.00 },
  { x: now, y: 161.50 },
];
