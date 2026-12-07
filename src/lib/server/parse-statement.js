import Papa from 'papaparse';

/** Columns that must be present for a file to be treated as a SOCAN statement. */
const REQUIRED_COLUMNS = ['PaymentRunCode', 'WorkTitle', 'NetAmount', 'DistributionType'];

/** Uppercase, trim, collapse spaces. Empty string becomes null. */
export function clean(value) {
	if (value === undefined || value === null) return null;
	const v = String(value).trim().replace(/\s+/g, ' ');
	return v === '' ? null : v;
}

/** Key used to match a work by title across statements ("Human Spirit" = "HUMAN SPIRIT"). */
export function titleKey(title) {
	return (clean(title) ?? '')
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toUpperCase()
		.replace(/[^A-Z0-9 ]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

/** "HUMAN SPIRIT" -> "Human Spirit". Leaves mixed-case titles alone. */
export function displayTitle(title) {
	const t = clean(title) ?? 'Untitled';
	if (t !== t.toUpperCase()) return t;
	return t
		.split(' ')
		.map((w) => (/\d/.test(w) ? w : w.toLowerCase().replace(/(^|[(\-/])(\p{L})/gu, (_, p, c) => p + c.toUpperCase())))
		.join(' ');
}

function upper(value) {
	const v = clean(value);
	return v ? v.toUpperCase() : null;
}

function num(value) {
	const v = clean(value);
	if (v === null) return null;
	const n = Number(v.replace(/,/g, ''));
	return Number.isFinite(n) ? n : null;
}

function int(value) {
	const n = num(value);
	return n === null ? null : Math.round(n);
}

/** 1900-01-01 is SOCAN's "unknown date". */
function date(value) {
	const v = clean(value);
	if (!v || !/^\d{4}-\d{2}-\d{2}/.test(v)) return null;
	if (v.startsWith('1900-01-01')) return null;
	return v.slice(0, 10);
}

/** "21 - Television" -> "Television" so foreign and domestic categories line up. */
function category(value) {
	const v = clean(value);
	return v ? v.replace(/^\d+\s*-\s*/, '') : null;
}

const TERRITORY_ALIASES = { CA: 'CANADA', US: 'USA', UK: 'UNITED KINGDOM', GB: 'UNITED KINGDOM' };
function territory(value) {
	const v = upper(value);
	return v ? (TERRITORY_ALIASES[v] ?? v) : null;
}

/** "THE BALDWINS" and "BALDWINS" become the same show. */
function show(productTitle, seriesTitle) {
	const v = upper(productTitle) ?? upper(seriesTitle);
	return v ? v.replace(/^THE /, '') : null;
}

function unique(values) {
	return [...new Set(values.filter(Boolean))];
}

/**
 * Parse a SOCAN statement CSV.
 * Returns { statement, lines } where each line still carries its work identifiers
 * (work_title, iswc, socan_work_number) so works can be matched before insert.
 */
export function parseStatement(text) {
	const result = Papa.parse(text.replace(/^﻿/, ''), {
		header: true,
		skipEmptyLines: 'greedy'
	});

	const fields = result.meta.fields ?? [];
	const missing = REQUIRED_COLUMNS.filter((c) => !fields.includes(c));
	if (missing.length) {
		throw new Error(
			`This doesn't look like a SOCAN statement CSV (missing columns: ${missing.join(', ')}).`
		);
	}

	const rows = result.data;
	if (!rows.length) throw new Error('The file has no royalty lines.');

	const codes = unique(rows.map((r) => clean(r.PaymentRunCode)));
	if (codes.length !== 1) {
		throw new Error(
			`Expected one payment run per file, found ${codes.length}: ${codes.join(', ') || 'none'}.`
		);
	}

	const lines = rows.map((r, i) => ({
		line_no: i + 1,
		work_title: clean(r.WorkTitle) ?? clean(r.RemittingSocietyWorkTitle),
		iswc: upper(r.WorkISWC),
		socan_work_number: clean(r.WorkNumber),

		distribution_code: clean(r.DistributionCode),
		statement_description: clean(r.StatementDescription),
		distribution_type: clean(r.DistributionType),
		category: category(r.DistributionCategory),
		distribution_period: clean(r.DistributionPeriod),
		right_type: clean(r.DistributionRightType),
		pool_code: clean(r.PoolCode),
		pool_description: clean(r.PoolDescription),
		remitting_society: upper(r.RemittingSociety),
		territory: territory(r.ExploitationTerritory),
		media_source: upper(r.MediaSource),
		media_product: upper(r.MediaProduct),
		show_title: show(r.ProductTitle, r.AVSeriesTitle),
		episode_title: clean(r.AVWorkTitle),
		music_usage: clean(r.AVMusicUsage),
		work_duration: int(r.WorkDuration),
		right_owner_role: clean(r.RightOwnerRole),
		right_owner_share: num(r.RightOwnerShare),
		usage_count: int(r.UsageCount),
		gross_amount: num(r.GrossAmount),
		commission: num(r.Commission),
		net_amount: num(r.NetAmount) ?? 0,
		allocation_date: date(r.AllocationDate),
		performance_start: date(r.PerformanceStartDate),
		performance_end: date(r.PerformanceEndDate),
		raw: r
	}));

	const total = lines.reduce((sum, l) => sum + l.net_amount, 0);

	const statement = {
		payment_run_code: codes[0],
		payment_date: date(rows[0].PaymentRunDate),
		distribution_periods: unique(rows.map((r) => clean(r.DistributionPeriod))).sort(),
		statement_descriptions: unique(rows.map((r) => clean(r.StatementDescription))).sort(),
		line_count: lines.length,
		total_net: Math.round(total * 10000) / 10000
	};

	return { statement, lines };
}
