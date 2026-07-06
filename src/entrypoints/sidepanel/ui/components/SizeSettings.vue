<template>
	<div class="size-settings">
		<div class="size-settings__header">
			<h2 class="size-settings__title">Размеры</h2>
		</div>

		<div class="size-settings__card">
			<div v-for="f in sizeFields" :key="f.label" class="size-settings__row">
				<span class="size-settings__label">{{ f.label }}</span>
				<SizeStepper :value="f.value" @change="f.set" />
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useTheme } from '@/entrypoints/shared/composables/useTheme';
import SizeStepper from './SizeStepper.vue';

const { fontBase, fontTags, thumbSize, setFontBase, setFontTags, setThumbSize } = useTheme();

// Три «размерных» параметра одним конфигом - строку рендерит v-for + <SizeStepper>, а не копипаст ×3.
const sizeFields = computed(() => [
	{ label: 'Шрифт UI',    value: fontBase.value,  set: setFontBase },
	{ label: 'Шрифт тегов', value: fontTags.value,  set: setFontTags },
	{ label: 'Миниатюры',   value: thumbSize.value, set: setThumbSize },
]);
</script>

<style scoped lang="scss">
.size-settings {
	display: flex;
	flex-direction: column;
	gap: 8px;

	&__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 2px 0 4px;
	}

	&__title {
		font-size: 1rem;
		font-weight: 700;
		color: $sp-text-dark;
	}

	&__card {
		background: $sp-bg-card;
		border: 1px solid $sp-border-card;
		border-radius: 10px;
		padding: 12px;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	&__row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}

	&__label {
		font-size: 0.929rem;
		font-weight: 500;
		color: $sp-text-secondary;
		flex-shrink: 0;
	}
}
</style>
