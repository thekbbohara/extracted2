export function addCommasToNumber(x: string | number): string {
  'worklet';
  const parts = x.toString().split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.join('.');
}

export function abbreviateNumberWorklet(number: number, decimals = 2, form: 'short' | 'long' = 'short', upper = false): string {
  'worklet';
  if (number === 0) return '0';
  
  const k = 1000;
  const sizes = [' ', 'k', 'm', 'b', 't'];
  const i = Math.floor(Math.log(Math.abs(number)) / Math.log(k));
  
  if (i === 0) return number.toFixed(decimals);

  const result = parseFloat((number / Math.pow(k, i)).toFixed(decimals));
  const suffix = sizes[i] ? sizes[i] : '';

  return `${result}${upper ? suffix.toUpperCase() : suffix}`;
}

export function formatTimestamp(timestamp: number, options?: { case?: 'uppercase' | 'lowercase'; useTodayYesterday?: boolean }): string {
  'worklet';
  // Simplified version, not handling Today/Yesterday logic to keep it dependency-free for now
  const date = new Date(timestamp * 1000);
  const str = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return options?.case === 'uppercase' ? str.toUpperCase() : str;
}
