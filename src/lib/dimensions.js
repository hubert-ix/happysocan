/** Breakdown dimensions understood by the royalty_breakdown() SQL function. */
/** `hue` is an OKLCH hue angle (0–360) giving each breakdown its own colour palette. */
export const DIMENSIONS = [
	{ key: 'work', label: 'Works', href: '/works', hue: 278 },
	{ key: 'show', label: 'Shows', href: '/breakdown/show', hue: 160 },
	{ key: 'media_source', label: 'Sources', href: '/breakdown/media_source', hue: 340 },
	{ key: 'society', label: 'Societies', href: '/breakdown/society', hue: 45 },
	{ key: 'territory', label: 'Territories', href: '/breakdown/territory', hue: 235 },
	{ key: 'category', label: 'Categories', href: '/breakdown/category', hue: 95 },
];

export const DIMENSION_KEYS = DIMENSIONS.map((d) => d.key);

/** Load several breakdowns in parallel. Returns { [dim]: rows }. */
export async function loadBreakdowns(supabase, dims, params = {}) {
	const results = await Promise.all(
		dims.map((d) => supabase.rpc('royalty_breakdown', { p_dim: d, ...params }))
	);
	const out = {};
	results.forEach(({ data, error }, i) => {
		if (error) throw new Error(error.message);
		out[dims[i]] = (data ?? []).map((r) => ({ ...r, net: Number(r.net) }));
	});
	return out;
}
