import { PAGES } from '../../../server/legal/documents.js'
import LegalDocument from './LegalDocument'
import WithdrawalForm from './WithdrawalForm'

const page = (id) => {
  function LegalPage() {
    return <LegalDocument page={PAGES.find((item) => item.id === id)} />
  }
  return LegalPage
}

export const MentionsLegales = page('mentions')
export const ConditionsVente = page('cgv')
export const ConditionsUtilisation = page('cgu')
export const Confidentialite = page('confidentialite')
export const Cookies = page('cookies')
export function Retractation() {
  const legalPage = PAGES.find((item) => item.id === 'retractation')
  return <LegalDocument page={legalPage} extra={<WithdrawalForm />} />
}
