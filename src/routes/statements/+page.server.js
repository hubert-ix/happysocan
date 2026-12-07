import { error } from '@sveltejs/kit';

export async function load({ locals: { supabase } }) {
	const { data, error: e } = await supabase
		.from('statements')
		.select('id, payment_run_code, payment_date, distribution_periods, statement_descriptions, line_count, total_net, file_name')
		.order('payment_date', { ascending: false });
	if (e) error(500, e.message);
	return { statements: data };
}
