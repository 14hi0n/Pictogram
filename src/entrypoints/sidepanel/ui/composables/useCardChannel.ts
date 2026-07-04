import { ref, computed } from 'vue';
import { Channel } from '@/models/Channel';

export interface CardChannelItem {
	id: string;
	targetChannelID?: string | null;
}

/** Выбор целевого канала карточки очереди. */
export function useCardChannel(
	props: Readonly<{
		item: CardChannelItem;
		channels: Channel[];
		activeChatID: string | null;
	}>,
	onUpdateChannel: (id: string, channelID: string | null) => void,
) {
	const localChannelID = ref<string>(props.item.targetChannelID ?? '');

	const effectiveChannel = computed(() => {
		const id = localChannelID.value || props.activeChatID || '';
		return props.channels.find((ch: Channel) => ch.chatID === id) ?? null;
	});

	const effectiveChannelName = computed(() =>
		localChannelID.value ? (effectiveChannel.value?.name ?? null) : null
	);

	function onChannelChange(value: string): void {
		localChannelID.value = value;
		onUpdateChannel(props.item.id, value || null);
	}

	return { localChannelID, effectiveChannel, effectiveChannelName, onChannelChange };
}
