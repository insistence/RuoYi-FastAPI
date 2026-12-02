<template>
  <section class="wb-panel wb-applications">
    <header class="wb-heading">
      <h2
        ref="heading"
        tabindex="-1"
      >
        {{
          (group && group.title) ||
          (showGroups ? $t('dashboard:directory') : $t('dashboard:applications'))
        }}
      </h2>
      <button
        v-if="group || showGroups"
        type="button"
        class="wb-action"
        @click="browse(Boolean(group))"
      >
        <a-icon
          type="arrow-left"
          aria-hidden="true"
        />{{ group ? $t('dashboard:allGroups') : $t('dashboard:backToApps') }}
      </button>
    </header>
    <ul
      v-if="group"
      class="wb-menu-grid"
    >
      <li
        v-for="entry in group.entries"
        :key="entry.path"
      >
        <app-link
          class="wb-menu"
          :to="entry.to"
        >
          <menu-glyph :name="entry.icon" />
          <strong>{{ entry.title }}</strong>
          <a-icon
            type="arrow-right"
            aria-hidden="true"
          />
        </app-link>
      </li>
    </ul>
    <ul
      v-else-if="showGroups && groups.length"
      class="wb-group-grid"
    >
      <li
        v-for="item in groups"
        :key="item.key"
      >
        <button
          type="button"
          class="wb-group"
          @click="browse(true, item.key)"
        >
          <span class="wb-group-name">
            <menu-glyph :name="item.icon" />
            {{ item.title }}
          </span>
          <span class="wb-description">{{
            item.entries
              .slice(0, 3)
              .map((entry) => entry.title)
              .join(localeState.locale.startsWith('zh') ? '、' : ', ')
          }}</span>
          <span class="wb-group-footer">
            {{ $t('dashboard:menuCount', { count: item.entries.length }) }}
            <a-icon
              type="arrow-right"
              aria-hidden="true"
            />
          </span>
        </button>
      </li>
    </ul>
    <template v-else-if="featured.length">
      <ul class="wb-app-grid">
        <li
          v-for="{ entry, group: owner, app } in featured"
          :key="entry.path"
          :class="app && app.tone && 'wb-tone-' + app.tone"
        >
          <app-link
            :to="entry.to"
            class="wb-app"
          >
            <span class="wb-app-title">
              <span class="wb-app-icon">
                <a-icon
                  v-if="app && app.glyph"
                  :type="app.glyph"
                  :theme="['apartment', 'file-search'].includes(app.glyph) ? 'outlined' : 'twoTone'"
                  aria-hidden="true"
                />
                <menu-glyph
                  v-else
                  :name="entry.icon"
                />
              </span>
              <strong>{{ entry.title }}</strong>
            </span>
            <span
              v-if="app"
              class="wb-description"
              >{{ app.describe() }}</span
            >
            <span class="wb-app-footer">
              <a-icon
                type="folder"
                aria-hidden="true"
              /><span>{{ owner.title }}</span
              ><a-icon
                type="arrow-right"
                aria-hidden="true"
                class="wb-enter"
              />
            </span>
          </app-link>
        </li>
      </ul>
      <footer class="wb-directory-footer">
        <div class="wb-group-links">
          <button
            v-for="item in groups.slice(0, 3)"
            :key="item.key"
            type="button"
            @click="browse(true, item.key)"
          >
            {{ item.title }}
          </button>
        </div>
        <button
          type="button"
          class="wb-all"
          @click="browse(true)"
        >
          {{ $t('dashboard:allGroups')
          }}<a-icon
            type="arrow-right"
            aria-hidden="true"
          />
        </button>
      </footer>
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
import { computed, nextTick, ref } from 'vue'
import { Icon as AIcon } from 'ant-design-vue'
import { localeState } from '@/i18n/adapter'
import MenuGlyph from '@/layout/components/MenuGlyph.vue'
import AppLink from '@/layout/components/Sidebar/Link.vue'
import type { MenuGroup } from './menuGroups'
import type { WorkspaceEntry } from './workspaceApps'

const props = defineProps<{ groups: MenuGroup[]; featured: WorkspaceEntry[] }>()

const selected = ref('')
const showGroups = ref(false)
const group = computed(() => props.groups.find((item) => item.key === selected.value))
const heading = ref<HTMLHeadingElement>()

async function browse(show: boolean, key = '') {
  selected.value = key
  showGroups.value = show
  await nextTick()
  heading.value?.focus({ preventScroll: true })
}
</script>
