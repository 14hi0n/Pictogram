<template>
	<div class="size-stepper">
		<button class="size-stepper__btn" @click="emit('change', value - 1)">−</button>
		<input
			v-if="editing"
			ref="inputEl"
			v-model="draft"
			class="size-stepper__input"
			type="number"
			@blur="commit"
			@keydown.enter="commit"
			@keydown.escape="editing = false"
		/>
		<span v-else class="size-stepper__value" @click="startEdit">{{ value }}%</span>
		<button class="size-stepper__btn" @click="emit('change', value + 1)">+</button>
	</div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue';

/**
 * Управление одним числовым параметром «в процентах»: кнопки ±1 и инлайн-редактирование по клику
 * на значение. Собственное состояние редактирования держит внутри - наружу только текущее value (проп)
 * и событие change с новым числом. Коммит применяет значение по blur/Enter, Escape отменяет.
 */
const props = defineProps<{ value: number }>();
const emit = defineEmits<{ (e: 'change', value: number): void }>();

const editing = ref(false);
const draft = ref('');
const inputEl = ref<HTMLInputElement | null>(null);

async function startEdit(): Promise<void> {
	draft.value = String(props.value);
	editing.value = true;
	await nextTick();
	inputEl.value?.select();
	inputEl.value?.focus();
}

function commit(): void {
	// blur может прийти уже после Escape (editing сброшен) - тогда ничего не коммитим.
	if (!editing.value) return;
	const n = parseInt(draft.value, 10);
	if (!isNaN(n)) emit('change', n);
	editing.value = false;
}
</script>

<style scoped lang="scss">
.size-stepper {
	display: flex;
	align-items: center;
	gap: 6px;

	&__btn {
		width: 28px;
		height: 28px;
		border: 1px solid $sp-border-input;
		border-radius: 6px;
		background: $sp-bg-editor;
		color: $sp-text;
		font-size: 1.143rem;
		line-height: 1;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.12s;
		flex-shrink: 0;

		@media (hover: hover) {
			&:hover:not(:disabled) { border-color: $sp-primary; color: $sp-primary; }
		}

		&:disabled { opacity: 0.35; cursor: not-allowed; }
	}

	&__value {
		min-width: 36px;
		text-align: center;
		font-size: 0.929rem;
		font-weight: 600;
		color: $sp-text;
		font-variant-numeric: tabular-nums;
		cursor: pointer;
		border-radius: 4px;
		padding: 1px 4px;
		@media (hover: hover) { &:hover { color: $sp-primary; } }
	}

	&__input {
		width: 52px;
		text-align: center;
		font-size: 0.929rem;
		font-weight: 600;
		color: $sp-text;
		font-variant-numeric: tabular-nums;
		font-family: inherit;
		border: 1px solid $sp-primary;
		border-radius: 4px;
		background: $sp-bg-card;
		outline: none;
		padding: 0 2px;
		height: 22px;
		&::-webkit-outer-spin-button,
		&::-webkit-inner-spin-button { -webkit-appearance: none; }
		-moz-appearance: textfield;
		appearance: textfield;
	}
}
</style>
