import symbolIds from 'virtual:svg-icons-names'

export default symbolIds.map((id) => id.slice('icon-'.length)).sort()
