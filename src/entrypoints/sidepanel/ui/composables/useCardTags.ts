import { ref, computed, ComputedRef } from 'vue';
import { TagItem } from '@/models/TagItem';
import { parseTagsLimit } from '@/utils/telegram/templateVariables';

export interface CardTagsSettings {
	excludedTags: string[];
	tagSelectionMode?: 'auto' | 'manual';
}

export interface CardTagsItem {
	hashtags: TagItem[];
	settings: CardTagsSettings;
}

/**
 * Презентационный контракт тег-редактора: то подмножество useCardTags, которое реально нужно
 * компоненту CardTagEditor. Значения уже развёрнуты (не Ref) - namespace передаётся через reactive().
 */
export interface CardTagsModel {
	MAX_COLLAPSED_TAGS: number;
	tagsExpanded: boolean;
	allTags: string[];
	uiExcludedTags: string[];
	visibleTags: string[];
	hiddenTagsCount: number;
	toggleTag: (tag: string) => void;
	enableAllTags: () => void;
	disableAllTags: () => void;
}

/** Редактор тегов карточки очереди: auto/manual режим, пагинация видимых чипов. */
export function useCardTags(
	props: Readonly<{ item: CardTagsItem }>,
	effectiveTemplate: ComputedRef<string>,
	onCommit: () => void,
) {
	// Порог сворачивания списка тегов - НЕ путать с visibleTags (сам отфильтрованный список ниже).
	const MAX_COLLAPSED_TAGS = 12;

	const tagsExpanded = ref(false);

	const localExcludedTags = ref<string[]>(Array.isArray(props.item.settings.excludedTags) ? [...props.item.settings.excludedTags] : []);
	const localTagSelectionMode = ref<'auto' | 'manual'>(props.item.settings.tagSelectionMode ?? 'auto');

	// Defense-in-depth: props.item обычно приходит из очереди (уже нормализована в PostQueueManager.getQueue()),
	// но composable переиспользуем и generically типизирован через CardTagsItem - страхуемся и здесь.
	const safeHashtags = computed(() => Array.isArray(props.item.hashtags) ? props.item.hashtags : []);

	// const characterTags = computed(() =>
	// 	safeHashtags.value
	// 		.filter((g: TagItem) => g.label !== 'copyright')
	// 		.flatMap((g: TagItem) => g.tags)
	// );
	// const copyrightTags = computed(() =>
	// 	safeHashtags.value.find((g: TagItem) => g.label === 'copyright')?.tags ?? []
	// );
	// const allTags = computed(() => [...characterTags.value, ...copyrightTags.value]);

	const allTags =  computed(() => safeHashtags.value.flatMap((tagGroup: TagItem) => tagGroup.tags))

	const uiExcludedTags = computed(() => {
		if (localTagSelectionMode.value === 'manual') return localExcludedTags.value;
		// Auto mode: derive chip state from the effective template's limit, not from stored excludedTags
		// (stored excludedTags may be stale if the channel template modifier was later removed).
		const limit = parseTagsLimit(effectiveTemplate.value);
		if (limit !== null) return allTags.value.slice(limit);
		return [];
	});

	const enabledTags = computed(() => allTags.value.filter(t => !uiExcludedTags.value.includes(t)));

	// Свёрнутый вид показывает первые N тегов В ИСХОДНОМ ПОРЯДКЕ. Никакого enabled-first
	// переупорядочивания: при toggle меняется только класс чипа, а не его позиция - иначе теги
	// перепрыгивают под курсором и v-for путает элементы местами.
	const visibleTags = computed(() => {
		if (tagsExpanded.value || allTags.value.length <= MAX_COLLAPSED_TAGS) return allTags.value;
		return allTags.value.slice(0, MAX_COLLAPSED_TAGS);
	});

	const hiddenTagsCount = computed(() => {
		if (tagsExpanded.value || allTags.value.length <= MAX_COLLAPSED_TAGS) return 0;
		return allTags.value.length - visibleTags.value.length;
	});

	// Переход auto→manual обязан ЗАСЕЯТЬ localExcludedTags текущим авто-набором, иначе первый же
	// клик по одному тегу инвертирует весь выбор: в auto "исключено = всё сверх лимита", а пустой
	// localExcludedTags в manual означает "исключён только кликнутый" → остальные скопом включаются.
	function switchToManual(): void {
		if (localTagSelectionMode.value === 'auto') {
			localExcludedTags.value = [...uiExcludedTags.value];
			localTagSelectionMode.value = 'manual';
		}
	}

	function toggleTag(tag: string): void {
		switchToManual();
		const idx = localExcludedTags.value.indexOf(tag);
		if (idx === -1) localExcludedTags.value.push(tag);
		else localExcludedTags.value.splice(idx, 1);
		onCommit();
	}

	function enableAllTags(): void {
		localExcludedTags.value = [];
		localTagSelectionMode.value = 'manual';
		onCommit();
	}

	function disableAllTags(): void {
		localExcludedTags.value = [...allTags.value];
		localTagSelectionMode.value = 'manual';
		onCommit();
	}

	function resync(s: CardTagsSettings): void {
		localExcludedTags.value = Array.isArray(s.excludedTags) ? [...s.excludedTags] : [];
		localTagSelectionMode.value = s.tagSelectionMode ?? 'auto';
	}

	return {
		MAX_COLLAPSED_TAGS,
		tagsExpanded,
		localExcludedTags,
		localTagSelectionMode,
		allTags,
		uiExcludedTags,
		enabledTags,
		visibleTags,
		hiddenTagsCount,
		toggleTag,
		enableAllTags,
		disableAllTags,
		resync,
	};
}
