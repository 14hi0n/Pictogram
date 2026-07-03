import { ref } from 'vue';
import { STORAGE_KEYS } from '@/shared/constants/storage';
import { useQueueStorage, checkUrlInQueue, checkMediaUrlInQueue } from '@/entrypoints/shared/composables/useQueueStorage';

export function useQueueSync() {
	const { queue } = useQueueStorage();

	const isInQueue   = ref(false);
	const channelName = ref('');

	/** Синхронный вывод: очередь уже реактивно загружена через useQueueStorage().initQueue(). */
	function syncSingle(url: string): void {
		isInQueue.value = checkUrlInQueue(queue.value, url);
	}

	function syncMulti<T extends { mediaUrl: string; isInQueue: boolean }>(panels: T[]): void {
		for (const p of panels) p.isInQueue = checkMediaUrlInQueue(queue.value, p.mediaUrl);
	}

	async function loadChannelName(): Promise<void> {
		return new Promise(resolve => {
			chrome.storage.sync.get(STORAGE_KEYS.SETTINGS, data => {
				const s = data[STORAGE_KEYS.SETTINGS] || {};
				const ch = (s.channels || []).find((c: any) => c.chatID === s.activeChatID);
				channelName.value = ch?.name || '';
				resolve();
			});
		});
	}

	return {
		isInQueue,
		channelName,
		syncSingle,
		syncMulti,
		loadChannelName,
	};
}
