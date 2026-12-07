const money = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });
const moneyPrecise = new Intl.NumberFormat('en-CA', {
	style: 'currency',
	currency: 'CAD',
	minimumFractionDigits: 2,
	maximumFractionDigits: 4
});
const number = new Intl.NumberFormat('en-CA');
const pct = new Intl.NumberFormat('en-CA', { style: 'percent', maximumFractionDigits: 1 });

export const fmtMoney = (v) => money.format(Number(v ?? 0));
export const fmtMoneyPrecise = (v) => moneyPrecise.format(Number(v ?? 0));
export const fmtNumber = (v) => number.format(Number(v ?? 0));
export const fmtPct = (v) => pct.format(Number.isFinite(v) ? v : 0);

export function fmtDate(v) {
	if (!v) return '—';
	const d = new Date(`${String(v).slice(0, 10)}T12:00:00`);
	return d.toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' });
}

/** "202610" -> "Oct 2026" */
export function fmtPeriod(p) {
	if (!/^\d{6}$/.test(p ?? '')) return p ?? '';
	const d = new Date(Number(p.slice(0, 4)), Number(p.slice(4)) - 1, 1);
	return d.toLocaleDateString('en-CA', { year: 'numeric', month: 'short' });
}

/** Title-case an UPPERCASE label for display; leave mixed case alone. */
export function nice(label) {
	if (!label || label !== label.toUpperCase() || label.length <= 4) return label;
	return label.toLowerCase().replace(/(^|[\s(\-/+])(\p{L})/gu, (_, p, c) => p + c.toUpperCase());
}
