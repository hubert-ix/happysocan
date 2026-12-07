<script>
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { page } from '$app/state';

	let { data, children } = $props();

	const links = [
		{ href: '/', label: 'Dashboard' },
		{ href: '/statements', label: 'Statements' },
		{ href: '/works', label: 'Works' }
	];
	const isActive = (href) =>
		href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if data.email}
	<header>
		<div class="inner">
			<a class="brand" href="/">SOCAN Stats</a>
			<nav>
				{#each links as l (l.href)}
					<a href={l.href} class:active={isActive(l.href)}>{l.label}</a>
				{/each}
			</nav>
			<div class="right">
				<a class="button" href="/upload">Upload statement</a>
				<form method="POST" action="/logout">
					<button class="signout" title={data.email}>Sign out</button>
				</form>
			</div>
		</div>
	</header>
{/if}

<main>
	{@render children()}
</main>

<style>
	header {
		background: var(--surface);
		border-bottom: 1px solid var(--border);
	}
	.inner,
	main {
		max-width: 1200px;
		margin: 0 auto;
		padding: 0 1.5rem;
	}
	.inner {
		display: flex;
		align-items: center;
		gap: 2rem;
		height: 60px;
	}
	main {
		padding-top: 2rem;
		padding-bottom: 4rem;
	}
	.brand {
		font-weight: 700;
		color: var(--text);
	}
	nav {
		display: flex;
		gap: 1.25rem;
	}
	nav a {
		color: var(--muted);
	}
	nav a.active {
		color: var(--text);
		font-weight: 600;
	}
	.right {
		margin-left: auto;
		display: flex;
		gap: 1rem;
		align-items: center;
	}
	.signout {
		background: none;
		border: 0;
		color: var(--muted);
	}
	@media (max-width: 720px) {
		.inner {
			gap: 1rem;
			height: auto;
			flex-wrap: wrap;
			padding-block: 0.75rem;
		}
	}
</style>
