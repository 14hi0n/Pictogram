<template>
	<div class="channel-defaults">
		<div class="channel-defaults__title">Шаблон подписи</div>

		<TemplateTextarea
			v-model="draft.captionTemplate"
			variant="single"
			:rows="8"
			placeholder="Введи шаблон или оставь пустым"
			label="Переменные:"
		/>

		<!-- Предупреждение: пустой шаблон -->
		<div v-if="!draft.captionTemplate?.trim()" class="channel-defaults__warning">
			<span>Шаблон пустой. Пост будет опубликован без подписи.</span>
			<button class="channel-defaults__insert-btn" @click="draft.captionTemplate = DEFAULT_TEMPLATE">Вставить дефолтный шаблон</button>
		</div>

		<div class="channel-defaults__actions">
			<button class="channel-defaults__save-btn" @click="save">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px">
					<polyline points="20 6 9 17 4 12"/>
				</svg>
				Сохранить
			</button>
			<span v-if="saved" class="channel-defaults__save-hint">Сохранено ✓</span>
		</div>
	</div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { Channel } from '@/models/Channel';
import { PostSettings, defaultPostSettings } from '@/models/PostSettings';
import { UserSettingsManager } from '@/services/UserSettingsManager';
import { DEFAULT_TEMPLATE } from '@/utils/telegram/templateVariables';
import TemplateTextarea from './TemplateTextarea.vue';

const props = defineProps<{ channel: Channel }>();

const settingsManager = new UserSettingsManager();

// Черновик - чтобы не мутировать оригинал канала до «Сохранить». Один инстанс на канал (компонент
// рендерится per-channel), поэтому никаких map-ов по chatID и ref-ов, которые надо чистить вручную.
const draft = reactive<PostSettings>({ ...defaultPostSettings, ...props.channel.defaults });

const saved = ref(false);

async function save(): Promise<void> {
	try {
		await settingsManager.updateChannel(props.channel.chatID, { defaults: { ...draft } });
	} catch (error) {
		console.error('Storage sync error:', error);
		return;
	}
	saved.value = true;
	setTimeout(() => { saved.value = false; }, 2000);
}
</script>

<style scoped lang="scss">
.channel-defaults {
	border-top: 1px solid $sp-border-light;
	padding: 12px;
	background: $sp-bg-editor;
	display: flex;
	flex-direction: column;
	gap: 8px;

	&__title {
		font-size: 0.714rem;
		font-weight: 700;
		color: $sp-text-label;
		text-transform: uppercase;
		letter-spacing: 0.4px;
		padding-bottom: 2px;
		border-bottom: 1px solid $sp-border-light;
		margin-bottom: 2px;
	}

	&__warning {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 8px 10px;
		background: $sp-warning-bg;
		border: 1px solid $sp-warning-border;
		border-radius: 6px;
		font-size: 0.857rem;
		color: $sp-warning-text;
	}

	&__insert-btn {
		align-self: flex-start;
		padding: 4px 10px;
		border: 1px solid #f0c040;
		border-radius: 5px;
		background: $sp-bg-card;
		font-size: 0.786rem;
		font-weight: 600;
		color: $sp-warning-text;
		cursor: pointer;
		transition: background 0.1s;
		@media (hover: hover) { &:hover { background: #fff3c4; } }
	}

	&__actions {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	&__save-btn {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		padding: 7px 14px;
		background: $sp-primary;
		color: $sp-on-primary;
		border: none;
		border-radius: 7px;
		font-size: 0.857rem;
		font-weight: 600;
		cursor: pointer;
		transition: opacity 0.15s;
		@media (hover: hover) { &:hover { opacity: 0.85; } }
	}

	&__save-hint {
		font-size: 0.857rem;
		color: $sp-success;
		font-weight: 500;
	}
}
</style>
