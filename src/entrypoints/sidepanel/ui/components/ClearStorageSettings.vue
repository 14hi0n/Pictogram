<template>
  <div>
    <button @click="clearAllStorage">clear all storage</button>
    <button @click="clearSettingsStorage">clear settings storage</button>
  </div>
</template>
<script setup lang="ts">
import { UserSettingsManager } from '@/services/UserSettingsManager';

async function clearAllStorage(): Promise<void> {
  const confirmed = confirm(
    'Удалить все содержимое Chrome Storage?'
  )

  if (!confirmed) {
    return;
  }

  await chrome.storage.sync.clear();
}

async function clearSettingsStorage(): Promise<void> {
  const confirmed = confirm(
    'Удалить все настройки SETTINGS из Chrome Storage?'
  )

  if (!confirmed) {
    return;
  }

  new UserSettingsManager().clearSettingsStorage();
}
</script>
<style lang="scss">
  
</style>