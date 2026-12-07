<script>
	import { pageTitle } from '#lib/config.js';
	import { enhance } from '$app/forms';

	let { form } = $props();
	let busy = $state(false);
	let files = $state(null);
	let dragging = $state(false);
</script>

<svelte:head><title>{pageTitle('Upload')}</title></svelte:head>

<div class="page-head">
	<div>
		<h1>Upload statements</h1>
		<p class="muted">
			Use the detailed CSV from the SOCAN member portal. You can pick several files at once;
			statements that were already imported are skipped.
		</p>
	</div>
</div>

<form
	method="POST"
	enctype="multipart/form-data"
	class="card"
	use:enhance={() => {
		busy = true;
		return async ({ update }) => {
			await update();
			busy = false;
		};
	}}
>
	<label
		class="drop"
		class:dragging
		ondragenter={() => (dragging = true)}
		ondragleave={() => (dragging = false)}
		ondrop={() => (dragging = false)}
	>
		<input type="file" name="file" accept=".csv,text/csv" multiple required bind:files />
		{#if files?.length}
			<strong>{files.length} file{files.length === 1 ? '' : 's'} selected</strong>
			<span class="muted">{[...files].map((f) => f.name).join(', ')}</span>
		{:else}
			<strong>Drop CSV files here or click to choose</strong>
			<span class="muted">e.g. I-003202033-8_P2611-15_….csv</span>
		{/if}
	</label>
	<button class="primary" disabled={busy || !files?.length}>
		{busy ? 'Importing…' : 'Import'}
	</button>
</form>

{#if form?.results}
	<section class="card results">
		<h2>Results</h2>
		<ul>
			{#each form.results as r, i (i)}
				<li>
					<strong>{r.name}</strong>:
					{#if r.id}
						imported. <a href="/statements/{r.id}">View statement</a>
					{:else}
						<span class="error">{r.error}</span>
						{#if r.existingId}<a href="/statements/{r.existingId}">View it</a>{/if}
					{/if}
				</li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	form {
		display: grid;
		gap: 1rem;
		justify-items: start;
	}
	.drop {
		width: 100%;
		display: grid;
		gap: 0.35rem;
		justify-items: center;
		text-align: center;
		padding: 2.5rem 1rem;
		border: 2px dashed var(--accent);
		border-radius: var(--radius);
		cursor: pointer;
		position: relative;
	}
	.drop.dragging {
		border-color: var(--accent-strong);
		background: var(--accent-soft);
	}
	.drop input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
	}
	.results {
		margin-top: 1.25rem;
	}
	.results ul {
		margin: 0;
		padding-left: 1.1rem;
		display: grid;
		gap: 0.4rem;
	}
</style>
