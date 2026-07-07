<template>
	<div class="settings">

		<!-- Уведомление: каналы не настроены -->
		<div v-if="showNotice" class="settings__notice">
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px;flex-shrink:0;color:#e65100">
				<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
			</svg>
			<span>Нет настроенных каналов. Добавь канал, чтобы начать.</span>
			<button class="settings__notice-close" @click="$emit('dismiss-notice')">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" style="width:12px;height:12px">
					<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
				</svg>
			</button>
		</div>

		<!-- Заголовок -->
		<div class="settings__header">
			<h2 class="settings__title">Каналы</h2>
			<button class="settings__add-btn" @click="showAddFlow = !showAddFlow">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
					<line x1="12" y1="5" x2="12" y2="19" />
					<line x1="5" y1="12" x2="19" y2="12" />
				</svg>
				Добавить
			</button>
		</div>

		<!-- Форма добавления -->
		<div v-if="showAddFlow" class="settings__card settings__card--add">
			<div class="settings__card-header">
				<span class="settings__card-header-title">Новый бот / каналы</span>
				<button class="settings__card-close" @click="showAddFlow = false">
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
						<line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
					</svg>
				</button>
			</div>
			<AddChannelFlow @done="onChannelAdded" @cancel="showAddFlow = false" />
		</div>

		<!-- Пустое состояние -->
		<div v-if="channels.length === 0 && !showAddFlow" class="settings__empty">
			<div class="settings__empty-icon">📡</div>
			<p>Нет добавленных каналов</p>
			<p class="settings__empty-hint">Создай бота в @BotFather и нажми «Добавить»</p>
		</div>

		<!-- Список каналов -->
		<ChannelCard
			v-for="ch in sortedChannels"
			:key="ch.chatID"
			:channel="ch"
			:active="ch.chatID === activeChatID"
			:expanded="expandedID === ch.chatID"
			@set-active="setActive"
			@toggle-expand="toggleExpand"
			@remove="removeChannel"
		/>

		<AppearanceSettings />

		<SizeSettings />

		<AliasSettings />

		<ClearStorageSettings />

		<div class="settings__footer">
			{{ APP_NAME }} v{{ extensionVersion }} · <a :href="PROJECT_LINKS.github" target="_blank">GitHub</a>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { Channel } from '@/models/Channel';
import { UserSettingsManager } from '@/services/UserSettingsManager';
import AddChannelFlow from '../components/AddChannelFlow.vue';
import ChannelCard from '../components/ChannelCard.vue';
import AppearanceSettings from '../components/AppearanceSettings.vue';
import SizeSettings from '../components/SizeSettings.vue';
import AliasSettings from '../components/AliasSettings.vue';
import ClearStorageSettings from '../components/ClearStorageSettings.vue';
import { getExtensionVersion } from '@/shared/extension/manifest';
import { APP_NAME, PROJECT_LINKS } from '@/shared/constants/app';

const props = defineProps<{ showNotice?: boolean }>();
const emit = defineEmits<{ (e: 'dismiss-notice'): void }>();

// When the notice is triggered (no channels + quick send attempted), auto-open the add-channel form
watch(() => props.showNotice, (v) => { if (v) showAddFlow.value = true; }, { immediate: true });

const extensionVersion = getExtensionVersion();

const settingsManager = new UserSettingsManager();

const channels = ref<Channel[]>([]);
const activeChatID = ref<string | null>(null);
const showAddFlow = ref(false);
const expandedID = ref<string | null>(null);

const sortedChannels = computed(() =>
	[...channels.value].sort((a, b) => {
		if (a.chatID === activeChatID.value) return -1;
		if (b.chatID === activeChatID.value) return 1;
		return a.name.localeCompare(b.name);
	})
);

onMounted(async () => { await loadSettings(); });

async function loadSettings(): Promise<void> {
	const s = await settingsManager.getSettings();
	channels.value = s.channels;
	activeChatID.value = s.activeChatID;
}

async function setActive(chatID: string): Promise<void> {
	try {
		await settingsManager.setActiveChat(chatID);
	} catch (error) {
		console.error('Storage sync error:', error);
		return;
	}
	activeChatID.value = chatID;
}

async function removeChannel(chatID: string): Promise<void> {
	if (!confirm('Удалить канал?')) return;
	try {
		await settingsManager.removeChannel(chatID);
	} catch (error) {
		console.error('Storage sync error:', error);
		return;
	}
	if (expandedID.value === chatID) expandedID.value = null;
	await loadSettings();
}

function toggleExpand(chatID: string): void {
	expandedID.value = expandedID.value === chatID ? null : chatID;
}

async function onChannelAdded(): Promise<void> {
	showAddFlow.value = false;
	await loadSettings();
	if (props.showNotice) emit('dismiss-notice');
}
</script>

<style scoped lang="scss">
.settings {
	padding: 10px;
	display: flex;
	flex-direction: column;
	gap: 8px;

	&__notice {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 10px 12px;
		background: $sp-notice-bg;
		border: 1px solid $sp-notice-border;
		border-radius: 8px;
		font-size: 0.857rem;
		color: $sp-notice-text;
		line-height: 1.4;
		span { flex: 1; }

		&-close {
			flex-shrink: 0;
			width: 22px;
			height: 22px;
			border: none;
			background: none;
			cursor: pointer;
			display: flex;
			align-items: center;
			justify-content: center;
			border-radius: 4px;
			color: #c07020;
			padding: 0;
			@media (hover: hover) { &:hover { background: #f0d8b0; } }
		}
	}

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

	&__add-btn {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		padding: 6px 12px;
		background: $sp-primary;
		color: $sp-on-primary;
		border: none;
		border-radius: 7px;
		font-size: 0.857rem;
		font-weight: 600;
		cursor: pointer;
		transition: opacity 0.15s;
		svg { width: 13px; height: 13px; }
		@media (hover: hover) { &:hover { opacity: 0.85; } }
	}

	&__card {
		background: $sp-bg-card;
		border: 1px solid $sp-border-card;
		border-radius: 10px;
		overflow: hidden;

		&--add {
			padding: 12px;
			border-color: $sp-primary-a27;
		}

		&-header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-bottom: 10px;

			&-title {
				font-size: 0.929rem;
				font-weight: 600;
				color: $sp-text;
			}
		}

		&-close {
			width: 26px;
			height: 26px;
			border: 1px solid $sp-border-input;
			border-radius: 6px;
			background: $sp-bg-disabled;
			cursor: pointer;
			display: flex;
			align-items: center;
			justify-content: center;
			color: $sp-text-hint;
			transition: all 0.12s;
			svg { width: 13px; height: 13px; }
			@media (hover: hover) { &:hover { background: $sp-border-card; color: $sp-text; } }
		}
	}

	&__empty {
		text-align: center;
		padding: 32px 20px;
		color: $sp-text-light;
		p { font-size: 0.929rem; margin-bottom: 4px; }

		&-icon { font-size: 2.571rem; margin-bottom: 8px; }
		&-hint { font-size: 0.857rem; }
	}

	&__footer {
		font-size: 0.786rem;
		color: $sp-text-faint;
		text-align: center;
		padding: 4px 0 8px;
		a { color: $sp-primary; text-decoration: none; }
	}
}
</style>
