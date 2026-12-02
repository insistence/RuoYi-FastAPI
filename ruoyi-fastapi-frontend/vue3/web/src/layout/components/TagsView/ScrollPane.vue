<template>
  <el-scrollbar
    ref="scrollContainer"
    class="scroll-container"
    @wheel.prevent="handleScroll"
  >
    <slot />
  </el-scrollbar>
</template>

<script lang="ts" setup>
import type { ScrollbarInstance } from 'element-plus'
import type { VisitedView } from '@/types/router/types'
import useTagsViewStore from '@/store/modules/tagsView'

const tagAndTagSpacing = ref(4)
const scrollContainer = ref<ScrollbarInstance>()
const scrollWrapper = computed(() => scrollContainer.value?.wrapRef)
const emits = defineEmits<{ scroll: []; updateArrows: [] }>()

onMounted(() => {
  scrollWrapper.value?.addEventListener('scroll', emitScroll, true)
})
onBeforeUnmount(() => {
  scrollWrapper.value?.removeEventListener('scroll', emitScroll, true)
})

const emitScroll = () => {
  emits('scroll')
  emits('updateArrows')
}

function smoothScrollTo(target: number) {
  const wrap = scrollWrapper.value
  if (!wrap) return
  const $scrollWrapper: HTMLDivElement = wrap
  const start = $scrollWrapper.scrollLeft
  const distance = target - start
  const duration = 300
  let startTime: number | undefined

  function ease(t: number, b: number, c: number, d: number) {
    t /= d / 2
    if (t < 1) return (c / 2) * t * t + b
    t--
    return (-c / 2) * (t * (t - 2) - 1) + b
  }

  function step(timestamp: number) {
    if (!startTime) startTime = timestamp
    const elapsed = timestamp - startTime
    $scrollWrapper.scrollLeft = ease(elapsed, start, distance, duration)
    if (elapsed < duration) {
      requestAnimationFrame(step)
    } else {
      $scrollWrapper.scrollLeft = target
      emits('updateArrows')
    }
  }

  requestAnimationFrame(step)
}

function handleScroll(e: WheelEvent) {
  const legacyDelta = 'wheelDelta' in e && typeof e.wheelDelta === 'number' ? e.wheelDelta : 0
  const eventDelta = legacyDelta || -e.deltaY * 40
  const $scrollWrapper = scrollWrapper.value
  if (!$scrollWrapper) return
  $scrollWrapper.scrollLeft += eventDelta / 4
  emits('updateArrows')
}

const tagsViewStore = useTagsViewStore()
const visitedViews = computed(() => tagsViewStore.visitedViews)

function moveToTarget(currentTag: VisitedView) {
  const container: unknown = scrollContainer.value?.$el
  const $scrollWrapper = scrollWrapper.value
  if (!(container instanceof HTMLElement) || !$scrollWrapper) return
  const $containerWidth = container.offsetWidth

  let firstTag = null
  let lastTag = null

  if (visitedViews.value.length > 0) {
    firstTag = visitedViews.value[0]
    lastTag = visitedViews.value[visitedViews.value.length - 1]
  }

  if (firstTag === currentTag) {
    smoothScrollTo(0)
  } else if (lastTag === currentTag) {
    smoothScrollTo($scrollWrapper.scrollWidth - $containerWidth)
  } else {
    const tagElements = [...container.querySelectorAll<HTMLElement>('.tags-view-item')]
    const currentIndex = visitedViews.value.findIndex((item) => item === currentTag)
    const prevTag = tagElements.find(
      (element) => element.dataset.path === visitedViews.value[currentIndex - 1]?.path
    )
    const nextTag = tagElements.find(
      (element) => element.dataset.path === visitedViews.value[currentIndex + 1]?.path
    )
    if (!prevTag || !nextTag) return

    const afterNextTagOffsetLeft = nextTag.offsetLeft + nextTag.offsetWidth + tagAndTagSpacing.value

    const beforePrevTagOffsetLeft = prevTag.offsetLeft - tagAndTagSpacing.value
    if (afterNextTagOffsetLeft > $scrollWrapper.scrollLeft + $containerWidth) {
      smoothScrollTo(afterNextTagOffsetLeft - $containerWidth)
    } else if (beforePrevTagOffsetLeft < $scrollWrapper.scrollLeft) {
      smoothScrollTo(beforePrevTagOffsetLeft)
    }
  }
}

function scrollToStart() {
  smoothScrollTo(0)
}

function scrollToEnd() {
  const $scrollWrapper = scrollWrapper.value
  if (!$scrollWrapper) return
  smoothScrollTo($scrollWrapper.scrollWidth - $scrollWrapper.clientWidth)
}

function getScrollState() {
  const $scrollWrapper = scrollWrapper.value
  if (!$scrollWrapper) return { canLeft: false, canRight: false }
  return {
    canLeft: $scrollWrapper.scrollLeft > 0,
    canRight:
      $scrollWrapper.scrollLeft < $scrollWrapper.scrollWidth - $scrollWrapper.clientWidth - 1,
  }
}

defineExpose({
  moveToTarget,
  scrollToStart,
  scrollToEnd,
  getScrollState,
})
</script>

<style lang="scss" scoped>
.scroll-container {
  white-space: nowrap;
  position: relative;
  overflow: hidden;
  width: 100%;
  :deep(.el-scrollbar__bar) {
    bottom: 0px;
  }
  :deep(.el-scrollbar__wrap) {
    height: calc(var(--shell-tabs-height) - 1px);
    display: flex;
    align-items: center;
  }
}
</style>
