import Draggable from 'vuedraggable'
import type { SortableEvent, SortableOptions } from 'sortablejs'
import type { VNode } from 'vue'
import type { FieldConfig, FieldOption } from '@/types/utils/generator/types'

// Sortable options are forwarded as attributes by vuedraggable.
type BuilderDraggable<T> = new () => {
  $props: Pick<SortableOptions, 'group' | 'animation' | 'handle' | 'draggable' | 'sort'> & {
    list?: T[]
    modelValue?: T[]
    itemKey: string | ((item: T) => string)
    clone?: (item: T) => T
    componentData?: Record<string, unknown>
    onEnd?: (event: SortableEvent) => void
  }
  $slots: {
    item(scope: { element: T; index: number }): VNode[]
  }
}

export const FieldDraggable = Draggable as unknown as BuilderDraggable<FieldConfig>
export const OptionDraggable = Draggable as unknown as BuilderDraggable<FieldOption>
