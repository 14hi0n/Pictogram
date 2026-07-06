import { ref } from 'vue';
import { UserSettingsManager } from '@/services/UserSettingsManager';
import { useQueueStorage, checkUrlInQueue, checkMediaUrlInQueue } from '@/entrypoints/shared/composables/useQueueStorage';

const settingsManager = new UserSettingsManager();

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
		const ch = await settingsManager.getActiveChannel();
		channelName.value = ch?.name || '';
	}

	return {
		isInQueue,
		channelName,
		syncSingle,
		syncMulti,
		loadChannelName,
	};
}
