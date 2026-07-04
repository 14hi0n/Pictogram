import { ref, computed, nextTick, ComputedRef } from 'vue';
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
	const overrideEl = ref<HTMLTextAreaElement | null>(null);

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

	function insertVar(variable: string): void {
		const el   = overrideEl.value;
		const text = effectiveTemplate.value;
		if (!el) {
			localOverrideTemplate.value = text + variable;
			localCaptionTemplateMode.value = 'custom';
			onCommit();
			return;
		}
		const start = el.selectionStart ?? text.length;
		const end   = el.selectionEnd   ?? text.length;
		localOverrideTemplate.value = text.slice(0, start) + variable + text.slice(end);
		localCaptionTemplateMode.value = 'custom';
		onCommit();
		nextTick(() => { el.selectionStart = el.selectionEnd = start + variable.length; el.focus(); });
	}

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
		overrideEl,
		localOverrideTemplate,
		localCaptionTemplateMode,
		effectiveTemplate,
		isTemplateOverridden,
		templateVars,
		insertVar,
		overrideTemplateDraft,
		isSyncNeeded,
		syncToGlobal,
		resync,
	};
}
