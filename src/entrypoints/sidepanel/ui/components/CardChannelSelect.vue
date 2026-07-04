<template>
	<div class="card-channel-select" :class="`card-channel-select--${variant}`">
		<label class="card-channel-select__label">Канал</label>
		<select
			class="card-channel-select__select"
			:value="channelId || activeChatID || ''"
			@change="$emit('channel-change', ($event.target as HTMLSelectElement).value)"
		>
			<option v-for="ch in channels" :key="ch.chatID" :value="ch.chatID">{{ ch.name }}</option>
		</select>
	</div>
</template>

<script setup lang="ts">
import { Channel } from '@/models/Channel';

defineProps<{
	variant: 'single' | 'group';
	channels: Channel[];
	activeChatID: string | null;
	channelId: string;
}>();

defineEmits<{
	(e: 'channel-change', value: string): void;
}>();
</script>

<style scoped lang="scss">
.card-channel-select {
	display: flex;
	flex-direction: column;
	gap: 6px;

	&__label {
		font-size: 0.714rem;
		font-weight: 700;
		color: $sp-text-label;
		text-transform: uppercase;
		letter-spacing: 0.4px;
	}

	&__select {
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
	}
}
</style>
