import { error, redirect } from '@sveltejs/kit';
import { DIMENSIONS } from '#lib/dimensions.js';

export async function load({ params, locals: { supabase } }) {
	if (params.dim === 'work') redirect(307, '/works');
	const dim = DIMENSIONS.find((d) => d.key === params.dim);
	if (!dim) error(404, 'Unknown breakdown');

	const [{ data: rows, error: e1 }, { data: perStatement, error: e2 }, { data: statements, error: e3 }] =
		await Promise.all([
			supabase.rpc('royalty_breakdown', { p_dim: dim.key }),
			supabase.rpc('royalty_by_statement', { p_dim: dim.key }),
			supabase.from('statements').select('id, payment_run_code, payment_date').order('payment_date')
		]);
	const e = e1 ?? e2 ?? e3;
	if (e) error(500, e.message);

	return {
		dim,
		rows: rows.map((r) => ({ ...r, net: Number(r.net) })),
		perStatement: perStatement.map((r) => ({ ...r, net: Number(r.net) })),
		statements
	};
}
