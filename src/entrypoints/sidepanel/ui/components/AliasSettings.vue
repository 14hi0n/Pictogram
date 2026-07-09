<template>

<div class="alias-editor">
  <div class="alias-editor__header">
    <h2 class="settings-title">Алиасы</h2>
	</div>
  
  <div class="alias-editor__card settings-card">
    <div v-if="aliases.length === 0" class="alias-editor__empty">у тебя пока нет алиасов ☹️</div>
    <!-- список карточек алиасов -->
    <div v-for="(a, index) in aliases" :key="index" class="alias-row">
      <span class="alias-row__alias">{{ a.alias }}</span>
      <span class="alias-row__arrow">-></span>
      <div class="alias-row__tags">
        <span v-for="tag in a.tags" class="alias-row__tag">{{ tag }}</span>
      </div>
      <button @click="removeAlias(index)">del</button>
    </div>

    <!-- форма добавления алиасов -->
    <form class="alias-editor__form" @submit.prevent="addAlias">
      <div class="alias-editor__field">
        <label class="alias-editor__label" for="alias-input">Алиас</label>
        <input id="alias-input" class="input" v-model="newAlias">
      </div>

      <div class="alias-editor__field">
        <label class="alias-editor__label" for="tags-input">Теги</label>
        <input id="tags-input" class="input" v-model="newTags">
      </div>

      <button class="alias-editor__add-btn" :disabled="!canAddAlias" type="submit">
        Добавить
      </button>
    </form>
  </div>
</div>

</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { UserSettingsManager } from '@/services/UserSettingsManager';
import { TagAlias } from '@/models/TagAlias';
import { normalizeUserTag } from '@/utils/tags/formatToHashtag';

const settingsManager = new UserSettingsManager();

// реактивное состояние: список алиасов и два поля формы
const aliases = ref<TagAlias[]>([]);
const newAlias = ref('');
const newTags = ref('');

const canAddAlias = computed(() => {
  return newAlias.value.trim() !== '' && newTags.value.trim() !== '';
})

// загрузка при появлении компонента на экране
onMounted(async () => {
  const settings = await settingsManager.getSettings();
  aliases.value = settings.aliases ?? [];
});

async function addAlias(): Promise<void> {
  if (!canAddAlias.value) {
    return;
  }

  const alias = normalizeUserTag(newAlias.value)
  const tags = newTags.value.split(',').map(normalizeUserTag).filter(Boolean)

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

.alias-editor {
  &__empty {
    font-size: 1em;
  }

  &__label {
    // font-size: 1em;
  }
}

.alias-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  &__alias {
    font-size: 1em;
  }

  &__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    flex: 1;
    min-width: 0;
  }
  &__tag {
    font-size: $sp-font-tags;
    color: $sp-chip-text;
    background: $sp-chip-bg;
    border: 1px solid $sp-chip-border;
    border-radius: 999px;
    padding: 3px 10px;
    white-space: nowrap;
  }
}

</style>