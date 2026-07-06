import { PostQueueItem } from '@/models/PostQueueItem';
import { PostQueueGroupItem, QueueEntry, QueueEntryUpdate } from '@/models/PostQueueGroupItem';
import { PostSettings, defaultPostSettings } from '@/models/PostSettings';
import { STORAGE_KEYS } from '@/shared/constants/storage';

/**
 * Нормализует элемент очереди, прочитанный из chrome.storage.local.
 * Гарантирует, что hashtags и settings.excludedTags - настоящие массивы, даже если
 * элемент был сохранён до появления этих полей или данные были повреждены иначе.
 * originalItems нормализуется рекурсивно - иначе ungroupItem() вернул бы в очередь
 * тот же неисправленный PostQueueItem, из которого была собрана группа.
 */
function normalizeQueueEntry(raw: any): QueueEntry {
	const hashtags = Array.isArray(raw?.hashtags) ? raw.hashtags : [];
	const settings: PostSettings = {
		...defaultPostSettings,
		...raw?.settings,
		excludedTags: Array.isArray(raw?.settings?.excludedTags) ? raw.settings.excludedTags : [],
	};

	if (raw?.type === 'group') {
		return {
			...raw,
			hashtags,
			settings,
			members: Array.isArray(raw.members) ? raw.members : [],
			originalItems: Array.isArray(raw.originalItems) ? raw.originalItems.map(normalizeQueueEntry) : [],
		} as PostQueueGroupItem;
	}
	return { ...raw, hashtags, settings } as PostQueueItem;
}

/**
 * Менеджер очереди постов.
 * Хранит элементы в chrome.storage.local (персистентно между сессиями).
 * Поддерживает как одиночные PostQueueItem, так и группы PostQueueGroupItem.
 */
export class PostQueueManager {
	async getQueue(): Promise<QueueEntry[]> {
		const data = await chrome.storage.local.get(STORAGE_KEYS.QUEUE);
		const raw = (data[STORAGE_KEYS.QUEUE] as any[]) || [];
		return raw.map(normalizeQueueEntry);
	}

	async saveQueue(queue: QueueEntry[]): Promise<void> {
		await chrome.storage.local.set({ [STORAGE_KEYS.QUEUE]: queue });
	}

	/** Добавляет одиночный пост (с проверкой дубликата по mediaUrl) */
	async addItem(item: PostQueueItem): Promise<void> {
		const queue = await this.getQueue();

		const isDuplicate = queue.some(
			(e) => !('type' in e) && (e as PostQueueItem).mediaUrl === item.mediaUrl
		);
		if (isDuplicate) return;

		queue.push(item);
		await this.saveQueue(queue);
	}

	/** Добавляет группу постов */
	async addGroupItem(item: PostQueueGroupItem): Promise<void> {
		const queue = await this.getQueue();
		queue.push(item);
		await this.saveQueue(queue);
	}

	async removeItem(id: string): Promise<void> {
		const queue = await this.getQueue();
		await this.saveQueue(queue.filter((item) => item.id !== id));
	}

	async removeItems(ids: string[]): Promise<void> {
		const idSet = new Set(ids);
		const queue = await this.getQueue();
		await this.saveQueue(queue.filter((item) => !idSet.has(item.id)));
	}

	/** Обновляет поля элемента (enabled, settings, targetChannelID, members у групп и тд) */
	async updateItem(id: string, updates: QueueEntryUpdate): Promise<void> {
		const queue = await this.getQueue();
		const index = queue.findIndex((item) => item.id === id);

		if (index === -1) {
			throw new Error(`Элемент с ID ${id} не найден в очереди`);
		}

		queue[index] = { ...queue[index], ...updates } as QueueEntry;
		await this.saveQueue(queue);
	}

	async clearQueue(): Promise<void> {
		await chrome.storage.local.remove(STORAGE_KEYS.QUEUE);
	}

	async getCount(): Promise<number> {
		const queue = await this.getQueue();
		return queue.length;
	}
}
