import { fail, redirect } from '@sveltejs/kit';
import { importStatement } from '#lib/server/import-statement.js';

export const actions = {
	default: async ({ request, locals: { supabase, user } }) => {
		const form = await request.formData();
		const files = form.getAll('file').filter((f) => f instanceof File && f.size > 0);
		if (!files.length) return fail(400, { results: [{ name: '', error: 'Choose a CSV file.' }] });

		const results = [];
		for (const file of files) {
			const res = await importStatement(supabase, user, file);
			results.push({ name: file.name, ...res });
		}

		// One file imported cleanly: go straight to it.
		if (results.length === 1 && results[0].id) redirect(303, `/statements/${results[0].id}`);

		return results.some((r) => r.error) ? fail(400, { results }) : { results };
	}
};
