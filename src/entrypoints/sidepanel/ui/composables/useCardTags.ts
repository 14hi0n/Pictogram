import { ref, computed, ComputedRef, Ref } from 'vue';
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

/** Редактор тегов карточки очереди: auto/manual режим, пагинация видимых чипов. */
export function useCardTags(
	props: Readonly<{ item: CardTagsItem }>,
	effectiveTemplate: ComputedRef<string>,
	tagsExpanded: Ref<boolean>,
	onCommit: () => void,
) {
	const TAGS_VISIBLE = 12;

	const localExcludedTags = ref<string[]>(Array.isArray(props.item.settings.excludedTags) ? [...props.item.settings.excludedTags] : []);
	const localTagSelectionMode = ref<'auto' | 'manual'>(props.item.settings.tagSelectionMode ?? 'auto');

	// Defense-in-depth: props.item обычно приходит из очереди (уже нормализована в PostQueueManager.getQueue()),
	// но composable переиспользуем и generically типизирован через CardTagsItem - страхуемся и здесь.
	const safeHashtags = computed(() => Array.isArray(props.item.hashtags) ? props.item.hashtags : []);

	const characterTags = computed(() =>
		safeHashtags.value
			.filter((g: TagItem) => g.label !== 'copyright')
			.flatMap((g: TagItem) => g.tags)
	);
	const copyrightTags = computed(() =>
		safeHashtags.value.find((g: TagItem) => g.label === 'copyright')?.tags ?? []
	);
	const allTags = computed(() => [...characterTags.value, ...copyrightTags.value]);

	const uiExcludedTags = computed(() => {
		if (localTagSelectionMode.value === 'manual') return localExcludedTags.value;
		// Auto mode: derive chip state from the effective template's limit, not from stored excludedTags
		// (stored excludedTags may be stale if the channel template modifier was later removed).
		const limit = parseTagsLimit(effectiveTemplate.value);
		if (limit !== null) return allTags.value.slice(limit);
		return [];
	});

	const enabledTags  = computed(() => allTags.value.filter(t => !uiExcludedTags.value.includes(t)));
	const disabledTags = computed(() => allTags.value.filter(t => uiExcludedTags.value.includes(t)));

	const visibleTags = computed(() => {
		if (tagsExpanded.value || allTags.value.length <= TAGS_VISIBLE) return allTags.value;
		return [...enabledTags.value, ...disabledTags.value.slice(0, TAGS_VISIBLE)];
	});

	const hiddenTagsCount = computed(() => {
		if (tagsExpanded.value || allTags.value.length <= TAGS_VISIBLE) return 0;
		return allTags.value.length - visibleTags.value.length;
	});

	function toggleTag(tag: string): void {
		const idx = localExcludedTags.value.indexOf(tag);
		if (idx === -1) localExcludedTags.value.push(tag);
		else localExcludedTags.value.splice(idx, 1);
		localTagSelectionMode.value = 'manual';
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
		TAGS_VISIBLE,
		localExcludedTags,
		localTagSelectionMode,
		safeHashtags,
		characterTags,
		copyrightTags,
		allTags,
		uiExcludedTags,
		enabledTags,
		disabledTags,
		visibleTags,
		hiddenTagsCount,
		toggleTag,
		enableAllTags,
		disableAllTags,
		resync,
	};
}
