<template>
	<div class="template-textarea" :class="`template-textarea--${variant}`">
		<textarea
			ref="el"
			:value="modelValue"
			class="template-textarea__input"
			:placeholder="placeholder"
			:rows="rows"
			@input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
		></textarea>
		<div class="template-textarea__vars">
			<span v-if="label" class="template-textarea__vars-label">{{ label }}</span>
			<button
				v-for="v in TEMPLATE_VARS"
				:key="v"
				class="template-textarea__var-chip"
				@click="insert(v)"
			>{{ v }}</button>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue';
import { TEMPLATE_VARS } from '@/shared/constants/templates';
import { insertAtCursor } from '@/utils/insertAtCursor';

/**
 * Общий редактор шаблона подписи: textarea + чипы переменных, вставляющие переменную по позиции курсора.
 * Держит собственный ref на textarea и сам применяет вставку - наружу отдаёт только v-model (update:modelValue),
 * поэтому побочные эффекты (у карточек - смена режима/коммит) живут в сеттере v-model вызывающего, а не здесь.
 * Используется и карточным слоем, и настройками каналов - единый источник этой вёрстки/логики.
 */
const props = withDefaults(defineProps<{
	modelValue: string;
	variant?: 'single' | 'group';
	rows?: number;
	placeholder?: string;
	/** Необязательная подпись слева от чипов переменных (в настройках - «Переменные:»). */
	label?: string;
}>(), {
	variant: 'single',
	rows: 8,
	placeholder: '',
	label: '',
});

const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>();

const el = ref<HTMLTextAreaElement | null>(null);

function insert(variable: string): void {
	const { text, caret } = insertAtCursor(el.value, props.modelValue, variable);
	emit('update:modelValue', text);
	nextTick(() => {
		if (!el.value) return;
		el.value.selectionStart = el.value.selectionEnd = caret;
		el.value.focus();
	});
}
</script>

<style scoped lang="scss">
.template-textarea {
	display: flex;
	flex-direction: column;
	gap: 3px;

	&__input {
		width: 100%;
		padding: 7px 9px;
		border: 1px solid $sp-border-input;
		border-radius: 6px;
		font-size: 0.857rem;
		font-family: inherit;
		resize: vertical;
		outline: none;
		color: $sp-text;
		background: $sp-bg-card;
		box-sizing: border-box;
	}

	&--single &__input:focus { border-color: $sp-primary; }
	&--group  &__input:focus { border-color: $sp-accent; }

	&__vars {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px;
		margin-top: 2px;

		&-label {
			font-size: 0.714rem;
			color: $sp-text-light;
			font-weight: 600;
		}
	}

	&__var-chip {
		font-size: 0.714rem;
		padding: 1px 6px;
		border-radius: 4px;
		cursor: pointer;
		font-family: monospace;
		transition: background 0.1s;
	}
	&--single &__var-chip {
		border: 1px solid $sp-chip-border;
		background: $sp-chip-bg;
		color: $sp-chip-text;
		@media (hover: hover) { &:hover { background: $sp-chip-hover; } }
	}
	&--group &__var-chip {
		border: 1px solid $sp-chip-accent-border;
		background: $sp-chip-accent-bg;
		color: $sp-chip-accent-text;
		@media (hover: hover) { &:hover { background: $sp-chip-accent-hover; } }
	}
}
</style>
