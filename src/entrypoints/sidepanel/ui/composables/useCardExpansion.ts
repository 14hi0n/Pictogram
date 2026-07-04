import { ref } from 'vue';

/**
 * Чистое UI-состояние раскрытия секций карточки очереди.
 * Ни от чего не зависит и ничего не коммитит - только видимость.
 */
export function useCardExpansion() {
	const expanded         = ref(false);
	const overrideExpanded = ref(false);
	const tagsExpanded      = ref(false);

	return { expanded, overrideExpanded, tagsExpanded };
}
