<template>
  <view class="h-full bg-black">
    <view class="relative h-full w-full">
      <view class="min-h-[750rpx] w-full">
        <view
          v-if="isShowImg"
          class="relative box-border overflow-hidden"
          :style="'width:' + canvasSize + 'px;height:' + canvasSize + 'px;background:#000'"
        >
          <view
            class="relative"
            :style="'width:' + canvasSize + 'px;height:' + canvasSize + 'px;left:0;top:0'"
          >
            <image
              :src="imageSrc"
              :style="
                'width:' +
                canvasSize +
                'px;height:' +
                canvasSize +
                'px;display:block;margin:0 auto;'
              "
            ></image>
            <view
              class="absolute z-10 bg-white/30"
              @touchstart.stop="contentStartMove"
              @touchmove.stop="contentMoveing"
              :style="
                'left:' + cutL + 'px;top:' + cutT + 'px;right:' + cutR + 'px;bottom:' + cutB + 'px'
              "
            >
              <view
                class="relative block h-full w-full overflow-visible outline outline-1 outline-[rgba(102,153,255,0.75)]"
              >
                <view class="uni-cropper-dashed-h"></view>
                <view class="uni-cropper-dashed-v"></view>
                <view
                  class="uni-cropper-line-t"
                  data-drag="top"
                  @touchstart.stop="dragStart"
                  @touchmove.stop="dragMove"
                ></view>
                <view
                  class="uni-cropper-line-r"
                  data-drag="right"
                  @touchstart.stop="dragStart"
                  @touchmove.stop="dragMove"
                ></view>
                <view
                  class="uni-cropper-line-b"
                  data-drag="bottom"
                  @touchstart.stop="dragStart"
                  @touchmove.stop="dragMove"
                ></view>
                <view
                  class="uni-cropper-line-l"
                  data-drag="left"
                  @touchstart.stop="dragStart"
                  @touchmove.stop="dragMove"
                ></view>
                <view
                  class="uni-cropper-point point-t"
                  data-drag="top"
                  @touchstart.stop="dragStart"
                  @touchmove.stop="dragMove"
                ></view>
                <view
                  class="uni-cropper-point point-tr"
                  data-drag="topTight"
                ></view>
                <view
                  class="uni-cropper-point point-r"
                  data-drag="right"
                  @touchstart.stop="dragStart"
                  @touchmove.stop="dragMove"
                ></view>
                <view
                  class="uni-cropper-point point-rb"
                  data-drag="rightBottom"
                  @touchstart.stop="dragStart"
                  @touchmove.stop="dragMove"
                ></view>
                <view
                  class="uni-cropper-point point-b"
                  data-drag="bottom"
                  @touchstart.stop="dragStart"
                  @touchmove.stop="dragMove"
                ></view>
                <view
                  class="uni-cropper-point point-bl"
                  data-drag="bottomLeft"
                ></view>
                <view
                  class="uni-cropper-point point-l"
                  data-drag="left"
                  @touchstart.stop="dragStart"
                  @touchmove.stop="dragMove"
                ></view>
                <view
                  class="uni-cropper-point point-lt"
                  data-drag="leftTop"
                ></view>
              </view>
            </view>
          </view>
        </view>
      </view>
      <view class="fixed bottom-8 left-0 w-full px-10">
        <view
          class="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-linear-to-r from-blue-500 to-blue-600 text-base text-white shadow-lg transition-all active:scale-95"
          @click="getImage"
        >
          {{ $t('mobile:avatar.select') }}
        </view>
        <view
          class="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-linear-to-r from-red-500 to-red-600 text-base text-white shadow-lg transition-all active:scale-95"
          @click="getImageInfo"
        >
          {{ $t('common:submit') }}
        </view>
      </view>
      <canvas
        canvas-id="myCanvas"
        :style="
          'position:absolute;border: 1px solid red; width:' +
          canvasSize +
          'px;height:' +
          canvasSize +
          'px;top:-9999px;left:-9999px;'
        "
      ></canvas>
    </view>
  </view>
</template>

<script lang="ts">
import Vue from 'vue'
import { t } from '@/i18n/adapter'

import config from '@/config'
import store from '@/store'
import { uploadAvatar } from '@/api/system/user'

type TouchTarget = EventTarget | { dataset: { drag?: string } } | null

interface CropTouchEvent {
  touches: ArrayLike<{ pageX: number; pageY: number }>
  target: TouchTarget
  currentTarget?: TouchTarget
}

export default Vue.extend({
  data() {
    return {
      imageSrc: store.state.user.avatar,
      isShowImg: false,
      canvasSize: uni.getSystemInfoSync().screenWidth,
      cutL: 0,
      cutT: 0,
      cutR: 0,
      cutB: 0,
      touchX: 0,
      touchY: 0,
      startL: 0,
      startT: 0,
      startR: 0,
      startB: 0,
    }
  },
  onReady() {
    this.loadImage()
  },
  methods: {
    getImage() {
      uni.chooseImage({
        success: ({ tempFilePaths }) => {
          const path = Array.isArray(tempFilePaths) ? tempFilePaths[0] : tempFilePaths
          if (!path) return
          this.imageSrc = path
          this.loadImage()
        },
      })
    },
    loadImage() {
      if (!this.imageSrc) return
      uni.getImageInfo({
        src: this.imageSrc,
        success: () => {
          const inset = Math.min(50, Math.floor((this.canvasSize - 1) / 2))
          this.cutL = this.cutT = this.cutR = this.cutB = inset
          this.isShowImg = true
          uni.hideLoading()
        },
      })
    },
    contentStartMove(event: CropTouchEvent) {
      const touch = event.touches[0]
      if (!touch) return
      this.touchX = touch.pageX
      this.touchY = touch.pageY
    },
    contentMoveing(event: CropTouchEvent) {
      const touch = event.touches[0]
      if (!touch) return
      const dx = Math.max(-this.cutL, Math.min(this.cutR, touch.pageX - this.touchX))
      const dy = Math.max(-this.cutT, Math.min(this.cutB, touch.pageY - this.touchY))
      this.cutL += dx
      this.cutR -= dx
      this.cutT += dy
      this.cutB -= dy
      this.touchX = touch.pageX
      this.touchY = touch.pageY
    },
    getImageInfo() {
      if (!this.isShowImg) return
      const size = this.canvasSize
      uni.showLoading({ title: t('mobile:avatar.generating') })
      const context = uni.createCanvasContext('myCanvas')
      context.drawImage(this.imageSrc, 0, 0, size, size)
      context.draw(true, () => {
        const width = size - this.cutL - this.cutR
        const height = size - this.cutT - this.cutB
        uni.canvasToTempFilePath({
          x: this.cutL,
          y: this.cutT,
          width,
          height,
          destWidth: width,
          destHeight: height,
          quality: 0.5,
          canvasId: 'myCanvas',
          success: ({ tempFilePath }) => {
            uploadAvatar({ name: 'avatarfile', filePath: tempFilePath }).then((response) => {
              store.commit('SET_AVATAR', config.baseUrl + response.imgUrl)
              uni.showToast({ title: t('common:updateSuccess'), icon: 'success' })
              uni.navigateBack()
            })
          },
          complete: () => uni.hideLoading(),
        })
      })
    },
    dragStart(event: CropTouchEvent) {
      if (!event.touches[0]) return
      this.contentStartMove(event)
      this.startL = this.cutL
      this.startT = this.cutT
      this.startR = this.cutR
      this.startB = this.cutB
    },
    dragMove(event: CropTouchEvent) {
      const touch = event.touches[0]
      const target = event.currentTarget ?? event.target
      if (!touch || !target || !('dataset' in target)) return
      const drag = target.dataset.drag
      const dx = touch.pageX - this.touchX
      const dy = touch.pageY - this.touchY
      if (drag === 'left') {
        this.cutL = Math.max(0, Math.min(this.startL + dx, this.canvasSize - this.cutR - 1))
      }
      if (drag === 'top') {
        this.cutT = Math.max(0, Math.min(this.startT + dy, this.canvasSize - this.cutB - 1))
      }
      if (drag === 'right' || drag === 'rightBottom') {
        this.cutR = Math.max(0, Math.min(this.startR - dx, this.canvasSize - this.cutL - 1))
      }
      if (drag === 'bottom' || drag === 'rightBottom') {
        this.cutB = Math.max(0, Math.min(this.startB - dy, this.canvasSize - this.cutT - 1))
      }
    },
  },
})
</script>

<style scoped>
.cropper-config {
  padding: 20rpx 40rpx;
}

.cropper-content {
  min-height: 750rpx;
  width: 100%;
}

.uni-corpper {
  position: relative;
  overflow: hidden;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;
  box-sizing: border-box;
}

.uni-corpper-content {
  position: relative;
}

.uni-corpper-content image {
  display: block;
  width: 100%;
  min-width: 0 !important;
  max-width: none !important;
  height: 100%;
  min-height: 0 !important;
  max-height: none !important;
  image-orientation: 0deg !important;
  margin: 0 auto;
}

/* 移动图片效果 */
.uni-cropper-drag-box {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  cursor: move;
  background: rgba(0, 0, 0, 0.6);
  z-index: 1;
}

/* 内部的信息 */
.uni-corpper-crop-box {
  position: absolute;
  background: rgba(255, 255, 255, 0.3);
  z-index: 2;
}

.uni-corpper-crop-box .uni-cropper-view-box {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  outline: 1rpx solid #69f;
  outline-color: rgba(102, 153, 255, 0.75);
}

/* 横向虚线 */
.uni-cropper-dashed-h {
  position: absolute;
  top: 33.33333333%;
  left: 0;
  width: 100%;
  height: 33.33333333%;
  border-top: 1rpx dashed rgba(255, 255, 255, 0.5);
  border-bottom: 1rpx dashed rgba(255, 255, 255, 0.5);
}

/* 纵向虚线 */
.uni-cropper-dashed-v {
  position: absolute;
  left: 33.33333333%;
  top: 0;
  width: 33.33333333%;
  height: 100%;
  border-left: 1rpx dashed rgba(255, 255, 255, 0.5);
  border-right: 1rpx dashed rgba(255, 255, 255, 0.5);
}

/* 四个方向的线  为了之后的拖动事件*/
.uni-cropper-line-t {
  position: absolute;
  display: block;
  width: 100%;
  background-color: #69f;
  top: 0;
  left: 0;
  height: 1rpx;
  opacity: 0.1;
  cursor: n-resize;
}

.uni-cropper-line-t::before {
  content: '';
  position: absolute;
  top: 50%;
  right: 0rpx;
  width: 100%;
  -webkit-transform: translate3d(0, -50%, 0);
  transform: translate3d(0, -50%, 0);
  bottom: 0;
  height: 41rpx;
  background: transparent;
  z-index: 11;
}

.uni-cropper-line-r {
  position: absolute;
  display: block;
  background-color: #69f;
  top: 0;
  right: 0rpx;
  width: 1rpx;
  opacity: 0.1;
  height: 100%;
  cursor: e-resize;
}

.uni-cropper-line-r::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  width: 41rpx;
  -webkit-transform: translate3d(-50%, 0, 0);
  transform: translate3d(-50%, 0, 0);
  bottom: 0;
  height: 100%;
  background: transparent;
  z-index: 11;
}

.uni-cropper-line-b {
  position: absolute;
  display: block;
  width: 100%;
  background-color: #69f;
  bottom: 0;
  left: 0;
  height: 1rpx;
  opacity: 0.1;
  cursor: s-resize;
}

.uni-cropper-line-b::before {
  content: '';
  position: absolute;
  top: 50%;
  right: 0rpx;
  width: 100%;
  -webkit-transform: translate3d(0, -50%, 0);
  transform: translate3d(0, -50%, 0);
  bottom: 0;
  height: 41rpx;
  background: transparent;
  z-index: 11;
}

.uni-cropper-line-l {
  position: absolute;
  display: block;
  background-color: #69f;
  top: 0;
  left: 0;
  width: 1rpx;
  opacity: 0.1;
  height: 100%;
  cursor: w-resize;
}

.uni-cropper-line-l::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  width: 41rpx;
  -webkit-transform: translate3d(-50%, 0, 0);
  transform: translate3d(-50%, 0, 0);
  bottom: 0;
  height: 100%;
  background: transparent;
  z-index: 11;
}

.uni-cropper-point {
  width: 5rpx;
  height: 5rpx;
  background-color: #69f;
  opacity: 0.75;
  position: absolute;
  z-index: 3;
}

.point-t {
  top: -3rpx;
  left: 50%;
  margin-left: -3rpx;
  cursor: n-resize;
}

.point-tr {
  top: -3rpx;
  left: 100%;
  margin-left: -3rpx;
  cursor: n-resize;
}

.point-r {
  top: 50%;
  left: 100%;
  margin-left: -3rpx;
  margin-top: -3rpx;
  cursor: n-resize;
}

.point-rb {
  left: 100%;
  top: 100%;
  -webkit-transform: translate3d(-50%, -50%, 0);
  transform: translate3d(-50%, -50%, 0);
  cursor: n-resize;
  width: 36rpx;
  height: 36rpx;
  background-color: #69f;
  position: absolute;
  z-index: 1112;
  opacity: 1;
}

.point-b {
  left: 50%;
  top: 100%;
  margin-left: -3rpx;
  margin-top: -3rpx;
  cursor: n-resize;
}

.point-bl {
  left: 0%;
  top: 100%;
  margin-left: -3rpx;
  margin-top: -3rpx;
  cursor: n-resize;
}

.point-l {
  left: 0%;
  top: 50%;
  margin-left: -3rpx;
  margin-top: -3rpx;
  cursor: n-resize;
}

.point-lt {
  left: 0%;
  top: 0%;
  margin-left: -3rpx;
  margin-top: -3rpx;
  cursor: n-resize;
}

/* 裁剪框预览内容 */
.uni-cropper-viewer {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.uni-cropper-viewer image {
  position: absolute;
  z-index: 2;
}
</style>
