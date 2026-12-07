import { error } from '@sveltejs/kit';
import { loadBreakdowns } from '#lib/dimensions.js';

export async function load({ params, locals: { supabase } }) {
	const { data: work, error: e1 } = await supabase
		.from('works')
		.select('*')
		.eq('id', params.id)
		.maybeSingle();
	if (e1) error(500, e1.message);
	if (!work) error(404, 'Work not found');

	const [{ data: statements }, { data: perStatement }, { data: lines, error: e2 }, breakdowns] =
		await Promise.all([
			supabase.from('statements').select('id, payment_run_code, payment_date').order('payment_date'),
			supabase.rpc('royalty_by_statement', { p_dim: 'distribution_type', p_work_id: params.id }),
			supabase
				.from('royalty_lines')
				.select(
					'id, work_id, statement_id, remitting_society, territory, category, media_source, show_title, episode_title, performance_start, usage_count, net_amount, statements(payment_run_code)'
				)
				.eq('work_id', params.id)
				.order('net_amount', { ascending: false }),
			loadBreakdowns(supabase, ['society', 'territory', 'category', 'media_source', 'show', 'usage_type'], {
				p_work_id: params.id
			})
		]);
	if (e2) error(500, e2.message);

	return { work, statements: statements ?? [], perStatement: perStatement ?? [], lines, breakdowns };
}
