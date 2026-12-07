import { error } from '@sveltejs/kit';

export async function load({ locals: { supabase } }) {
	const [{ data: works, error: e1 }, { data: totals, error: e2 }, { count }] = await Promise.all([
		supabase.from('works').select('id, title, iswc, socan_work_number').order('title'),
		supabase.rpc('royalty_breakdown', { p_dim: 'work' }),
		supabase.from('statements').select('id', { count: 'exact', head: true })
	]);
	if (e1 || e2) error(500, (e1 ?? e2).message);

	// How many statements each work appears in.
	const { data: perStatement } = await supabase.rpc('royalty_by_statement', { p_dim: 'work' });
	const appearances = {};
	for (const r of perStatement ?? []) appearances[r.label] = (appearances[r.label] ?? 0) + 1;

	const byId = Object.fromEntries((totals ?? []).map((t) => [t.ref_id, t]));
	const rows = works
		.map((w) => ({
			...w,
			net: Number(byId[w.id]?.net ?? 0),
			lines: byId[w.id]?.lines ?? 0,
			usage: byId[w.id]?.usage ?? 0,
			statements: appearances[w.title] ?? 0
		}))
		.sort((a, b) => b.net - a.net);

	return { works: rows, statementCount: count ?? 0 };
}
