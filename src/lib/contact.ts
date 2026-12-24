import type { IconName } from '../components/Icon'

export const contactIcon = (href: string): IconName => (href.startsWith('mailto:') ? 'mail' : href.includes('github') ? 'code' : 'globe')
