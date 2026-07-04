<template>
	<template v-if="allTags.length > 0">
		<div v-if="hasAnyTagVar" class="card-tag-editor" :class="`card-tag-editor--${variant}`">
			<div class="card-tag-editor__header">
				<label class="card-tag-editor__label">Tags</label>
				<div class="card-tag-editor__bulk">
					<button class="card-tag-editor__bulk-btn" @click="$emit('enable-all-tags')">Включить все</button>
					<button class="card-tag-editor__bulk-btn" @click="$emit('disable-all-tags')">Выключить все</button>
				</div>
			</div>
			<div class="card-tag-editor__chips">
				<button
					v-for="tag in visibleTags"
					:key="tag"
					class="card-tag-editor__chip"
					:class="{ 'card-tag-editor__chip--off': uiExcludedTags.includes(tag) }"
					@click="$emit('toggle-tag', tag)"
				>{{ tag }}</button>
			</div>
			<button v-if="hiddenTagsCount > 0" class="card-tag-editor__expand-btn" @click="$emit('update:tagsExpanded', true)">
				Показать все ({{ allTags.length }})
			</button>
			<button v-else-if="tagsExpanded && allTags.length > tagsVisible" class="card-tag-editor__expand-btn" @click="$emit('update:tagsExpanded', false)">
				Скрыть
			</button>
		</div>
		<p v-else-if="effectiveTemplate" class="card-tag-editor__hint">
			Теги найдены, но текущий шаблон их не использует.
		</p>
	</template>
</template>

<script setup lang="ts">
defineProps<{
	variant: 'single' | 'group';
	allTags: string[];
	hasAnyTagVar: boolean;
	effectiveTemplate: string;
	uiExcludedTags: string[];
	visibleTags: string[];
	hiddenTagsCount: number;
	tagsVisible: number;
	tagsExpanded: boolean;
}>();

defineEmits<{
	(e: 'update:tagsExpanded', value: boolean): void;
	(e: 'toggle-tag', tag: string): void;
	(e: 'enable-all-tags'): void;
	(e: 'disable-all-tags'): void;
}>();
</script>

<style scoped lang="scss">
.card-tag-editor {
	display: flex;
	flex-direction: column;
	gap: 6px;

	&__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	&__label {
		font-size: 0.714rem;
		font-weight: 700;
		color: $sp-text-label;
		text-transform: uppercase;
		letter-spacing: 0.4px;
	}

	&__bulk {
		display: flex;
		gap: 4px;

		&-btn {
			background: none;
			border: 1px solid $sp-border-input;
			border-radius: 4px;
			padding: 1px 6px;
			font-size: 0.714rem;
			color: $sp-text-hint;
			cursor: pointer;
		}
	}

	&--single &__bulk-btn:hover { border-color: $sp-primary; color: $sp-primary; }
	&--group  &__bulk-btn:hover { border-color: $sp-accent;  color: $sp-accent; }

	&__chips { display: flex; flex-wrap: wrap; gap: 4px; }

	&__chip {
		font-size: $sp-font-tags;
		line-height: 1.4;
		padding: 2px 8px;
		border-radius: 10px;
		cursor: pointer;
		transition: all 0.12s;
		user-select: none;
		@media (hover: hover) {
			&--off:hover { background: $sp-bg-placeholder; color: $sp-text-hint; }
		}
		&--off {
			background: $sp-bg-disabled;
			border-color: $sp-border;
			color: $sp-text-light;
			text-decoration: line-through;
		}
	}

	&--single &__chip:not(&__chip--off) {
		border: 1px solid $sp-chip-border;
		background: $sp-chip-bg;
		color: $sp-chip-text;
		@media (hover: hover) { &:hover { background: $sp-chip-hover; } }
	}
	&--group &__chip:not(&__chip--off) {
		border: 1px solid $sp-chip-accent-border;
		background: $sp-chip-accent-bg;
		color: $sp-chip-accent-text;
		@media (hover: hover) { &:hover { background: $sp-chip-accent-hover; } }
	}
	&__chip--off { border: 1px solid $sp-border; }

	&__expand-btn {
		background: none;
		border: none;
		padding: 0;
		font-size: 0.714rem;
		cursor: pointer;
		align-self: flex-start;
		@media (hover: hover) { &:hover { text-decoration: underline; } }
	}
	&--single &__expand-btn { color: $sp-primary; }
	&--group  &__expand-btn { color: $sp-accent; }

	&__hint {
		font-size: 0.786rem;
		color: $sp-text-label;
		margin: 0;
		padding: 4px 0;
	}
}
</style>
