/** Breakdown dimensions understood by the royalty_breakdown() SQL function. */
export const DIMENSIONS = [
	{ key: 'work', label: 'Works' },
	{ key: 'society', label: 'Societies' },
	{ key: 'territory', label: 'Territories' },
	{ key: 'category', label: 'Categories' },
	{ key: 'media_source', label: 'Sources' },
	{ key: 'show', label: 'Shows' },
	{ key: 'usage_type', label: 'Usage' }
];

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
