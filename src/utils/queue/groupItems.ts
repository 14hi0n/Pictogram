import { PostQueueItem } from '@/models/PostQueueItem';
import { PostQueueGroupItem, GroupMember } from '@/models/PostQueueGroupItem';
import { PostSettings } from '@/models/PostSettings';
import { inferCaptionTemplateMode } from '@/utils/telegram/resolveCaptionTemplate';
import { mergeTags, mergeDescriptions } from './mergeTags';

export interface BuildGroupOptions {
	id: string;
	addedAt: number;
	targetChannelID: string | null;
}

export interface BuildGroupResult {
	group: PostQueueGroupItem;
	/** true, если у постов были РАЗНЫЕ кастомные шаблоны - тогда группа падает на шаблон канала. */
	differentTemplates: boolean;
}

/**
 * Собирает PostQueueGroupItem (альбом) из набора одиночных постов: объединяет теги/описания/исключённые
 * теги и выводит режим шаблона альбома. Чистая функция - id/addedAt приходят снаружи (opts), поэтому
 * детерминирована и покрыта юнит-тестами. Валидация количества и сплайс очереди - забота вызывающего.
 */
export function buildGroupItem(items: PostQueueItem[], opts: BuildGroupOptions): BuildGroupResult {
	const hashtags = mergeTags(items);
	const mergedDesc = mergeDescriptions(items);

	// Тег исключён в группе, если был исключён хоть в одном исходном посте И присутствует в объединённом
	// наборе (теги, которых в merged-наборе нет, отбрасываются).
	const mergedTagSet = new Set(hashtags.flatMap(g => g.tags));
	const mergedExcludedTags = [
		...new Set(items.flatMap(i => i.settings.excludedTags ?? [])),
	].filter(t => mergedTagSet.has(t));

	// Шаблон группы: общий кастомный шаблон, если он один на всех постах; иначе - шаблон канала.
	const isCustom = (i: PostQueueItem) =>
		inferCaptionTemplateMode(i.settings.captionTemplateMode, i.settings.captionTemplate) === 'custom';
	const allCustom = items.every(isCustom);
	const customTemplates = allCustom ? [...new Set(items.map(i => i.settings.captionTemplate))] : [];
	const allShareSameCustom = allCustom && customTemplates.length === 1;

	const differentTemplates = !allShareSameCustom && items.some(isCustom);
	const groupTemplate = allShareSameCustom ? (customTemplates[0] ?? '') : '';
	const groupCaptionTemplateMode: 'channel_default' | 'custom' = allShareSameCustom ? 'custom' : 'channel_default';

	const settings: PostSettings = {
		customDescription: mergedDesc,
		captionTemplate: groupTemplate,
		captionTemplateMode: groupCaptionTemplateMode,
		includeCharacterTags: true,
		includeCopyrightTags: true,
		disableLinks: false,
		excludedTags: mergedExcludedTags,
	};

	const members: GroupMember[] = items.map((item) => ({
		id: item.id,
		mediaUrl: item.mediaUrl,
		mediaType: item.mediaType,
		sourceUrl: item.sourceUrl,
		pageUrl: item.pageUrl,
		thumbnailUrl: item.thumbnailUrl,
	}));

	const group: PostQueueGroupItem = {
		type: 'group',
		id: opts.id,
		members,
		originalItems: items,
		hashtags,
		targetChannelID: opts.targetChannelID,
		settings,
		enabled: true,
		addedAt: opts.addedAt,
	};

	return { group, differentTemplates };
}
