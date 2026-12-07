import { error } from '@sveltejs/kit';
import { loadBreakdowns } from '#lib/dimensions.js';

export async function load({ locals: { supabase } }) {
	const [{ data: statements, error: e1 }, { data: split, error: e2 }] = await Promise.all([
		supabase
			.from('statements')
			.select('id, payment_run_code, payment_date, distribution_periods, line_count, total_net')
			.order('payment_date', { ascending: true }),
		supabase.rpc('royalty_by_statement', { p_dim: 'distribution_type' })
	]);
	if (e1 || e2) error(500, (e1 ?? e2).message);

	const breakdowns = statements.length
		? await loadBreakdowns(supabase, ['work', 'society', 'territory', 'category', 'media_source', 'show', 'usage_type'])
		: {};

	return { statements, split: split ?? [], breakdowns };
}
