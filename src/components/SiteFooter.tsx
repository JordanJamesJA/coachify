import { site } from '../content/site'

export default function SiteFooter() {
  return (
    <footer className="site-footer page-width">
      <span>©&ensp; {site.brand}</span>
      <span>{site.rights}</span>
    </footer>
  )
}
