import { parseStatement, titleKey, displayTitle } from './parse-statement.js';

const BUCKET = 'statements';
const CHUNK = 500;

/**
 * Import a SOCAN statement CSV for the signed-in user.
 * @param {import('@supabase/supabase-js').SupabaseClient} supabase
 * @param {{ id: string }} user
 * @param {File} file
 * @returns {Promise<{ id: string } | { error: string, existingId?: string }>}
 */
export async function importStatement(supabase, user, file) {
	const text = await file.text();

	let parsed;
	try {
		parsed = parseStatement(text);
	} catch (e) {
		return { error: e.message };
	}
	const { statement, lines } = parsed;

	// 1. Refuse duplicates (same payment run already imported).
	const { data: existing, error: existingError } = await supabase
		.from('statements')
		.select('id')
		.eq('payment_run_code', statement.payment_run_code)
		.maybeSingle();
	if (existingError) return { error: existingError.message };
	if (existing) {
		return {
			error: `Statement ${statement.payment_run_code} has already been imported.`,
			existingId: existing.id
		};
	}

	// 2. Keep the original file.
	const filePath = `${user.id}/${statement.payment_run_code}.csv`;
	const { error: uploadError } = await supabase.storage
		.from(BUCKET)
		.upload(filePath, new Blob([text], { type: 'text/csv' }), { upsert: true });
	if (uploadError) return { error: `Could not store the file: ${uploadError.message}` };

	// 3. Create the statement row.
	const { data: created, error: statementError } = await supabase
		.from('statements')
		.insert({ ...statement, file_name: file.name, file_path: filePath })
		.select('id')
		.single();
	if (statementError) return { error: statementError.message };

	try {
		// 4. Match every line to a work, creating works as needed.
		const workIds = await resolveWorks(supabase, lines);

		// 5. Insert the lines in chunks.
		const rows = lines.map(({ work_title, iswc, socan_work_number, ...line }, i) => ({
			...line,
			statement_id: created.id,
			work_id: workIds[i]
		}));
		for (let i = 0; i < rows.length; i += CHUNK) {
			const { error } = await supabase.from('royalty_lines').insert(rows.slice(i, i + CHUNK));
			if (error) throw new Error(error.message);
		}
	} catch (e) {
		// Roll back so a half-imported statement never counts in the stats.
		await supabase.from('statements').delete().eq('id', created.id);
		await supabase.storage.from(BUCKET).remove([filePath]);
		return { error: `Import failed: ${e.message}` };
	}

	return { id: created.id };
}

/**
 * Work matching: ISWC first, then SOCAN work number, then normalised title.
 * Identifiers found on a line fill in the gaps on the matched work, so a work first
 * seen without an ISWC is linked once a later line carries it.
 * Returns an array of work ids, one per line.
 */
export async function resolveWorks(supabase, lines) {
	const { data: works, error } = await supabase
		.from('works')
		.select('id, title, title_key, iswc, socan_work_number');
	if (error) throw new Error(error.message);

	const byIswc = new Map();
	const byNumber = new Map();
	const byTitle = new Map();
	const index = (w) => {
		if (w.iswc) byIswc.set(w.iswc, w);
		if (w.socan_work_number) byNumber.set(w.socan_work_number, w);
		if (!byTitle.has(w.title_key)) byTitle.set(w.title_key, w);
	};
	works.forEach(index);

	// Sort so lines carrying the most identifiers are matched first; they create
	// the best-identified works for the others to attach to.
	const order = lines
		.map((l, i) => ({ l, i, score: (l.iswc ? 2 : 0) + (l.socan_work_number ? 1 : 0) }))
		.sort((a, b) => b.score - a.score);

	const ids = new Array(lines.length);
	const dirty = new Set();

	for (const { l, i } of order) {
		const key = titleKey(l.work_title);
		let work =
			(l.iswc && byIswc.get(l.iswc)) ||
			(l.socan_work_number && byNumber.get(l.socan_work_number)) ||
			byTitle.get(key);

		if (!work) {
			const { data, error } = await supabase
				.from('works')
				.insert({
					title: displayTitle(l.work_title),
					title_key: key,
					iswc: l.iswc,
					socan_work_number: l.socan_work_number
				})
				.select('id, title, title_key, iswc, socan_work_number')
				.single();
			if (error) throw new Error(error.message);
			work = data;
		} else {
			// Fill in identifiers the work doesn't have yet (without stealing one
			// that already belongs to a different work).
			if (!work.iswc && l.iswc && !byIswc.has(l.iswc)) {
				work.iswc = l.iswc;
				dirty.add(work);
			}
			if (!work.socan_work_number && l.socan_work_number && !byNumber.has(l.socan_work_number)) {
				work.socan_work_number = l.socan_work_number;
				dirty.add(work);
			}
		}

		index(work);
		ids[i] = work.id;
	}

	for (const w of dirty) {
		const { error } = await supabase
			.from('works')
			.update({ iswc: w.iswc, socan_work_number: w.socan_work_number })
			.eq('id', w.id);
		if (error) throw new Error(error.message);
	}

	return ids;
}
