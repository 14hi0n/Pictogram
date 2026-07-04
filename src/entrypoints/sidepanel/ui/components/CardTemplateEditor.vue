<template>
	<div class="card-template-editor" :class="`card-template-editor--${variant}`">
		<button class="card-template-editor__toggle" @click="$emit('update:overrideExpanded', !overrideExpanded)">
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:10px;height:10px;flex-shrink:0">
				<polyline v-if="overrideExpanded" points="18 15 12 9 6 15" />
				<polyline v-else points="6 9 12 15 18 9" />
			</svg>
			Advanced
		</button>
		<div v-if="overrideExpanded" class="card-template-editor__field" style="margin-top:6px">
			<div class="card-template-editor__label-row">
				<label class="card-template-editor__label">Override template</label>
				<button v-if="isSyncNeeded" class="card-template-editor__sync-btn" @click="$emit('sync-to-global')">↺ Синхронизировать</button>
			</div>
			<textarea
				:ref="(el) => setOverrideElRef(el as HTMLTextAreaElement | null)"
				:value="overrideTemplate"
				class="card-template-editor__textarea"
				placeholder="Шаблон канала не задан"
				rows="8"
				@input="$emit('update:overrideTemplate', ($event.target as HTMLTextAreaElement).value)"
			></textarea>
			<div class="card-template-editor__vars">
				<button v-for="v in TEMPLATE_VARS" :key="v" class="card-template-editor__var-chip" @click="$emit('insert-var', v)">{{ v }}</button>
			</div>
			<slot name="advanced-extra" />
		</div>
	</div>
</template>

<script setup lang="ts">
import { TEMPLATE_VARS } from '@/shared/constants/templates';

defineProps<{
	variant: 'single' | 'group';
	overrideExpanded: boolean;
	overrideTemplate: string;
	isSyncNeeded: boolean;
	setOverrideElRef: (el: HTMLTextAreaElement | null) => void;
}>();

defineEmits<{
	(e: 'update:overrideExpanded', value: boolean): void;
	(e: 'update:overrideTemplate', value: string): void;
	(e: 'sync-to-global'): void;
	(e: 'insert-var', variable: string): void;
}>();

defineSlots<{
	'advanced-extra'(): any;
}>();
</script>

<style scoped lang="scss">
.card-template-editor {
	display: flex;
	flex-direction: column;

	&__toggle {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		background: none;
		border: none;
		padding: 2px 0;
		font-size: 0.786rem;
		font-weight: 600;
		color: $sp-text-label;
		cursor: pointer;
		text-transform: uppercase;
		letter-spacing: 0.4px;
		width: fit-content;
		@media (hover: hover) { &:hover { color: $sp-text-hint; } }
	}

	&__field { display: flex; flex-direction: column; gap: 6px; }

	&__label {
		font-size: 0.714rem;
		font-weight: 700;
		color: $sp-text-label;
		text-transform: uppercase;
		letter-spacing: 0.4px;
	}

	&__label-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	&__textarea {
		width: 100%;
		padding: 6px 8px;
		border: 1px solid $sp-border-input;
		border-radius: 6px;
		font-size: 0.857rem;
		background: $sp-bg-card;
		outline: none;
		font-family: inherit;
		color: $sp-text;
		box-sizing: border-box;
		resize: vertical;
	}

	&--single &__textarea:focus { border-color: $sp-primary; }
	&--group  &__textarea:focus { border-color: $sp-accent; }

	&--single &__sync-btn { color: $sp-primary; }
	&--group  &__sync-btn { color: $sp-accent; }

	&__sync-btn {
		background: none;
		border: none;
		padding: 0;
		font-size: 0.714rem;
		cursor: pointer;
		font-weight: 600;
		@media (hover: hover) { &:hover { text-decoration: underline; } }
	}

	&__vars { display: flex; flex-wrap: wrap; gap: 3px; margin-top: 3px; }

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
