import { ref } from 'vue';

/**
 * Чистое UI-состояние раскрытия секций карточки очереди.
 * Ни от чего не зависит и ничего не коммитит - только видимость.
 * tagsExpanded сюда не входит - он живёт в useCardTags (рядом с visibleTags, который от него зависит).
 */
export function useCardExpansion() {
	const expanded         = ref(false);
	const overrideExpanded = ref(false);

	return { expanded, overrideExpanded };
}
