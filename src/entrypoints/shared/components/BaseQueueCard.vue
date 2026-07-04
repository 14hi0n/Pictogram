<template>
	<div
		class="base-queue-card"
		:class="[
			`base-queue-card--${variant}`,
			{ 'base-queue-card--disabled': !enabled, 'base-queue-card--selected': selected },
		]"
	>
		<!-- Шапка -->
		<div class="base-queue-card__header" @click="$emit('update:expanded', !expanded)">
			<AppCheckbox
				class="base-queue-card__select"
				:model-value="selected ?? false"
				:variant="checkboxVariant"
				title="Выбрать для отправки группой"
				@update:model-value="$emit('select', id)"
				@click.stop
			/>

			<div class="base-queue-card__preview">
				<slot name="preview" />
			</div>

			<div class="base-queue-card__meta">
				<div class="base-queue-card__title">{{ title }}</div>
				<div class="base-queue-card__date">{{ formattedDate }}</div>
				<div class="base-queue-card__flags">
					<span v-if="tagsFlag" class="base-queue-card__flag base-queue-card__flag--tags-on">Теги {{ tagsFlag.enabled }}/{{ tagsFlag.total }}</span>
					<span v-if="effectiveChannelName" class="base-queue-card__flag base-queue-card__flag--channel">{{ effectiveChannelName }}</span>
					<span v-if="isTemplateOverridden" class="base-queue-card__flag base-queue-card__flag--override">Свой шаблон</span>
				</div>
			</div>

			<div class="base-queue-card__controls">
				<button class="base-queue-card__control-btn" :class="enabled ? 'base-queue-card__control-btn--active' : 'base-queue-card__control-btn--muted'" :title="enabled ? 'Выключить' : 'Включить'" @click.stop="$emit('toggle', id)">
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
						<polyline v-if="enabled" points="20 6 9 17 4 12" />
						<line v-else x1="5" y1="12" x2="19" y2="12" />
					</svg>
				</button>
				<button class="base-queue-card__control-btn base-queue-card__control-btn--muted">
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
						<polyline v-if="expanded" points="18 15 12 9 6 15" />
						<polyline v-else points="6 9 12 15 18 9" />
					</svg>
				</button>
			</div>
		</div>

		<!-- Редактор: содержимое целиком приходит от вызывающей карточки через слоты -->
		<div v-if="expanded" class="base-queue-card__editor">
			<slot name="editor-top" />
			<slot name="body" />
			<div class="base-queue-card__editor-footer">
				<slot name="footer-actions" :isSending="isSending ?? false" />
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import AppCheckbox from './AppCheckbox.vue';

const props = withDefaults(defineProps<{
	variant: 'single' | 'group';
	id: string;
	enabled: boolean;
	selected?: boolean;
	isSending?: boolean;
	addedAt: number;
	title: string;

	expanded: boolean;

	/** Сводные данные для шапки - вычисляются вызывающей стороной, сама карточка ничего не знает про домены тегов/шаблона/канала. */
	tagsFlag: { enabled: number; total: number } | null;
	effectiveChannelName: string | null;
	isTemplateOverridden: boolean;
}>(), {
	selected: false,
	isSending: false,
});

defineEmits<{
	(e: 'update:expanded', value: boolean): void;
	(e: 'toggle', id: string): void;
	(e: 'select', id: string): void;
}>();

defineSlots<{
	preview(): any;
	'editor-top'(): any;
	body(): any;
	'footer-actions'(props: { isSending: boolean }): any;
}>();

const checkboxVariant = computed(() => (props.variant === 'group' ? 'accent' : 'primary'));

const formattedDate = computed(() =>
	new Date(props.addedAt).toLocaleDateString('ru-RU', {
		day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
	})
);
</script>

<style scoped lang="scss">
.base-queue-card {
	background: $sp-bg-card;
	border-radius: 10px;
	overflow: hidden;
	box-shadow: 0 1px 3px rgba(0,0,0,0.08);
	transition: opacity 0.2s, border-color 0.15s;

	&--disabled { opacity: 0.45; }

	&--single {
		border: 1px solid $sp-border-card;
		&.base-queue-card--selected { border-color: $sp-primary; box-shadow: 0 0 0 2px $sp-primary-a15; }
	}

	&--group {
		border: 2px solid $sp-border-accent;
		&.base-queue-card--selected { border-color: $sp-accent; box-shadow: 0 0 0 2px $sp-accent-a20; }
	}

	&__header {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px;
		cursor: pointer;
		user-select: none;
		@media (hover: hover) { &:hover { background: $sp-bg-editor; } }
	}

	&__select {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		cursor: pointer;
		padding: 2px;
	}

	&__preview { flex-shrink: 0; }

	&__meta { flex: 1; min-width: 0; }

	&__title {
		font-size: 0.857rem;
		font-weight: 600;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	&--single &__title { color: $sp-primary; }
	&--group  &__title { color: $sp-accent; font-weight: 700; }

	&__date { font-size: 0.786rem; color: $sp-text-light; }

	&__flags {
		display: flex;
		gap: 4px;
		margin-top: 3px;
		flex-wrap: wrap;
	}

	&__flag {
		font-size: 0.714rem;
		padding: 1px 5px;
		border-radius: 3px;
		font-weight: 500;
		&--tags-on  { background: $sp-bg-accent; color: $sp-accent-dark; }
		&--channel  { background: $sp-border-light; color: $sp-text-muted; }
		&--override { background: $sp-chip-bg; color: $sp-notice-icon; }
	}

	&__controls {
		display: flex;
		flex-direction: column;
		gap: 4px;
		flex-shrink: 0;
	}

	&__control-btn {
		width: 28px;
		height: 28px;
		border: 1px solid $sp-border;
		border-radius: 6px;
		background: $sp-bg-editor;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.12s;
		svg { width: 13px; height: 13px; }
		@media (hover: hover) {
			&:hover { background: $sp-bg-hover; }
			&--muted:hover { color: $sp-text-muted; }
		}
		&--muted { color: $sp-text-faint; }
	}

	&--single &__control-btn--active { background: $sp-primary; border-color: $sp-primary; color: $sp-on-primary; }
	&--group  &__control-btn--active { background: $sp-accent;  border-color: $sp-accent;  color: $sp-on-accent; }

	&__editor {
		padding: 10px 12px 12px;
		display: flex;
		flex-direction: column;
		gap: 10px;

		&-footer { display: flex; gap: 5px; justify-content: flex-end; }
	}

	&--single &__editor { border-top: 1px solid $sp-border-light; background: $sp-bg-editor; }
	&--group  &__editor { border-top: 1px solid $sp-bg-accent;   background: $sp-bg-accent-soft; }
}
</style>
