<template>
  <section class="wb-panel wb-applications">
    <header class="wb-heading">
      <h2>{{ $t('dashboard:applications') }}</h2>
    </header>
    <template v-if="activeGroup">
      <div
        v-if="groups.length > 1"
        class="wb-group-filter"
        role="group"
        :aria-label="$t('dashboard:allGroups')"
      >
        <button
          v-for="group in groups"
          :key="group.key"
          type="button"
          :aria-pressed="group.key === activeGroup.key"
          @click="selected = group.key"
        >
          {{ group.title }}
        </button>
      </div>
      <ul
        class="wb-menu-grid"
        :aria-label="activeGroup.title"
      >
        <li
          v-for="entry in activeGroup.entries"
          :key="entry.path"
        >
          <app-link
            class="wb-menu"
            :to="entry.to"
          >
            <span class="wb-menu-icon">
              <svg-icon :icon-class="entry.icon" />
            </span>
            <strong>{{ entry.title }}</strong>
            <a-icon
              type="arrow-right"
              aria-hidden="true"
            />
          </app-link>
        </li>
      </ul>
    </template>
    <p
      v-else
      class="wb-empty"
    >
      {{ $t('dashboard:noMenus') }}
    </p>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Icon as AIcon } from 'ant-design-vue'
import AppLink from '@/layout/components/Sidebar/Link.vue'
import type { MenuGroup } from './menuGroups'

const props = defineProps<{ groups: MenuGroup[] }>()
const selected = ref('')
const activeGroup = computed(
  () => props.groups.find((group) => group.key === selected.value) ?? props.groups[0]
)
</script>
