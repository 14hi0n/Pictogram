<template>
	<div v-if="hasDesc" class="card-description-field" :class="`card-description-field--${variant}`">
		<label class="card-description-field__label">Описание</label>
		<textarea
			:value="description"
			class="card-description-field__textarea"
			placeholder="Текст для {{desc}}"
			rows="4"
			@input="$emit('update:description', ($event.target as HTMLTextAreaElement).value)"
		></textarea>
	</div>
</template>

<script setup lang="ts">
defineProps<{
	variant: 'single' | 'group';
	hasDesc: boolean;
	description: string;
}>();

defineEmits<{
	(e: 'update:description', value: string): void;
}>();
</script>

<style scoped lang="scss">
.card-description-field {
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

	&__textarea {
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
		resize: vertical;
	}

	&--single &__textarea:focus { border-color: $sp-primary; }
	&--group  &__textarea:focus { border-color: $sp-accent; }
}
</style>
