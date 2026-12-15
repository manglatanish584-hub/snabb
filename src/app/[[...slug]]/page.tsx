import { ClientOnly } from './client'

export function generateStaticParams() {
  return [
  {
    "slug": [
      "driverdashboard"
    ]
  },
  {
    "slug": [
      "home"
    ]
  },
  {
    "slug": [
      "login"
    ]
  },
  {
    "slug": [
      "myrides"
    ]
  },
  {
    "slug": [
      ""
    ]
  }
]
}

export default function Page() {
  return <ClientOnly />
}