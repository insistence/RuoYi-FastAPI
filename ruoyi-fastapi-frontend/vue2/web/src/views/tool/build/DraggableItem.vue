<script lang="tsx">
import Vue, { type CreateElement, type PropType, type VNode, type VNodeChildren } from 'vue'
import type { FieldConfig, FormConfig, Layout } from '@/types/utils/generator/types'

interface DrawingItem extends Vue {
  activeId?: number
  formConf: FormConfig
}
type Draw = (
  this: DrawingItem,
  h: CreateElement,
  element: FieldConfig,
  index: number,
  parent: FieldConfig[]
) => VNode
import draggable from 'vuedraggable'
import { t } from '@/i18n/adapter'
import render from '@/utils/generator/render'

const components = {
  itemBtns(
    this: DrawingItem,
    h: CreateElement,
    element: FieldConfig,
    index: number,
    parent: FieldConfig[]
  ) {
    return [
      <span
        class="drawing-item-copy"
        title={t('common:action.copy')}
        onClick={(event: MouseEvent) => {
          this.$emit('copyItem', element, parent)
          event.stopPropagation()
        }}
      >
        <i class="el-icon-copy-document" />
      </span>,
      <span
        class="drawing-item-delete"
        title={t('common:action.delete')}
        onClick={(event: MouseEvent) => {
          this.$emit('deleteItem', index, parent)
          event.stopPropagation()
        }}
      >
        <i class="el-icon-delete" />
      </span>,
    ]
  },
}
const layouts: Record<Layout, Draw> = {
  colFormItem(h, element, index, parent) {
    let className =
      this.activeId === element.formId ? 'drawing-item active-from-item' : 'drawing-item'
    if (this.formConf.unFocusedComponentBorder) className += ' unfocus-bordered'
    return (
      <el-col
        span={element.span}
        class={className}
        nativeOnClick={(event: MouseEvent) => {
          this.$emit('activeItem', element)
          event.stopPropagation()
        }}
      >
        <el-form-item
          label-width={element.labelWidth ? `${element.labelWidth}px` : null}
          label={element.label}
          required={element.required}
        >
          <render
            key={element.renderKey}
            conf={element}
            onInput={(event: FieldConfig['defaultValue']) => {
              this.$set(element, 'defaultValue', event)
            }}
          />
        </el-form-item>
        {components.itemBtns.call(this, h, element, index, parent)}
      </el-col>
    )
  },
  rowFormItem(h, element, index, parent) {
    const className =
      this.activeId === element.formId ? 'drawing-row-item active-from-item' : 'drawing-row-item'
    let child: VNode | VNodeChildren = renderChildren.call(this, h, element)
    if (element.type === 'flex') {
      child = (
        <el-row
          type={element.type}
          justify={element.justify}
          align={element.align}
        >
          {child}
        </el-row>
      )
    }
    return (
      <el-col span={element.span}>
        <el-row
          gutter={element.gutter}
          class={className}
          nativeOnClick={(event: MouseEvent) => {
            this.$emit('activeItem', element)
            event.stopPropagation()
          }}
        >
          <span class="component-name">{element.componentName}</span>
          <draggable
            list={element.children}
            animation={340}
            group="componentsGroup"
            class="drag-wrapper"
          >
            {child}
          </draggable>
          {components.itemBtns.call(this, h, element, index, parent)}
        </el-row>
      </el-col>
    )
  },
}

function renderChildren(this: DrawingItem, h: CreateElement, element: FieldConfig): VNode[] | null {
  if (!Array.isArray(element.children)) return null
  const children = element.children
  return children.map((el, i) => {
    const layout = layouts[el.layout ?? 'colFormItem']
    if (layout) {
      return layout.call(this, h, el, i, children)
    }
    return layoutIsNotFound(el.layout)
  })
}

function layoutIsNotFound(layout?: string): never {
  throw new Error(`没有与${layout}匹配的layout`)
}

export default Vue.extend({
  components: {
    render,
    draggable,
  },
  props: {
    element: { type: Object as PropType<FieldConfig>, required: true },
    index: { type: Number, required: true },
    drawingList: { type: Array as PropType<FieldConfig[]>, required: true },
    activeId: Number,
    formConf: { type: Object as PropType<FormConfig>, required: true },
  },
  render(h) {
    const layout = layouts[this.element.layout ?? 'colFormItem']

    if (layout) {
      return layout.call(this, h, this.element, this.index, this.drawingList)
    }
    return layoutIsNotFound(this.element.layout)
  },
})
</script>
