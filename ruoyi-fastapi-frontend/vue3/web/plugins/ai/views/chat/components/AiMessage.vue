<template>
  <div class="ai-message-container">
    <div
      v-if="reasoningContent"
      class="reasoning-section"
    >
      <button
        type="button"
        class="reasoning-header"
        :aria-expanded="isReasoningExpanded"
        @click="toggleReasoning"
      >
        <el-icon :class="{ 'is-expanded': isReasoningExpanded }"><ArrowRight /></el-icon>
        <span>{{ t('plugin.ai:reasoningProcess') }}</span>
        <span
          class="reasoning-status"
          v-if="!isThinkingComplete"
          >{{ t('plugin.ai:thinking') }}</span
        >
      </button>
      <div
        v-show="isReasoningExpanded"
        class="reasoning-content"
      >
        <MarkdownRender
          :content="reasoningContent"
          :is-dark="settings.isDark"
          :final="!loading"
          mode="chat"
        />
      </div>
    </div>
    <div class="ai-message-content">
      <MarkdownRender
        :content="content"
        :is-dark="settings.isDark"
        :final="!loading"
        mode="chat"
      />
    </div>
    <div
      v-if="loading && !content && !reasoningContent"
      class="typing-indicator"
    >
      <span></span>
      <span></span>
      <span></span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { t } from '../../../i18n'
import { computed, ref } from 'vue'
import { MarkdownRender } from 'markstream-vue'
import useSettingsStore from '@/store/modules/settings'
import { enableKatex, enableMermaid } from 'markstream-vue'
import 'markstream-vue/index.css'
import 'katex/dist/katex.min.css'

enableMermaid()
enableKatex()

const settings = useSettingsStore()

const props = defineProps({
  content: {
    type: String,
    default: '',
  },
  reasoningContent: {
    type: String,
    default: '',
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const isReasoningExpanded = ref(true)

const isThinkingComplete = computed(() => {
  return !!props.content
})

function toggleReasoning() {
  isReasoningExpanded.value = !isReasoningExpanded.value
}
</script>

<style scoped lang="scss">
.ai-message-container {
  width: 100%;

  .ai-message-content {
    font-size: 14px;
    line-height: 1.6;
    color: var(--ui-text);
    overflow-wrap: break-word;
    word-break: break-word;
  }
}

.reasoning-section {
  margin-bottom: 15px;
  border-left: 2px solid var(--ui-accent-border);
  padding-left: 10px;

  .reasoning-header {
    display: flex;
    align-items: center;
    padding: 2px 0;
    border: 0;
    background: transparent;
    cursor: pointer;
    color: var(--ui-text-muted);
    font: inherit;
    font-size: 13px;
    user-select: none;
    margin-bottom: 5px;

    .el-icon {
      margin-right: 4px;
      transition: transform 0.3s;
      &.is-expanded {
        transform: rotate(90deg);
      }
    }

    .reasoning-status {
      margin-left: 10px;
      font-size: 12px;
      color: var(--ui-warning);
      animation: blink 1.5s infinite;
    }
  }

  .reasoning-content {
    font-size: 13px;
    color: var(--ui-text);
    padding: 8px;
    background-color: var(--ui-control-bg);
    border-radius: var(--ui-radius-control);
    overflow-wrap: break-word;
    word-break: break-word;
  }
}

@keyframes blink {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
  100% {
    opacity: 1;
  }
}

.typing-indicator {
  display: flex;
  align-items: center;
  padding: 8px 0;

  span {
    display: inline-block;
    width: 6px;
    height: 6px;
    background-color: var(--ui-text-muted);
    border-radius: 50%;
    animation: typing 1.4s infinite ease-in-out both;
    margin-right: 4px;

    &:nth-child(1) {
      animation-delay: -0.32s;
    }

    &:nth-child(2) {
      animation-delay: -0.16s;
    }
  }
}

@keyframes typing {
  0%,
  80%,
  100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .reasoning-section .reasoning-status,
  .typing-indicator span {
    animation: none;
  }
}
</style>
