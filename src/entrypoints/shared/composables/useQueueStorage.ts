import { ref, computed } from 'vue';
import { PostQueueItem } from '@/models/PostQueueItem';
import { isGroupItem, QueueEntry, QueueEntryUpdate } from '@/models/PostQueueGroupItem';
import { PostQueueManager } from '@/services/PostQueueManager';
import { STORAGE_KEYS } from '@/shared/constants/storage';

/** Проверяет, есть ли в очереди элемент (одиночный или группа) с данным pageUrl. */
export function checkUrlInQueue(q: QueueEntry[], url: string): boolean {
	return q.some(e =>
		isGroupItem(e)
			? e.members.some(m => m.pageUrl === url)
			: e.pageUrl === url
	);
}

/** Проверяет, есть ли в очереди одиночный элемент с данным mediaUrl (группы не матчатся). */
export function checkMediaUrlInQueue(q: QueueEntry[], mediaUrl: string): boolean {
	return q.some(e => !isGroupItem(e) && (e as PostQueueItem).mediaUrl === mediaUrl);
}

// Singleton state - разделяется между всеми вызовами useQueueStorage() в одном JS-контексте
// (sidepanel.html, content script конкретной вкладки, options.html - у каждого свой bundle).
const queueManager = new PostQueueManager();
const queue = ref<QueueEntry[]>([]);
const isLoaded = ref(false);
let listenerRegistered = false;
let initPromise: Promise<void> | null = null;

async function refresh(): Promise<void> {
	queue.value = await queueManager.getQueue();
	isLoaded.value = true;
}

function ensureListener(): void {
	if (listenerRegistered) return;
	listenerRegistered = true;
	chrome.storage.onChanged.addListener((changes, area) => {
		if (area === 'local' && STORAGE_KEYS.QUEUE in changes) void refresh();
	});
}

export function useQueueStorage() {
	ensureListener();

	/** Первичная загрузка. Идемпотентна - безопасно звать из нескольких компонентов. */
	function initQueue(): Promise<void> {
		if (!initPromise) initPromise = refresh();
		return initPromise;
	}

	/** Принудительный ре-фетч (escape hatch, обычно не нужен - см. refresh() после мутаций). */
	function loadQueue(): Promise<void> {
		return refresh();
	}

	async function removeItem(id: string): Promise<void> {
		await queueManager.removeItem(id);
		await refresh();
	}

	async function removeItems(ids: string[]): Promise<void> {
		await queueManager.removeItems(ids);
		await refresh();
	}

	async function updateItem(id: string, updates: QueueEntryUpdate): Promise<void> {
		await queueManager.updateItem(id, updates);
		await refresh();
	}

	async function saveQueue(next: QueueEntry[]): Promise<void> {
		await queueManager.saveQueue(next);
		await refresh();
	}

	async function clearQueue(): Promise<void> {
		await queueManager.clearQueue();
		await refresh();
	}

	/** Убирает из очереди по pageUrl (одиночный элемент - по своему pageUrl, группа - по pageUrl любого участника). */
	async function removeByPageUrl(pageUrl: string): Promise<void> {
		const current = await queueManager.getQueue();
		const filtered = current.filter(e =>
			isGroupItem(e) ? !e.members.some(m => m.pageUrl === pageUrl) : e.pageUrl !== pageUrl
		);
		await saveQueue(filtered);
	}

	/** Убирает из очереди одиночный элемент по mediaUrl (группы не затрагиваются - как и сегодня в per-image режиме). */
	async function removeByMediaUrl(mediaUrl: string): Promise<void> {
		const current = await queueManager.getQueue();
		const filtered = current.filter(e => isGroupItem(e) || (e as PostQueueItem).mediaUrl !== mediaUrl);
		await saveQueue(filtered);
	}

	return {
		queue,
		queueCount: computed(() => queue.value.length),
		isLoaded,

		initQueue,
		loadQueue,

		removeItem,
		removeItems,
		updateItem,
		saveQueue,
		clearQueue,

		removeByPageUrl,
		removeByMediaUrl,
	};
}
