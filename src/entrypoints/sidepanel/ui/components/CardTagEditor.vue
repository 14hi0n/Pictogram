<template>
	<template v-if="tags.allTags.length > 0">
		<div v-if="hasAnyTagVar" class="card-tag-editor" :class="`card-tag-editor--${variant}`">
			<div class="card-tag-editor__header">
				<label class="card-tag-editor__label">Tags</label>
				<div class="card-tag-editor__bulk">
					<button class="card-tag-editor__bulk-btn" @click="tags.enableAllTags">Включить все</button>
					<button class="card-tag-editor__bulk-btn" @click="tags.disableAllTags">Выключить все</button>
				</div>
			</div>
			<div class="card-tag-editor__chips">
				<button
					v-for="tag in tags.visibleTags"
					:key="tag"
					class="card-tag-editor__chip"
					:class="{ 'card-tag-editor__chip--off': tags.uiExcludedTags.includes(tag) }"
					@click="tags.toggleTag(tag)"
				>{{ resolveTagAlias(tag, aliases) }}</button>
			</div>
			<button v-if="tags.hiddenTagsCount > 0" class="card-tag-editor__expand-btn" @click="tags.tagsExpanded = true">
				Показать все ({{ tags.allTags.length }})
			</button>
			<button v-else-if="tags.tagsExpanded && tags.allTags.length > tags.MAX_COLLAPSED_TAGS" class="card-tag-editor__expand-btn" @click="tags.tagsExpanded = false">
				Скрыть
			</button>
		</div>
		<p v-else-if="effectiveTemplate" class="card-tag-editor__hint">
			Теги найдены, но текущий шаблон их не использует.
		</p>
	</template>
</template>

<script setup lang="ts">
import { resolveTagAlias } from '@/utils/tags/applyAliases';
import { CardTagsModel } from '../composables/useCardTags';
import { TagAlias } from '@/models/TagAlias';

/**
 * Тупой презентационный редактор тегов. Всё состояние живёт в useCardTags на уровне карточки
 * и приходит одним reactive-namespace'ом tags (включая методы toggle/enableAll/disableAll и
 * writable tagsExpanded) - поэтому чипы реактивны и когда карточка свёрнута, и когда раскрыта.
 * hasAnyTagVar/effectiveTemplate - вход из домена шаблона: решают, показывать чипы или подсказку.
 */
defineProps<{
	variant: 'single' | 'group';
	tags: CardTagsModel;
	aliases: TagAlias[];
	hasAnyTagVar: boolean;
	effectiveTemplate: string;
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
