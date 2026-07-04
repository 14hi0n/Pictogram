import { ref, computed, reactive, watch } from 'vue';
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
 * Все четыре хука вызываются ЗДЕСЬ, на уровне карточки - а значит их состояние живо всегда,
 * независимо от того, раскрыта карточка или нет. Это критично: бейджик "Теги X/Y" в шапке виден
 * на свёрнутой карточке, поэтому tagsFlag обязан считаться из живого tags.allTags/enabledTags,
 * а не из данных, которые производит компонент под v-if="expanded".
 *
 * Домены сгруппированы через reactive() - вложенные ref/computed разворачиваются автоматически
 * и в скрипте, и в шаблоне потребителя (channel.localChannelID, а не channel.localChannelID.value).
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
	const expansion = reactive(useCardExpansion());

	const localDescription = ref(props.item.settings.customDescription ?? '');

	const channelHook = useCardChannel(props, onUpdateChannel);
	const channel = reactive(channelHook);

	const templateHook = useCardTemplate({ item: props.item }, channelHook.effectiveChannel, emitUpdate);
	const template = reactive(templateHook);

	const tagsHook = useCardTags({ item: props.item }, templateHook.effectiveTemplate, emitUpdate);
	const tags = reactive(tagsHook);

	const hasAnyTagVar = computed(() =>
		templateHook.templateVars.value.hasTags || templateHook.templateVars.value.hasAllTags
	);

	const hasTagsHint = computed(() =>
		tagsHook.allTags.value.length > 0 && !!templateHook.effectiveTemplate.value && !hasAnyTagVar.value
	);

	const hasAnyControls = computed(() =>
		templateHook.templateVars.value.hasDesc || hasAnyTagVar.value || hasTagsHint.value
	);

	// Готовая вью-модель для шапки BaseQueueCard - считается из живых тег-computed, не из-под v-if.
	const tagsFlag = computed(() =>
		(tagsHook.allTags.value.length > 0 && hasAnyTagVar.value)
			? { enabled: tagsHook.enabledTags.value.length, total: tagsHook.allTags.value.length }
			: null
	);

	// Не deep: props.item.settings всегда приходит новым объектом целиком (см. PostQueueManager.getQueue() /
	// normalizeQueueEntry - каждое чтение строит settings заново, мутаций "на месте" в пайплайне нет),
	// так что смены ссылки достаточно, чтобы поймать любое реальное изменение.
	watch(() => props.item.settings, (s) => {
		localDescription.value = s.customDescription ?? '';
		templateHook.resync(s);
		tagsHook.resync(s);
	});

	function buildSettings(): PostSettings {
		return {
			customDescription:   localDescription.value,
			captionTemplate:     templateHook.localOverrideTemplate.value,
			captionTemplateMode: templateHook.localCaptionTemplateMode.value,
			includeCharacterTags: true,
			includeCopyrightTags: true,
			disableLinks: false,
			excludedTags:        [...tagsHook.localExcludedTags.value],
			tagSelectionMode:    tagsHook.localTagSelectionMode.value,
		};
	}

	function emitUpdate(): void {
		onUpdateSettings(props.item.id, buildSettings());
	}

	return {
		expansion,
		channel,
		template,
		tags,
		localDescription,
		hasAnyTagVar,
		hasTagsHint,
		hasAnyControls,
		tagsFlag,
		buildSettings,
		emitUpdate,
	};
}
