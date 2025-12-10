import { Bar } from '../types';

function generateCandles(count: number): Bar[] {
  const candles: Bar[] = [];
  let price = 1000;
  let time = Math.floor(Date.now() / 1000) - count * 3600;

  for (let i = 0; i < count; i++) {
    const o = price;
    const c = price + (Math.random() - 0.5) * 50;
    const h = Math.max(o, c) + Math.random() * 10;
    const l = Math.min(o, c) - Math.random() * 10;
    const v = Math.random() * 1000;
    
    candles.push({ o, c, h, l, v, t: time });
    
    price = c;
    time += 3600;
  }
  return candles;
}

export const FAKE_CANDLES = generateCandles(100);
