import { error, redirect } from '@sveltejs/kit';
import { loadBreakdowns } from '#lib/dimensions.js';

export async function load({ params, locals: { supabase } }) {
	const { data: statement, error: e1 } = await supabase
		.from('statements')
		.select('*')
		.eq('id', params.id)
		.maybeSingle();
	if (e1) error(500, e1.message);
	if (!statement) error(404, 'Statement not found');

	const [{ data: lines, error: e2 }, { data: previous }, breakdowns] = await Promise.all([
		supabase
			.from('royalty_lines')
			.select(
				'id, work_id, remitting_society, territory, category, media_source, show_title, episode_title, performance_start, usage_count, net_amount, works(title)'
			)
			.eq('statement_id', params.id)
			.order('net_amount', { ascending: false }),
		supabase
			.from('statements')
			.select('id, payment_run_code, total_net')
			.lt('payment_date', statement.payment_date)
			.order('payment_date', { ascending: false })
			.limit(1)
			.maybeSingle(),
		loadBreakdowns(
			supabase,
			['work', 'society', 'territory', 'category', 'media_source', 'show', 'usage_type', 'distribution_type'],
			{ p_statement_id: params.id }
		)
	]);
	if (e2) error(500, e2.message);

	return { statement, lines, previous, breakdowns };
}

export const actions = {
	download: async ({ params, locals: { supabase } }) => {
		const { data: s } = await supabase.from('statements').select('file_path').eq('id', params.id).single();
		const { data, error: e } = await supabase.storage.from('statements').createSignedUrl(s.file_path, 60, { download: true });
		if (e) error(500, e.message);
		redirect(303, data.signedUrl);
	},
	delete: async ({ params, locals: { supabase } }) => {
		const { data: s } = await supabase.from('statements').select('file_path').eq('id', params.id).single();
		const { error: e } = await supabase.from('statements').delete().eq('id', params.id);
		if (e) error(500, e.message);
		if (s?.file_path) await supabase.storage.from('statements').remove([s.file_path]);

		// Remove works that no longer have any lines.
		const { data: works } = await supabase.from('works').select('id, royalty_lines(count)');
		const orphans = (works ?? []).filter((w) => !w.royalty_lines?.[0]?.count).map((w) => w.id);
		if (orphans.length) await supabase.from('works').delete().in('id', orphans);

		redirect(303, '/statements');
	}
};
