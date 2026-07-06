import { buildGroupItem } from '@/utils/queue/groupItems';
import { PostQueueItem } from '@/models/PostQueueItem';
import { PostSettings, defaultPostSettings } from '@/models/PostSettings';
import { MediaType } from '@/models/MediaType';

let idCounter = 0;

function makeItem(overrides: {
	hashtags?: PostQueueItem['hashtags'];
	desc?: string;
	excludedTags?: string[];
	captionTemplate?: string;
	captionTemplateMode?: PostSettings['captionTemplateMode'];
} = {}): PostQueueItem {
	return {
		id: `item-${idCounter++}`,
		mediaUrl: 'https://example.com/img.jpg',
		mediaType: MediaType.Photo,
		pageUrl: 'https://example.com/post',
		sourceUrl: 'https://example.com/source',
		hashtags: overrides.hashtags ?? [],
		targetChannelID: null,
		settings: {
			...defaultPostSettings,
			customDescription: overrides.desc ?? '',
			excludedTags: overrides.excludedTags ?? [],
			captionTemplate: overrides.captionTemplate ?? '',
			captionTemplateMode: overrides.captionTemplateMode,
		},
		enabled: true,
		addedAt: Date.now(),
	};
}

const OPTS = { id: 'group-1', addedAt: 111, targetChannelID: 'chan-1' };

describe('buildGroupItem', () => {
	test('переносит id/addedAt/targetChannelID из opts и ставит type=group', () => {
		const { group } = buildGroupItem([makeItem(), makeItem()], OPTS);
		expect(group.type).toBe('group');
		expect(group.id).toBe('group-1');
		expect(group.addedAt).toBe(111);
		expect(group.targetChannelID).toBe('chan-1');
		expect(group.enabled).toBe(true);
	});

	test('объединяет и дедуплицирует теги', () => {
		const { group } = buildGroupItem(
			[
				makeItem({ hashtags: [{ label: 'character', tags: ['#miku', '#reimu'] }] }),
				makeItem({ hashtags: [{ label: 'character', tags: ['#miku', '#marisa'] }] }),
			],
			OPTS,
		);
		const chars = group.hashtags.find(g => g.label === 'character')?.tags ?? [];
		expect(chars).toEqual(['#miku', '#reimu', '#marisa']);
	});

	test('объединяет описания без дублей', () => {
		const { group } = buildGroupItem(
			[makeItem({ desc: 'A' }), makeItem({ desc: 'A' }), makeItem({ desc: 'B' })],
			OPTS,
		);
		expect(group.settings.customDescription).toBe('A\nB');
	});

	test('excluded: тег исключён, если исключён в любом посте И есть в объединённом наборе', () => {
		const { group } = buildGroupItem(
			[
				makeItem({ hashtags: [{ label: 'character', tags: ['#a', '#b'] }], excludedTags: ['#a'] }),
				makeItem({ hashtags: [{ label: 'character', tags: ['#b', '#c'] }], excludedTags: ['#missing'] }),
			],
			OPTS,
		);
		// #a исключён в первом посте и присутствует в merged → остаётся исключённым.
		expect(group.settings.excludedTags).toContain('#a');
		// #missing исключён, но его нет в объединённом наборе тегов → отбрасывается.
		expect(group.settings.excludedTags).not.toContain('#missing');
	});

	test('общий кастомный шаблон у всех → режим custom, шаблон сохраняется', () => {
		const { group, differentTemplates } = buildGroupItem(
			[
				makeItem({ captionTemplate: '{{tags}}', captionTemplateMode: 'custom' }),
				makeItem({ captionTemplate: '{{tags}}', captionTemplateMode: 'custom' }),
			],
			OPTS,
		);
		expect(group.settings.captionTemplateMode).toBe('custom');
		expect(group.settings.captionTemplate).toBe('{{tags}}');
		expect(differentTemplates).toBe(false);
	});

	test('разные кастомные шаблоны → channel_default + differentTemplates=true', () => {
		const { group, differentTemplates } = buildGroupItem(
			[
				makeItem({ captionTemplate: '{{tags}}', captionTemplateMode: 'custom' }),
				makeItem({ captionTemplate: '{{desc}}', captionTemplateMode: 'custom' }),
			],
			OPTS,
		);
		expect(group.settings.captionTemplateMode).toBe('channel_default');
		expect(group.settings.captionTemplate).toBe('');
		expect(differentTemplates).toBe(true);
	});

	test('никто не кастомный → channel_default, differentTemplates=false', () => {
		const { group, differentTemplates } = buildGroupItem(
			[
				makeItem({ captionTemplateMode: 'channel_default' }),
				makeItem({ captionTemplateMode: 'channel_default' }),
			],
			OPTS,
		);
		expect(group.settings.captionTemplateMode).toBe('channel_default');
		expect(differentTemplates).toBe(false);
	});

	test('часть кастомных, часть нет → channel_default + differentTemplates=true', () => {
		const { group, differentTemplates } = buildGroupItem(
			[
				makeItem({ captionTemplate: '{{tags}}', captionTemplateMode: 'custom' }),
				makeItem({ captionTemplateMode: 'channel_default' }),
			],
			OPTS,
		);
		expect(group.settings.captionTemplateMode).toBe('channel_default');
		expect(differentTemplates).toBe(true);
	});

	test('members отражают исходные посты, originalItems сохранены', () => {
		const a = makeItem();
		const b = makeItem();
		const { group } = buildGroupItem([a, b], OPTS);
		expect(group.members.map(m => m.id)).toEqual([a.id, b.id]);
		expect(group.originalItems).toEqual([a, b]);
	});
});
