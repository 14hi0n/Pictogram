/**
 * Русская плюрализация слова «элемент» по числу: 1 элемент, 2 элемента, 5 элементов.
 * Учитывает исключения 11-14 ("11 элементов", не "11 элемент").
 */
export function itemsWord(count: number): string {
	if (count % 10 === 1 && count % 100 !== 11) return 'элемент';
	if ([2, 3, 4].includes(count % 10) && ![12, 13, 14].includes(count % 100)) return 'элемента';
	return 'элементов';
}
