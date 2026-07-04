<template>
	<div v-if="!hasAnyControls" class="card-empty-hint">
		<template v-if="!effectiveTemplate">Шаблон не задан. Пост будет опубликован без подписи.</template>
		<template v-else>Шаблон не содержит переменных - подпись формируется из статического текста.</template>
	</div>
</template>

<script setup lang="ts">
defineProps<{
	hasAnyControls: boolean;
	effectiveTemplate: string;
}>();
</script>

<style scoped lang="scss">
.card-empty-hint {
	font-size: 0.786rem;
	color: $sp-text-label;
	padding: 6px 8px;
	background: $sp-bg-editor;
	border: 1px dashed $sp-border;
	border-radius: 6px;
}
</style>
