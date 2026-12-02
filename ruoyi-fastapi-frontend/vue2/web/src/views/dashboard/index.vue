<template>
  <div class="workbench dashboard-workspace">
    <header class="wb-panel wb-welcome">
      <div class="wb-identity">
        <router-link
          class="wb-avatar"
          :to="{ name: 'Profile' }"
          :aria-label="$t('layout:routes.profile')"
          :title="$t('layout:routes.profile')"
        >
          <el-avatar
            :size="78"
            :src="user.avatar"
            >{{ displayName.slice(0, 1) }}</el-avatar
          >
        </router-link>
        <div class="wb-copy">
          <h1>{{ $t('dashboard:welcome', { name: displayName }) }}</h1>
          <p>{{ today }}</p>
        </div>
      </div>
      <dl class="wb-summary">
        <div>
          <dt>{{ $t('dashboard:availableMenus') }}</dt>
          <dd>{{ allEntries.length }}</dd>
        </div>
        <div>
          <dt>{{ $t('dashboard:groups') }}</dt>
          <dd>{{ groups.length }}</dd>
        </div>
        <div v-if="settings.tagsView">
          <dt>{{ $t('dashboard:openTabs') }}</dt>
          <dd>{{ openPages.length }}</dd>
        </div>
      </dl>
    </header>

    <div class="wb-columns">
      <div class="wb-column">
        <applications
          :groups="groups"
          :featured="workspace.featured"
        />

        <section class="wb-panel wb-notices">
          <header class="wb-heading">
            <h2>{{ $t('layout:notices.title') }}</h2>
            <button
              type="button"
              class="wb-action"
              :aria-label="$t('dashboard:refreshNotices')"
              :title="$t('dashboard:refreshNotices')"
              :disabled="noticeState === 'loading'"
              @click="loadNotices"
            >
              <a-icon
                type="reload"
                aria-hidden="true"
              />
            </button>
          </header>
          <div aria-live="polite">
            <p
              v-if="noticeState === 'error'"
              class="wb-empty"
            >
              {{ $t('dashboard:noticeFailure') }}
              <button
                type="button"
                class="wb-action"
                @click="loadNotices"
              >
                {{ $t('common:retry') }}
              </button>
            </p>
            <ul
              v-else-if="notices.length"
              class="wb-rows"
            >
              <li
                v-for="notice in notices"
                :key="notice.noticeId"
              >
                <button
                  type="button"
                  class="wb-notice"
                  @click="openNotice(notice)"
                >
                  <span class="wb-notice-icon"
                    ><a-icon
                      type="bell"
                      v-if="notice.noticeType === '1'"
                      aria-hidden="true" /><a-icon
                      type="message"
                      v-else
                      aria-hidden="true"
                  /></span>
                  <span class="wb-notice-copy"
                    ><strong>{{ notice.noticeTitle }}</strong
                    ><small
                      >{{
                        notice.noticeType === '1'
                          ? $t('layout:notices.notification')
                          : $t('layout:notices.announcement')
                      }}<template v-if="notice.createBy"> · {{ notice.createBy }}</template></small
                    ></span
                  >
                  <time
                    v-if="notice.createTime"
                    :datetime="notice.createTime"
                    >{{ parseTime(notice.createTime, 'YYYY-MM-DD') }}</time
                  >
                </button>
              </li>
            </ul>
            <p
              v-else
              class="wb-empty"
            >
              {{ noticeState === 'loading' ? $t('common:loading') : $t('layout:notices.empty') }}
            </p>
          </div>
        </section>
      </div>

      <div class="wb-column">
        <editable-links :shortcuts="workspace.shortcuts" />

        <section
          v-if="settings.tagsView"
          class="wb-panel"
        >
          <header class="wb-heading">
            <h2>{{ $t('dashboard:openMenus') }}</h2>
          </header>
          <ul
            v-if="openPages.length"
            class="wb-rows"
          >
            <li
              v-for="page in openPages"
              :key="page.path"
            >
              <router-link
                class="wb-opened"
                :to="page.fullPath"
              >
                <a-icon
                  type="file-text"
                  aria-hidden="true"
                /><span>{{ page.customTitle || resolveRouteTitle(page) }}</span
                ><a-icon
                  type="right"
                  aria-hidden="true"
                />
              </router-link>
            </li>
          </ul>
          <p
            v-else
            class="wb-empty"
          >
            {{ $t('dashboard:noOpenMenus') }}
          </p>
        </section>
      </div>
    </div>
    <notice-detail-view ref="noticeView" />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import store from '@/store'
import { Icon as AIcon } from 'ant-design-vue'
import { listNoticeTop, markNoticeRead } from '@/api/system/notice'
import { localeState, resolveRouteTitle } from '@/i18n/adapter'
import NoticeDetailView from '@/layout/components/HeaderNotice/DetailView.vue'
import { parseTime } from '@/utils/ruoyi'
import { getDisplayTimezone } from '@/utils/time'
import Applications from './Applications.vue'
import EditableLinks from './EditableLinks.vue'
import { collectMenuGroups } from './menuGroups'
import { workspaceEntries } from './workspaceApps'

const settings = computed(() => store.state.settings)
const user = computed(() => store.state.user)
const displayName = computed(() => user.value.nickName || user.value.name)
const groups = computed(() => collectMenuGroups(store.state.permission.topbarRouters))
const allEntries = computed(() => groups.value.flatMap((group) => group.entries))
const workspace = computed(() => workspaceEntries(groups.value))

const openPages = computed(() => {
  const paths = new Set(allEntries.value.map((entry) => entry.path))
  return store.state.tagsView.visitedViews.filter((page) => paths.has(page.path)).reverse()
})

const now = ref(Date.now())
let clock: ReturnType<typeof setInterval>
onMounted(() => {
  clock = setInterval(() => {
    now.value = Date.now()
  }, 60000)
})
onBeforeUnmount(() => clearInterval(clock))
const today = computed(() =>
  new Intl.DateTimeFormat(localeState.locale, {
    dateStyle: 'full',
    timeZone: getDisplayTimezone(),
  }).format(now.value)
)

type WorkspaceNotice = Awaited<ReturnType<typeof listNoticeTop>>['data'][number]
const noticeView = ref<InstanceType<typeof NoticeDetailView>>()
const notices = ref<WorkspaceNotice[]>([])
const noticeState = ref<'idle' | 'loading' | 'error'>('idle')

async function loadNotices() {
  if (noticeState.value === 'loading') return
  noticeState.value = 'loading'
  try {
    const result = await listNoticeTop()
    notices.value = result.data || []
    noticeState.value = 'idle'
  } catch {
    noticeState.value = 'error'
  }
}

function openNotice(notice: WorkspaceNotice) {
  noticeView.value?.open(notice.noticeId)
  if (!notice.isRead) {
    markNoticeRead(notice.noticeId)
      .then(() => {
        notice.isRead = true
      })
      .catch(() => {})
  }
}

onMounted(loadNotices)
</script>

<style src="./workspace.scss" lang="scss"></style>
