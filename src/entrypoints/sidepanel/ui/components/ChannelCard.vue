<template>
	<div class="channel-card">
		<div class="channel-card__row">
			<div class="channel-card__info">
				<div class="channel-card__name">
					{{ channel.name }}
					<span v-if="active" class="channel-card__badge channel-card__badge--active">активный</span>
				</div>
				<div class="channel-card__id">{{ channel.chatID }}</div>
			</div>

			<div class="channel-card__actions">
				<!-- Активный -->
				<button class="channel-card__btn" :class="active ? 'channel-card__btn--active' : ''" :title="active ? 'Активный' : 'Сделать активным'" @click="emit('set-active', channel.chatID)">
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
						<circle cx="12" cy="12" r="10"/>
						<polyline v-if="active" points="9 12 11 14 15 10"/>
					</svg>
				</button>

				<!-- Настройки -->
				<button class="channel-card__btn" :class="expanded ? 'channel-card__btn--active' : ''" title="Настройки публикации" @click="emit('toggle-expand', channel.chatID)">
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<circle cx="12" cy="12" r="3"/>
						<path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
					</svg>
				</button>

				<!-- Удалить -->
				<button class="channel-card__btn channel-card__btn--danger" title="Удалить канал" @click="emit('remove', channel.chatID)">
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
					</svg>
				</button>
			</div>
		</div>

		<ChannelDefaultsEditor v-if="expanded" :channel="channel" />
	</div>
</template>

<script setup lang="ts">
import { Channel } from '@/models/Channel';
import ChannelDefaultsEditor from './ChannelDefaultsEditor.vue';

defineProps<{
	channel: Channel;
	active: boolean;
	expanded: boolean;
}>();

const emit = defineEmits<{
	(e: 'set-active', chatID: string): void;
	(e: 'toggle-expand', chatID: string): void;
	(e: 'remove', chatID: string): void;
}>();
</script>

<style scoped lang="scss">
.channel-card {
	background: $sp-bg-card;
	border: 1px solid $sp-border-card;
	border-radius: 10px;
	overflow: hidden;

	&__row {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 10px 12px;
	}

	&__info { flex: 1; min-width: 0; }

	&__name {
		font-size: 0.929rem;
		font-weight: 500;
		color: $sp-text-dark;
		display: flex;
		align-items: center;
		gap: 5px;
		flex-wrap: wrap;
	}

	&__badge {
		font-size: 0.714rem;
		padding: 1px 5px;
		border-radius: 3px;
		font-weight: 600;
		&--active { background: $sp-chip-bg; color: $sp-chip-text; }
	}

	&__id {
		font-size: 0.714rem;
		color: $sp-text-faint;
		font-family: monospace;
		margin-top: 1px;
	}

	&__actions {
		display: flex;
		gap: 3px;
		flex-shrink: 0;
	}

	&__btn {
		width: 28px;
		height: 28px;
		border: 1px solid $sp-border-card;
		border-radius: 6px;
		background: $sp-bg-editor;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		color: $sp-text-faint;
		transition: all 0.12s;
		svg { width: 14px; height: 14px; }
		@media (hover: hover) {
			&:hover { background: $sp-border-light; color: $sp-text-secondary; }
			&--active:hover { background: $sp-primary-dark; }
			&--danger:hover { background: $sp-danger; border-color: $sp-danger; color: $sp-on-danger; }
		}
		&--active { background: $sp-primary; border-color: $sp-primary; color: $sp-on-primary; }
	}
}
</style>
