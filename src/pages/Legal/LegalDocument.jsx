import { Link } from 'react-router-dom'
import IconSprite from '../../components/refonte/IconSprite'
import SiteHeader from '../../components/refonte/SiteHeader'
import SiteFooter from '../../components/refonte/SiteFooter'
import MobileTabBar from '../../components/refonte/MobileTabBar'
import { LEGAL_LINKS, TERMS_UPDATED } from '../../../server/legal/documents.js'
import './legal.css'

function Parts({ parts }) {
  return parts.map((part, index) => (
    typeof part === 'string'
      ? <span key={index}>{part}</span>
      : part.href.startsWith('/')
        ? <Link key={index} to={part.href}>{part.label}</Link>
        : <a key={index} href={part.href}>{part.label}</a>
  ))
}

export default function LegalDocument({ page, extra = null }) {
  return (
    <div className="bl page-legal">
      <IconSprite />
      <SiteHeader variant="bar" />
      <main className="legal-doc">
        <nav className="legal-doc__nav" aria-label="Documents juridiques">
          {LEGAL_LINKS.map((link) => (
            <Link key={link.to} to={link.to} aria-current={link.to === page.path ? 'page' : undefined}>{link.label}</Link>
          ))}
        </nav>
        <h1>{page.title}</h1>
        <p className="legal-doc__date">Version du {TERMS_UPDATED}</p>
        {page.blocks.map((block, index) => {
          if (block.type === 'h2') return <h2 key={block.id} id={block.id}>{block.text}</h2>
          if (block.type === 'ul') return <ul key={index}>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>
          return <p key={index}><Parts parts={block.parts} /></p>
        })}
        {extra}
      </main>
      <SiteFooter />
      <MobileTabBar />
    </div>
  )
}
