import { ref, computed, ComputedRef } from 'vue';
import { Channel } from '@/models/Channel';
import { getTemplateVariables } from '@/utils/telegram/templateVariables';
import { resolveItemTemplate, inferCaptionTemplateMode, CaptionTemplateMode } from '@/utils/telegram/resolveCaptionTemplate';

export interface CardTemplateSettings {
	captionTemplate: string;
	captionTemplateMode?: CaptionTemplateMode;
}

export interface CardTemplateItem {
	settings: CardTemplateSettings;
}

/** Шаблон подписи карточки очереди: наследование от канала, override, вставка переменных. */
export function useCardTemplate(
	props: Readonly<{ item: CardTemplateItem }>,
	effectiveChannel: ComputedRef<Channel | null>,
	onCommit: () => void,
) {
	const localOverrideTemplate = ref(props.item.settings.captionTemplate ?? '');
	const localCaptionTemplateMode = ref<CaptionTemplateMode>(
		inferCaptionTemplateMode(props.item.settings.captionTemplateMode, props.item.settings.captionTemplate)
	);

	const effectiveTemplate = computed(() =>
		resolveItemTemplate(
			localCaptionTemplateMode.value,
			localOverrideTemplate.value,
			effectiveChannel.value?.defaults.captionTemplate ?? '',
		)
	);

	const isTemplateOverridden = computed(() => localCaptionTemplateMode.value === 'custom');

	const templateVars = computed(() => getTemplateVariables(effectiveTemplate.value));

	const overrideTemplateDraft = computed({
		get: () => effectiveTemplate.value,
		set: (val: string) => {
			localOverrideTemplate.value = val;
			const channelDefault = effectiveChannel.value?.defaults.captionTemplate ?? '';
			if (val === channelDefault) {
				localCaptionTemplateMode.value = 'channel_default';
			} else {
				localCaptionTemplateMode.value = 'custom';
			}
			onCommit();
		},
	});

	const isSyncNeeded = computed(() =>
		localCaptionTemplateMode.value === 'custom' &&
		localOverrideTemplate.value !== (effectiveChannel.value?.defaults.captionTemplate ?? '')
	);

	function syncToGlobal(): void {
		localOverrideTemplate.value = '';
		localCaptionTemplateMode.value = 'channel_default';
		onCommit();
	}

	function resync(s: CardTemplateSettings): void {
		localOverrideTemplate.value = s.captionTemplate ?? '';
		localCaptionTemplateMode.value = inferCaptionTemplateMode(s.captionTemplateMode, s.captionTemplate);
	}

	return {
		localOverrideTemplate,
		localCaptionTemplateMode,
		effectiveTemplate,
		isTemplateOverridden,
		templateVars,
		overrideTemplateDraft,
		isSyncNeeded,
		syncToGlobal,
		resync,
	};
}
