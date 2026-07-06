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
			<TemplateTextarea
				:model-value="overrideTemplate"
				:variant="variant"
				:rows="8"
				placeholder="Шаблон канала не задан"
				@update:model-value="$emit('update:overrideTemplate', $event)"
			/>
			<slot name="advanced-extra" />
		</div>
	</div>
</template>

<script setup lang="ts">
import TemplateTextarea from './TemplateTextarea.vue';

defineProps<{
	variant: 'single' | 'group';
	overrideExpanded: boolean;
	overrideTemplate: string;
	isSyncNeeded: boolean;
}>();

defineEmits<{
	(e: 'update:overrideExpanded', value: boolean): void;
	(e: 'update:overrideTemplate', value: string): void;
	(e: 'sync-to-global'): void;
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
}
</style>
