import { onMounted, onUnmounted } from 'vue';

/**
 * Замечает SPA-навигацию (смену URL без перезагрузки страницы) и вызывает onChange.
 *
 * Механизм: у SPA-сайтов (Pixiv и т.п.) при переходе меняется <title>, но не перезагружается
 * документ. Наблюдаем мутации <title> и сравниваем window.location.href с предыдущим.
 *
 * Наблюдатель живёт всю жизнь компонента - он переживает сами SPA-переходы (иначе после первого
 * же перехода перестал бы следить) и рвётся только при размонтировании.
 */
export function useUrlChange(onChange: () => void): void {
	let observer: MutationObserver | null = null;
	let lastHref = '';

	onMounted(() => {
		lastHref = window.location.href;
		const titleEl = document.querySelector('title');
		if (!titleEl) return;
		observer = new MutationObserver(() => {
			const href = window.location.href;
			if (href === lastHref) return;
			lastHref = href;
			onChange();
		});
		observer.observe(titleEl, { childList: true, characterData: true, subtree: true });
	});

	onUnmounted(() => {
		observer?.disconnect();
		observer = null;
	});
}
