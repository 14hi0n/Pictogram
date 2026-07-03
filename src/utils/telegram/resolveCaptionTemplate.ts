export type CaptionTemplateMode = 'channel_default' | 'custom';

/**
 * Backward-compat инференс режима: явный captionTemplateMode в приоритете,
 * иначе - по непустому содержимому captionTemplate (для элементов очереди,
 * созданных до появления поля captionTemplateMode).
 */
export function inferCaptionTemplateMode(
	mode: CaptionTemplateMode | undefined,
	captionTemplate: string | undefined,
): CaptionTemplateMode {
	if (mode) return mode;
	return captionTemplate?.trim() ? 'custom' : 'channel_default';
}

/**
 * Единая формула выбора итоговой строки шаблона: custom > channel_default > legacy-инференс.
 * Один и тот же результат обязаны получать и UI-превью (useCardEditor.effectiveTemplate),
 * и реальная отправка (TelegramMediaSender) - на одних и тех же входных данных.
 */
export function resolveItemTemplate(
	captionTemplateMode: CaptionTemplateMode | undefined,
	captionTemplate: string | undefined,
	channelDefaultTemplate: string,
): string {
	const mode = inferCaptionTemplateMode(captionTemplateMode, captionTemplate);
	return mode === 'custom' ? (captionTemplate ?? '') : channelDefaultTemplate;
}
