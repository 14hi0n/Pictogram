/**
 * Вставляет `snippet` в `text` по позиции курсора в textarea `el` (или в конец, если el недоступен).
 * Чистая функция: возвращает новый текст и позицию курсора после вставки, но САМА не трогает el.value
 * и не двигает курсор - это делает вызывающий уже после реактивного обновления модели (nextTick).
 */
export function insertAtCursor(
	el: HTMLTextAreaElement | null | undefined,
	text: string,
	snippet: string,
): { text: string; caret: number } {
	if (!el) {
		return { text: text + snippet, caret: text.length + snippet.length };
	}
	const start = el.selectionStart ?? text.length;
	const end = el.selectionEnd ?? text.length;
	return {
		text: text.slice(0, start) + snippet + text.slice(end),
		caret: start + snippet.length,
	};
}
