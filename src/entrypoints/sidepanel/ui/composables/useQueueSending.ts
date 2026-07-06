import { ref, reactive, ComputedRef } from 'vue';
import { PostQueueItem } from '@/models/PostQueueItem';
import { PostQueueGroupItem, QueueEntry, isGroupItem } from '@/models/PostQueueGroupItem';
import { MSG } from '@/entrypoints/background/types';
import { sendMessage } from '@/utils/messaging';
import { itemsWord } from '@/utils/itemsWord';

/** Результат отправки одного поста из батча SEND_QUEUE_ITEMS. */
interface SendResult {
	id: string;
	ok: boolean;
	error?: string;
}

export interface UseQueueSendingDeps {
	/** Что уходит по кнопке «Отправить»: выбранные, иначе все включённые. */
	itemsToSend: ComputedRef<QueueEntry[]>;
	/** Сбросить выбор после успешной пакетной отправки. */
	clearSelection: () => void;
}

/**
 * Движок отправки очереди: держит per-item guard (sendingIds), флаг пакетной отправки, статус-баннер
 * и маппинг ошибок Telegram в человекочитаемый текст. Отправка идёт через общий sendMessage.
 * showStatus отдаётся наружу - им же пользуется группировка во вью (общий баннер).
 */
export function useQueueSending(deps: UseQueueSendingDeps) {
	// IDs элементов в процессе отправки (per-item loading guard).
	const sendingIds = reactive(new Set<string>());
	const sendingAll = ref(false);

	const globalStatus = ref('');
	const globalStatusType = ref<'ok' | 'error'>('ok');

	function showStatus(message: string, type: 'ok' | 'error'): void {
		globalStatus.value = message;
		globalStatusType.value = type;
		setTimeout(clearStatus, 3000);
	}

	function clearStatus(): void {
		globalStatus.value = '';
	}

	function friendlyError(message: string): string {
		if (message?.includes('Активный канал не выбран') || message?.includes('Нет настроенных каналов')) {
			return 'Нет активного канала. Перейдите в «Настройки» и добавьте канал.';
		}
		if (message?.includes('failed to get HTTP URL content')) {
			return 'Telegram не смог загрузить изображение по URL. Возможно, сайт блокирует внешнюю загрузку.';
		}
		if (message?.includes('wrong type of the web page content')) {
			return 'Telegram не смог загрузить файл: ссылка ведёт не на поддерживаемое изображение/видео или сайт отдал HTML вместо файла.';
		}
		return message || 'Ошибка отправки';
	}

	// SEND_QUEUE_ITEMS всегда отвечает { ok: true, results } - реджект sendMessage сработает только на
	// transport-ошибке; per-item статусы несёт массив results, его и возвращаем.
	async function sendSingles(items: PostQueueItem[]): Promise<SendResult[]> {
		const res = await sendMessage({ type: MSG.SEND_QUEUE_ITEMS, data: items });
		return (res.results as SendResult[]) ?? [];
	}

	async function sendItem(item: PostQueueItem): Promise<void> {
		if (sendingIds.has(item.id)) return;
		sendingIds.add(item.id);
		try {
			const results = await sendSingles([item]);
			const result = results[0];
			if (result?.ok === false) throw new Error(result.error || 'Ошибка отправки');
			showStatus('Отправлено!', 'ok');
		} catch (err: any) {
			showStatus(friendlyError(err.message), 'error');
		} finally {
			sendingIds.delete(item.id);
		}
	}

	async function sendGroupItem(item: PostQueueGroupItem): Promise<void> {
		if (sendingIds.has(item.id)) return;
		sendingIds.add(item.id);
		try {
			await sendMessage({ type: MSG.SEND_GROUP_ITEM, data: item });
			showStatus('Альбом отправлен!', 'ok');
		} catch (err: any) {
			showStatus(friendlyError(err.message), 'error');
		} finally {
			sendingIds.delete(item.id);
		}
	}

	async function sendAll(): Promise<void> {
		const items = deps.itemsToSend.value;
		if (items.length === 0 || sendingAll.value) return;

		sendingAll.value = true;
		clearStatus();
		let failedCount = 0;

		try {
			const singles = items.filter((e): e is PostQueueItem => !isGroupItem(e));
			const groups = items.filter(isGroupItem);

			if (singles.length > 0) {
				const results = await sendSingles(singles);
				failedCount += results.filter((r) => r?.ok === false).length;
			}

			for (const group of groups) {
				try {
					await sendMessage({ type: MSG.SEND_GROUP_ITEM, data: group });
				} catch {
					failedCount++;
				}
			}

			if (failedCount === 0) {
				showStatus(`Отправлено ${items.length} ${itemsWord(items.length)}!`, 'ok');
			} else {
				showStatus(`Отправлено с ошибками: ${failedCount} не удалось`, 'error');
			}

			deps.clearSelection();
		} catch (err: any) {
			showStatus(friendlyError(err.message), 'error');
		} finally {
			sendingAll.value = false;
		}
	}

	return {
		sendingIds,
		sendingAll,
		globalStatus,
		globalStatusType,
		showStatus,
		sendItem,
		sendGroupItem,
		sendAll,
	};
}
