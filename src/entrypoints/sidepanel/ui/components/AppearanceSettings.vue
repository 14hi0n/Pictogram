<template>
	<div class="appearance-settings">
		<div class="appearance-settings__header">
			<h2 class="appearance-settings__title">Внешний вид</h2>
		</div>

		<div class="appearance-settings__card">
			<!-- Переключатель темы -->
			<div class="appearance-settings__row">
				<span class="appearance-settings__label">Тема</span>
				<div class="appearance-settings__theme-toggle">
					<button
						v-for="opt in THEME_OPTIONS"
						:key="opt.value"
						class="appearance-settings__theme-btn"
						:class="{ 'appearance-settings__theme-btn--active': themeMode === opt.value }"
						@click="setTheme(opt.value)"
					>{{ opt.label }}</button>
				</div>
			</div>

			<!-- Выбор акцентного цвета -->
			<div class="appearance-settings__row">
				<span class="appearance-settings__label">Акцент</span>
				<div class="appearance-settings__accent-list">
					<button
						v-for="preset in ACCENT_PRESETS"
						:key="preset.id"
						class="appearance-settings__accent-btn"
						:class="{ 'appearance-settings__accent-btn--active': accentId === preset.id }"
						:style="{ '--accent-swatch': preset.color }"
						:title="preset.label"
						@click="setAccentColor(preset.id)"
					></button>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { useTheme } from '@/entrypoints/shared/composables/useTheme';
import { ACCENT_PRESETS, ThemeMode } from '@/shared/constants/theme';

const { themeMode, accentId, setTheme, setAccentColor } = useTheme();

const THEME_OPTIONS: Array<{ value: ThemeMode; label: string }> = [
	{ value: 'auto',  label: 'Авто' },
	{ value: 'light', label: 'Светлая' },
	{ value: 'dark',  label: 'Тёмная' },
];
</script>

<style scoped lang="scss">
.appearance-settings {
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

	&__theme-toggle {
		display: flex;
		gap: 4px;
	}

	&__theme-btn {
		padding: 5px 12px;
		border: 1px solid $sp-border-input;
		border-radius: 6px;
		background: $sp-bg-editor;
		color: $sp-text-muted;
		font-size: 0.857rem;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.12s;

		@media (hover: hover) {
			&:hover:not(&--active) {
				border-color: $sp-primary;
				color: $sp-primary;
			}
		}

		&--active {
			background: $sp-primary;
			border-color: $sp-primary;
			color: $sp-on-primary;
		}
	}

	&__accent-list {
		display: flex;
		gap: 8px;
		align-items: center;
	}

	&__accent-btn {
		width: 24px;
		height: 24px;
		border-radius: 50%;
		border: 2px solid transparent;
		background: var(--accent-swatch);
		cursor: pointer;
		transition: transform 0.12s, box-shadow 0.12s;
		padding: 0;
		flex-shrink: 0;

		@media (hover: hover) {
			&:hover { transform: scale(1.15); }
		}

		&--active {
			box-shadow: 0 0 0 2px $sp-bg-card, 0 0 0 4px var(--accent-swatch);
		}
	}
}
</style>
