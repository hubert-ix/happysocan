<script>
	import { APP_NAME, pageTitle } from '#lib/config.js';
	import { enhance } from '$app/forms';

	let { form } = $props();
	let busy = $state(false);
</script>

<svelte:head><title>{pageTitle('Sign in')}</title></svelte:head>

<div class="login">
	<h1>{APP_NAME}</h1>
	<form
		method="POST"
		class="card"
		use:enhance={() => {
			busy = true;
			return async ({ update }) => {
				await update();
				busy = false;
			};
		}}
	>
		<label>
			Email
			<input name="email" type="email" autocomplete="email" required value={form?.email ?? ''} />
		</label>
		<label>
			Password
			<input name="password" type="password" autocomplete="current-password" required />
		</label>
		{#if form?.message}<p class="error">{form.message}</p>{/if}
		<button class="primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
	</form>
</div>

<style>
	.login {
		max-width: 360px;
		margin: 12vh auto 0;
	}
	h1 {
		text-align: center;
	}
	form {
		display: grid;
		gap: 1rem;
	}
	label {
		display: grid;
		gap: 0.35rem;
		font-weight: 500;
	}
</style>
