<script>
	import { pageTitle, DASHBOARD_TOP } from '#lib/config.js';
	import StatCards from '#lib/components/StatCards.svelte';
	import ColumnChart from '#lib/components/ColumnChart.svelte';
	import TopList from '#lib/components/TopList.svelte';
	import { DIMENSIONS } from '#lib/dimensions.js';
	import { fmtMoney, fmtDate, fmtPct } from '#lib/format.js';

	let { data } = $props();

	let statements = $derived(data.statements);
	let total = $derived(statements.reduce((s, x) => s + Number(x.total_net), 0));
	let latest = $derived(statements.at(-1));
	let previous = $derived(statements.at(-2));
	let change = $derived(
		latest && previous && Number(previous.total_net)
			? Number(latest.total_net) / Number(previous.total_net) - 1
			: null
	);
	let foreign = $derived(
		data.split.filter((r) => r.label === 'Foreign').reduce((s, r) => s + Number(r.net), 0)
	);

	let keys = $derived([...new Set(data.split.map((r) => r.label))].sort());
	let columns = $derived(
		statements.map((s) => ({
			label: s.payment_run_code,
			sublabel: fmtDate(s.payment_date),
			href: `/statements/${s.id}`,
			segments: data.split
				.filter((r) => r.statement_id === s.id)
				.map((r) => ({ key: r.label, value: Number(r.net) }))
				.sort((a, b) => keys.indexOf(a.key) - keys.indexOf(b.key))
		}))
	);
</script>

<svelte:head><title>{pageTitle()}</title></svelte:head>

<div class="page-head">
	<div>
		<h1>Dashboard</h1>
	</div>
</div>

{#if statements.length === 0}
	<div class="card empty">
		<h2>No statements yet</h2>
		<p class="muted">Download a statement CSV from the SOCAN member portal and upload it here.</p>
		<a class="button" href="/upload">Upload your first statement</a>
	</div>
{:else}
	<div class="stack-l">
		<StatCards
			items={[
				{ label: 'Lifetime earnings', value: fmtMoney(total), note: `${statements.length} statement${statements.length === 1 ? '' : 's'}` },
				{
					label: 'Latest statement',
					value: fmtMoney(latest.total_net),
					trend: change,
					note: change === null ? fmtDate(latest.payment_date) : 'vs previous'
				},
				{ label: 'Average per statement', value: fmtMoney(total / statements.length) },
				{ label: 'Foreign share', value: fmtPct(total ? foreign / total : 0), note: fmtMoney(foreign) },
				{ label: 'Earning works', value: String(data.breakdowns.work?.length ?? 0) }
			]}
		/>

		<section class="card">
			<h2>Earnings per statement</h2>
			<ColumnChart {columns} {keys} />
		</section>

		<div class="tops">
			{#each DIMENSIONS as d (d.key)}
				<TopList title={d.label} href={d.href} hue={d.hue} rows={data.breakdowns[d.key] ?? []} limit={DASHBOARD_TOP} />
			{/each}
		</div>
	</div>
{/if}

<style>
	.tops {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1.25rem;
	}
	@media (max-width: 1100px) {
		.tops {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (max-width: 720px) {
		.tops {
			grid-template-columns: 1fr;
		}
	}
	.empty {
		text-align: center;
		padding: 3rem;
	}
</style>
