import { ref, computed, watch } from 'vue';
import { Channel } from '@/models/Channel';
import { PostSettings } from '@/models/PostSettings';
import { TagItem } from '@/models/TagItem';
import { useCardExpansion } from './useCardExpansion';
import { useCardChannel } from './useCardChannel';
import { useCardTemplate } from './useCardTemplate';
import { useCardTags } from './useCardTags';

export interface CardEditorItem {
	id: string;
	targetChannelID?: string | null;
	settings: PostSettings;
	hashtags: TagItem[];
}

/**
 * Композиционный слой поверх useCardExpansion/useCardChannel/useCardTemplate/useCardTags.
 * Сам не хранит доменное состояние (кроме localDescription - однополевого, не стоящего отдельного хука),
 * а собирает сквозные computed (hasAnyTagVar/hasTagsHint/hasAnyControls зависят от Template И Tags разом)
 * и buildSettings/emitUpdate - единственное место, которому по определению положено видеть всё сразу.
 */
export function useCardEditor(
	props: Readonly<{
		item: CardEditorItem;
		channels: Channel[];
		activeChatID: string | null;
	}>,
	onUpdateSettings: (id: string, settings: PostSettings) => void,
	onUpdateChannel: (id: string, channelID: string | null) => void,
) {
	const { expanded, overrideExpanded, tagsExpanded } = useCardExpansion();

	const localDescription = ref(props.item.settings.customDescription ?? '');

	const {
		localChannelID, effectiveChannel, effectiveChannelName, onChannelChange,
	} = useCardChannel(props, onUpdateChannel);

	const {
		overrideEl, localOverrideTemplate, localCaptionTemplateMode, effectiveTemplate,
		isTemplateOverridden, templateVars, insertVar, overrideTemplateDraft,
		isSyncNeeded, syncToGlobal, resync: resyncTemplate,
	} = useCardTemplate({ item: props.item }, effectiveChannel, emitUpdate);

	const {
		TAGS_VISIBLE, localExcludedTags, localTagSelectionMode,
		characterTags, copyrightTags, allTags, uiExcludedTags, enabledTags, disabledTags,
		visibleTags, hiddenTagsCount, toggleTag, enableAllTags, disableAllTags,
		resync: resyncTags,
	} = useCardTags({ item: props.item }, effectiveTemplate, tagsExpanded, emitUpdate);

	const hasAnyTagVar = computed(() =>
		templateVars.value.hasTags || templateVars.value.hasAllTags
	);

	const hasTagsHint = computed(() =>
		allTags.value.length > 0 && !!effectiveTemplate.value && !hasAnyTagVar.value
	);

	const hasAnyControls = computed(() =>
		templateVars.value.hasDesc || hasAnyTagVar.value || hasTagsHint.value
	);

	// Готовая вью-модель для шапки BaseQueueCard - сама карточка не должна знать формулу "когда показывать тег-флаг".
	const tagsFlag = computed(() =>
		(allTags.value.length > 0 && hasAnyTagVar.value)
			? { enabled: enabledTags.value.length, total: allTags.value.length }
			: null
	);

	// Не deep: props.item.settings всегда приходит новым объектом целиком (см. PostQueueManager.getQueue() /
	// normalizeQueueEntry - каждое чтение строит settings заново, мутаций "на месте" в пайплайне нет),
	// так что смены ссылки достаточно, чтобы поймать любое реальное изменение.
	watch(() => props.item.settings, (s) => {
		localDescription.value = s.customDescription ?? '';
		resyncTemplate(s);
		resyncTags(s);
	});

	function buildSettings(): PostSettings {
		return {
			customDescription:   localDescription.value,
			captionTemplate:     localOverrideTemplate.value,
			captionTemplateMode: localCaptionTemplateMode.value,
			includeCharacterTags: true,
			includeCopyrightTags: true,
			disableLinks: false,
			excludedTags:        [...localExcludedTags.value],
			tagSelectionMode:    localTagSelectionMode.value,
		};
	}

	function emitUpdate(): void {
		onUpdateSettings(props.item.id, buildSettings());
	}

	return {
		TAGS_VISIBLE,
		expanded,
		overrideExpanded,
		tagsExpanded,
		overrideEl,
		localChannelID,
		localDescription,
		localExcludedTags,
		localOverrideTemplate,
		localTagSelectionMode,
		localCaptionTemplateMode,
		effectiveChannel,
		effectiveTemplate,
		isTemplateOverridden,
		templateVars,
		effectiveChannelName,
		hasAnyTagVar,
		hasTagsHint,
		hasAnyControls,
		tagsFlag,
		characterTags,
		copyrightTags,
		allTags,
		uiExcludedTags,
		disabledTags,
		visibleTags,
		hiddenTagsCount,
		buildSettings,
		emitUpdate,
		toggleTag,
		enableAllTags,
		disableAllTags,
		insertVar,
		overrideTemplateDraft,
		isSyncNeeded,
		syncToGlobal,
		onChannelChange,
	};
}
