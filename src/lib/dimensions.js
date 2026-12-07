/** Breakdown dimensions understood by the royalty_breakdown() SQL function. */
export const DIMENSIONS = [
	{ key: 'work', label: 'Works', href: '/works' },
	{ key: 'society', label: 'Societies', href: '/breakdown/society' },
	{ key: 'territory', label: 'Territories', href: '/breakdown/territory' },
	{ key: 'category', label: 'Categories', href: '/breakdown/category' },
	{ key: 'media_source', label: 'Sources', href: '/breakdown/media_source' },
	{ key: 'show', label: 'Shows', href: '/breakdown/show' }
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
