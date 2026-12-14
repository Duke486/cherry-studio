import type { SVGProps } from 'react'

import type { IconComponent } from '../../types'

// Debloat fork: replaced 690 KB base64-PNG-in-SVG icon with minimal vector mark.
const DangbeiLight: IconComponent = (props: SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="none" viewBox="0 0 120 120" {...props}>
    <rect width={120} height={120} rx={24} fill="#F3F4F6" />
    <circle cx={60} cy={60} r={28} fill="#3B82F6" />
  </svg>
)

export { DangbeiLight }
export default DangbeiLight
