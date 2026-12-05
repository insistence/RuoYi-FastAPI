const files = import.meta.glob<string>('../../assets/icons/svg/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})

export const iconUrls = new Map(
  Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -4), url])
)
