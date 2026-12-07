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

/** Words that stay in capitals when a label is title-cased (societies, networks, leagues…). */
const KEEP_UPPER = new Set([
	// Collecting societies
	'ASCAP', 'BMI', 'SESAC', 'SOCAN', 'SUISA', 'PRS', 'SIAE', 'GEMA', 'SACEM', 'SABAM', 'SGAE',
	'STIM', 'TONO', 'KODA', 'TEOSTO', 'BUMA', 'STEMRA', 'AKM', 'IMRO', 'APRA', 'AMCOS',
	'JASRAC', 'KOMCA', 'SAMRO', 'ACUM', 'ARTISJUS', 'OSA', 'ZAIKS', 'SAYCO', 'SADAIC', 'ECAD',
	// Networks, channels, leagues
	'ABC', 'BBC', 'CBC', 'CBS', 'CNN', 'CTV', 'ESPN', 'FX', 'HBO', 'HGTV', 'ITV', 'MTV', 'NBC',
	'PBS', 'TLC', 'TSN', 'NFL', 'NBA', 'NHL', 'MLB', 'MLS', 'UFC', 'WWE',
	// Other
	'TV', 'USA', 'UK', 'DVD', 'VOD', 'SVOD', 'AVOD', 'II', 'III', 'IV'
]);
/** Run-together words written out in full. */
const SPECIAL = { CBSTV: 'CBS TV' };
/** Short words kept lower case unless they start the label. */
const SMALL = new Set(['a', 'an', 'and', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'vs']);

/** Title-case an UPPERCASE label for display, keeping acronyms; leave mixed case alone. */
export function nice(label) {
	if (!label || label !== label.toUpperCase() || label.length <= 4) return label;
	let first = true;
	return label.replace(/[\p{L}\p{N}'’]+/gu, (word) => {
		const isFirst = first;
		first = false;
		const upper = word.toUpperCase();
		if (SPECIAL[upper]) return SPECIAL[upper];
		if (KEEP_UPPER.has(upper) || /\d/.test(word)) return upper; // acronyms, codes like D2ML
		const lower = word.toLowerCase();
		if (!isFirst && SMALL.has(lower)) return lower;
		return lower.charAt(0).toUpperCase() + lower.slice(1);
	});
}
