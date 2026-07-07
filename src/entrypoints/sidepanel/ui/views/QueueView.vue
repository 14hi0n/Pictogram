<template>
	<div class="queue">
		<!-- Пустая очередь -->
		<div v-if="queue.length === 0" class="queue__empty">
			<div class="queue__empty-icon">📋</div>
			<p class="queue__empty-title">Очередь пуста</p>
			<p class="queue__empty-hint">
				какой-то текст
			</p>
		</div>

		<template v-else>
			<!-- Панель управления -->
			<div class="queue__toolbar">
				<span class="queue__count">{{ queue.length }} {{ itemsWord(queue.length) }}</span>
				<div class="queue__toolbar-actions">
					<!-- Кнопка группировки - появляется когда выбрано 2+ одиночных поста -->
					<button
						v-if="selectedSingleItems.length >= 2"
						class="queue__toolbar-btn queue__toolbar-btn--group"
						title="Объединить выбранные посты в один альбом"
						@click="groupSelectedItems"
					>
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px">
							<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
							<rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
						</svg>
						Группировать ({{ selectedSingleItems.length }})
					</button>

					<button
						class="queue__toolbar-btn"
						:title="selectedIds.size > 0 ? 'Отправить выбранные посты' : 'Отправить все включённые посты'"
						:disabled="sendingAll || itemsToSend.length === 0"
						@click="sendAll"
					>
						<span v-if="sendingAll" class="queue__spinner"></span>
						<template v-else>
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px">
								<line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
							</svg>
							Отправить ({{ itemsToSend.length }})
						</template>
					</button>
					<button
						class="queue__toolbar-btn queue__toolbar-btn--danger"
						:title="selectedIds.size > 0 ? 'Удалить выбранные' : 'Очистить всю очередь'"
						@click="clearOrDeleteSelected"
					>
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px">
							<polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" />
						</svg>
						{{ selectedIds.size > 0 ? `Удалить (${selectedIds.size})` : 'Очистить' }}
					</button>
				</div>
			</div>

			<!-- Глобальный статус -->
			<div v-if="globalStatus" class="queue__status" :class="'queue__status--' + globalStatusType">
				{{ globalStatus }}
			</div>

			<!-- Список: одиночные карточки и группы -->
			<div class="queue__list">
				<template v-for="entry in displayQueue" :key="entry.id">
					<QueueGroupCard
						v-if="isGroupItem(entry)"
						:item="entry"
						:channels="channels"
						:activeChatID="activeChatID"
						:aliases="aliases"
						:selected="selectedIds.has(entry.id)"
						:isSending="sendingIds.has(entry.id)"
						@toggle="toggleItem"
						@remove="removeItem"
						@ungroup="ungroupItem"
						@send="sendGroupItem"
						@update-settings="updateSettings"
						@update-channel="updateChannel"
						@update-members="updateMembers"
						@select="toggleSelect"
					/>
					<QueueItemCard
						v-else
						:item="entry"
						:channels="channels"
						:activeChatID="activeChatID"
						:aliases="aliases"
						:selected="selectedIds.has(entry.id)"
						:isSending="sendingIds.has(entry.id)"
						@toggle="toggleItem"
						@remove="removeItem"
						@send="sendItem"
						@update-settings="updateSettings"
						@update-channel="updateChannel"
						@update-source="updateItemSource"
						@update-meta="updateItemMeta"
						@select="toggleSelect"
					/>
				</template>
			</div>
		</template>
	</div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { PostQueueItem } from '@/models/PostQueueItem';
import { QueueEntry, GroupMember, isGroupItem } from '@/models/PostQueueGroupItem';
import { PostSettings } from '@/models/PostSettings';
import { Channel } from '@/models/Channel';
import { UserSettingsManager } from '@/services/UserSettingsManager';
import { buildGroupItem } from '@/utils/queue/groupItems';
import { itemsWord } from '@/utils/itemsWord';
import { STORAGE_KEYS } from '@/shared/constants/storage';
import { useQueueStorage } from '@/entrypoints/shared/composables/useQueueStorage';
import { useQueueSending } from '../composables/useQueueSending';
import QueueItemCard from '../components/QueueItemCard.vue';
import QueueGroupCard from '../components/QueueGroupCard.vue';
import { TagAlias } from '@/models/TagAlias';

const settingsManager = new UserSettingsManager();
const { queue, initQueue, removeItem: removeQueueItem, updateItem, saveQueue, clearQueue } = useQueueStorage();

const channels = ref<Channel[]>([]);
const activeChatID = ref<string | null>(null);

const aliases = ref<TagAlias[]>([]);

// Выбранные для группировки (только id)
const selectedIds = ref<Set<string>>(new Set());

// Очередь в обратном порядке (новые сверху) - только для отображения
const displayQueue = computed(() => [...queue.value].reverse());

// Все включённые элементы (одиночные + группы) - для кнопки «Отправить всё»
const enabledItems = computed(() => queue.value.filter((e) => e.enabled));

// Выбранные одиночные посты (для кнопки «Группировать»)
const selectedSingleItems = computed(() =>
	queue.value.filter((e): e is PostQueueItem => !isGroupItem(e) && selectedIds.value.has(e.id))
);

// Что будет отправлено: если есть выбор - только выбранные, иначе все включённые
const itemsToSend = computed(() =>
	selectedIds.value.size > 0
		? queue.value.filter((e) => selectedIds.value.has(e.id))
		: enabledItems.value
);

// Движок отправки: per-item guard, пакетная отправка, статус-баннер, маппинг ошибок.
const {
	sendingIds, sendingAll, globalStatus, globalStatusType, showStatus,
	sendItem, sendGroupItem, sendAll,
} = useQueueSending({
	itemsToSend,
	clearSelection: () => { selectedIds.value = new Set(); },
});

function toggleSelect(id: string): void {
	const next = new Set(selectedIds.value);
	if (next.has(id)) next.delete(id);
	else next.add(id);
	selectedIds.value = next;
}

function onStorageChanged(changes: Record<string, chrome.storage.StorageChange>, area: string): void {
	if (area === 'sync' && changes[STORAGE_KEYS.SETTINGS]) {
		void loadSettings();
	}
}

onMounted(async () => {
	await Promise.all([initQueue(), loadSettings()]);
	chrome.storage.onChanged.addListener(onStorageChanged);
});

onUnmounted(() => {
	chrome.storage.onChanged.removeListener(onStorageChanged);
});

async function loadSettings(): Promise<void> {
	const settings = await settingsManager.getSettings();

	channels.value = settings.channels;
	activeChatID.value = settings.activeChatID;
	aliases.value = settings.aliases;
}

async function toggleItem(id: string): Promise<void> {
	const item = queue.value.find((i) => i.id === id);
	if (!item) return;
	await updateItem(id, { enabled: !item.enabled });
}

async function removeItem(id: string): Promise<void> {
	await removeQueueItem(id);
}

async function updateSettings(id: string, settings: PostSettings): Promise<void> {
	await updateItem(id, { settings });
}

async function updateChannel(id: string, channelID: string | null): Promise<void> {
	await updateItem(id, { targetChannelID: channelID });
}

async function updateMembers(id: string, members: GroupMember[]): Promise<void> {
	await updateItem(id, { members });
}

async function updateItemSource(id: string, sourceUrl: string): Promise<void> {
	await updateItem(id, { sourceUrl });
}

async function updateItemMeta(id: string, meta: { authorName: string; authorUrl: string }): Promise<void> {
	await updateItem(id, meta);
}

// ── Группировка ──────────────────────────────────────────────────────────────

/**
 * Объединяет выбранные посты в один PostQueueGroupItem.
 * Теги объединяются и дедуплицируются.
 * Описания объединяются (без дублей).
 */
async function groupSelectedItems(): Promise<void> {
	const items = selectedSingleItems.value;
	if (items.length < 2) return;
	if (items.length > 10) {
		showStatus('Telegram ограничивает альбом до 10 медиа', 'error');
		return;
	}

	const activeChannel = await settingsManager.getActiveChannel();
	const { group, differentTemplates } = buildGroupItem(items, {
		id: crypto.randomUUID(),
		addedAt: Date.now(),
		targetChannelID: activeChannel?.chatID ?? null,
	});

	// Вставляем группу на место первого выбранного элемента, удаляя оригиналы
	const currentQueue = queue.value;
	const selectedIdSet = new Set(items.map((i) => i.id));
	const firstSelectedIdx = currentQueue.findIndex((e) => selectedIdSet.has(e.id));
	const filteredQueue = currentQueue.filter((e) => !selectedIdSet.has(e.id));
	const insertIdx = Math.min(firstSelectedIdx, filteredQueue.length);
	filteredQueue.splice(insertIdx, 0, group);

	await saveQueue(filteredQueue);
	selectedIds.value = new Set();
	showStatus(
		differentTemplates
			? `Сгруппировано ${items.length} постов. Шаблоны отличались - использован шаблон канала.`
			: `Сгруппировано ${items.length} постов`,
		'ok'
	);
}

/**
 * Разгруппировывает PostQueueGroupItem обратно в отдельные посты.
 * Восстанавливает оригинальные PostQueueItem в текущем порядке members.
 */
async function ungroupItem(groupId: string): Promise<void> {
	const currentQueue = queue.value;
	const groupEntry = currentQueue.find((e) => e.id === groupId);
	if (!groupEntry || !isGroupItem(groupEntry)) return;

	// Карта оригинальных элементов по id
	const originalMap = new Map(groupEntry.originalItems.map((i) => [i.id, i]));

	// Восстанавливаем в текущем порядке members (пользователь мог переупорядочить)
	const restored: PostQueueItem[] = groupEntry.members
		.map((m) => originalMap.get(m.id))
		.filter((i): i is PostQueueItem => !!i);

	const groupIdx = currentQueue.findIndex((e) => e.id === groupId);
	const newQueue: QueueEntry[] = [
		...currentQueue.slice(0, groupIdx),
		...restored,
		...currentQueue.slice(groupIdx + 1),
	];

	await saveQueue(newQueue);
}

async function clearOrDeleteSelected(): Promise<void> {
	if (selectedIds.value.size > 0) {
		// Удаляем только выбранные элементы
		const ids = selectedIds.value;
		const filtered = queue.value.filter((e) => !ids.has(e.id));
		await saveQueue(filtered);
		selectedIds.value = new Set();
	} else {
		// Ничего не выбрано - очищаем всё
		if (!confirm('Очистить всю очередь?')) return;
		await clearQueue();
	}
}

</script>

<style scoped lang="scss">
.queue {
	padding: 10px;

	&__empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		padding: 40px 20px;
		gap: 10px;

		&-icon { font-size: 2.857rem; }

		&-title {
			font-size: 1.143rem;
			font-weight: 600;
			color: $sp-text-secondary;
		}

		&-hint {
			font-size: 0.929rem;
			color: $sp-text-hint;
			line-height: 1.5;
			max-width: 280px;
		}
	}

	&__toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 10px;
		gap: 8px;

		&-actions {
			display: flex;
			gap: 6px;
			flex-wrap: wrap;
			justify-content: flex-end;
		}

		&-btn {
			padding: 5px 10px;
			border-radius: 6px;
			border: none;
			font-size: 0.857rem;
			font-weight: 500;
			cursor: pointer;
			background: $sp-primary;
			color: $sp-on-primary;
			display: flex;
			align-items: center;
			gap: 4px;
			transition: opacity 0.15s;

			@media (hover: hover) { &:hover:not(:disabled) { opacity: 0.85; } }
			&:disabled { opacity: 0.4; cursor: not-allowed; }
			&--danger { background: $sp-danger; }
			&--group  { background: $sp-accent; color: $sp-on-accent; }
		}
	}

	&__count {
		font-size: 0.929rem;
		color: $sp-text-muted;
		font-weight: 500;
	}

	&__status {
		padding: 8px 12px;
		border-radius: 6px;
		font-size: 0.929rem;
		margin-bottom: 10px;
		text-align: center;

		&--ok    { background: #d4edda; color: #155724; }
		&--error { background: #f8d7da; color: #721c24; }
	}

	&__list {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	&__spinner {
		display: inline-block;
		width: 12px;
		height: 12px;
		border: 2px solid rgba(255, 255, 255, 0.4);
		border-top-color: $sp-on-primary;
		border-radius: 50%;
		animation: queue-spin 0.7s linear infinite;
	}
}

@keyframes queue-spin { to { transform: rotate(360deg); } }
</style>
