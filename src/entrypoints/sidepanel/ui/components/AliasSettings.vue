<template>

<div class="alias-editor">
  <h2>Алиасы</h2>
  
  <!-- список карточек алиасов -->
  <div v-for="(a, index) in aliases" :key="index" class="alias-card">
    <span>{{ a.alias }} {{ a.tags.join(', ') }}</span>
    <button @click="removeAlias(index)">del</button>
  </div>

  <!-- форма добавления алиасов -->
  <div class="alias-form">
    <input v-model="newAlias" placeholder="твой алиас. например 'higurashi'">
    <input v-model="newTags" placeholder="теги которые нужно заменить">
    <button @click="addAlias">добавить</button>
  </div>
</div>

</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { UserSettingsManager } from '@/services/UserSettingsManager';
import { TagAlias } from '@/models/TagAlias';
import { normalizeUserTag } from '@/utils/tags/formatToHashtag';

const settingsManager = new UserSettingsManager();

// реактивное состояние: список алиасов и два поля формы
const aliases = ref<TagAlias[]>([]);
const newAlias = ref('')
const newTags = ref('');

// загрузка при появлении компонента на экране
onMounted(async () => {
  const settings = await settingsManager.getSettings();
  aliases.value = settings.aliases ?? [];
});

async function addAlias(): Promise<void> {
  const alias = normalizeUserTag(newAlias.value)
  const tags = newTags.value.split(',').map(normalizeUserTag).filter(Boolean)
  if (!alias || tags.length === 0) return;

  // меняет состояние
  aliases.value.push({ alias, tags });

  // очищает форму
  newAlias.value = '';
  newTags.value = '';

  // сохраняет в storage
  await settingsManager.updateAliases(aliases.value);
}

async function removeAlias(index: number): Promise<void> {
  aliases.value.splice(index, 1);
  await settingsManager.updateAliases(aliases.value);
}
</script>

<style lang="scss">

</style>