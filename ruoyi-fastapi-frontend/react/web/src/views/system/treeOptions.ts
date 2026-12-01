type TreeOption<T> = Omit<T, 'children'> & { children?: TreeOption<T>[] }

export function treeOptions<T extends { children?: T[] | null }>(
  nodes: readonly T[]
): TreeOption<T>[] {
  return nodes.map(({ children, ...data }) => ({
    ...data,
    children: children ? treeOptions(children) : undefined,
  }))
}
