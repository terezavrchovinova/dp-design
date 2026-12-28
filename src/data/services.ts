import photoIcon from '../assets/icons/photography.svg'
import digitalIcon from '../assets/icons/social.svg'
import videoIcon from '../assets/icons/video.svg'
import visualBrandDesign from '../assets/icons/visual-brand-design.svg'

export interface Service {
  key: string
  /** Self-animating SVG (SMIL), so it needs no player code */
  icon: string
}

export const SERVICES: Service[] = [
  { key: 'design', icon: visualBrandDesign },
  { key: 'video', icon: videoIcon },
  { key: 'digital', icon: digitalIcon },
  { key: 'photo', icon: photoIcon },
]
