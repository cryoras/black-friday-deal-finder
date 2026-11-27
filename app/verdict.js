export const VERDICTS = {
  'TRUE LOW': { rank: 0, className: 'low', color: '#C1272D', description: 'A named source reports a lowest-ever or lowest-of-2026 price. Read its scope in the evidence.' },
  'STRONG DEAL': { rank: 1, className: 'strong', color: '#1E6B3A', description: 'At least 40% below the stated reference price. This alone does not establish a historical low.' },
  'SOLID DEAL': { rank: 2, className: 'solid', color: '#B7791F', description: '25–39% below the stated reference price; price history has not been independently established.' },
  'ROUTINE SALE': { rank: 3, className: 'routine', color: '#655E55', description: 'Less than 25% below the reference price. A modest saving, without a lowest-price claim.' },
};
export const percentOff = deal => Math.round(100 * (deal.was - deal.price) / deal.was);
export const savings = deal => Math.round((deal.was - deal.price) * 100) / 100;
export const usd = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2, minimumFractionDigits: value % 1 ? 2 : 0 }).format(value);
export function checkedTime(iso) {
  const date = new Date(iso);
  const time = zone => date.toLocaleTimeString('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit' });
  return `27 Nov 2026, ${time('Asia/Jakarta')} WIB (${time('UTC')} UTC)`;
}
