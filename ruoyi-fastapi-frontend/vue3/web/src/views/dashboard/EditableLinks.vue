<template>
  <section class="wb-panel">
    <header class="wb-heading">
      <h2>{{ $t('dashboard:shortcuts') }}</h2>
      <el-button
        text
        size="small"
        @click="open = true"
      >
        <PlusOutlined aria-hidden="true" />{{ $t('dashboard:add') }}
      </el-button>
    </header>
    <ul
      v-if="shortcuts.length || customLinks.length"
      class="wb-shortcut-grid"
    >
      <li
        v-for="{ entry, app } in shortcuts"
        :key="entry.path"
        :class="app?.tone && 'wb-tone-' + app.tone"
      >
        <app-link
          :to="entry.to"
          class="wb-shortcut"
        >
          <menu-glyph :name="app?.shortcutGlyph || entry.icon" />
          <span>{{ entry.title }}</span>
        </app-link>
      </li>
      <li
        v-for="(link, index) in customLinks"
        :key="'custom-' + index"
      >
        <a
          :href="link.href"
          class="wb-shortcut"
          target="_blank"
          rel="noopener noreferrer"
        >
          <LinkOutlined
            aria-hidden="true"
            class="wb-custom-icon"
          /><span>{{ link.title }}</span>
        </a>
      </li>
    </ul>
    <p
      v-else
      class="wb-empty"
    >
      {{ $t('dashboard:customLinkHint') }}
    </p>
    <el-dialog
      v-model="open"
      :title="$t('dashboard:addShortcut')"
      width="min(480px, 92vw)"
      append-to-body
      @closed="reset"
    >
      <el-form
        ref="form"
        label-position="top"
        :model="draft"
        :rules="rules"
        @submit.prevent="submit"
      >
        <el-form-item
          prop="title"
          :label="$t('dashboard:shortcutName')"
        >
          <el-input
            v-model="draft.title"
            autocomplete="off"
          />
        </el-form-item>
        <el-form-item
          prop="href"
          :label="$t('dashboard:shortcutAddress')"
        >
          <el-input
            v-model="draft.href"
            placeholder="/system/user"
            autocomplete="url"
            @keyup.enter="submit"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="open = false">{{ $t('common:cancel') }}</el-button>
        <el-button
          type="primary"
          @click="submit"
          >{{ $t('common:confirm') }}</el-button
        >
      </template>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef } from 'vue'
import { LinkOutlined, PlusOutlined } from '@ant-design/icons-vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { t } from '@/i18n/adapter'
import MenuGlyph from '@/layout/components/MenuGlyph.vue'
import AppLink from '@/layout/components/Sidebar/Link.vue'
import {
  isShortcut,
  readSavedLinks,
  saveShortcut,
  supportedAddress,
  type Shortcut,
} from './savedLinks'
import type { WorkspaceEntry } from './workspaceApps'

defineProps<{ shortcuts: WorkspaceEntry[] }>()
const saved = ref(readSavedLinks())
const customLinks = computed(() => saved.value.filter(isShortcut))
const form = useTemplateRef<FormInstance>('form')
const open = ref(false)
const draft = reactive<Shortcut>({ title: '', href: '' })
const rules = computed<FormRules<Shortcut>>(() => ({
  title: [
    { required: true, whitespace: true, message: t('dashboard:requiredName'), trigger: 'blur' },
  ],
  href: [
    {
      validator: (_, value: string, callback) => {
        callback(
          supportedAddress(value.trim()) ? undefined : new Error(t('dashboard:invalidAddress'))
        )
      },
      trigger: 'blur',
    },
  ],
}))

function reset() {
  draft.title = ''
  draft.href = ''
  form.value?.clearValidate()
}

let saving = false
async function submit() {
  if (saving || !open.value || !form.value) return
  saving = true
  try {
    if (!(await form.value.validate().catch(() => false))) return
    saved.value = saveShortcut({ title: draft.title.trim(), href: draft.href.trim() })
    open.value = false
  } catch {
    ElMessage.error(t('dashboard:saveFailure'))
  } finally {
    saving = false
  }
}
</script>
