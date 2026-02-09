import {createInlineContainer} from '../app/utils.js'
import {PopupButton} from './PopupButton.js'
import {DotsThree} from '@phosphor-icons/react'
import {useIsMobile} from '../app/hooks.js'
import {useTranslation} from 'react-i18next'

const YearLink = createInlineContainer('nav-link year-link')

const RestYears = ({yearLinks}) => {
  const {t} = useTranslation()
  const isMobile = useIsMobile()
  const columnCount = isMobile ? 4 : 10
  if (yearLinks?.length > 0) {
    const rows = yearLinks.reduce((rows, year) => {
      let current = rows[rows.length - 1]
      if (current.length >= columnCount) {
        current = []
        rows.push(current)
      }
      current.push(year)
      return rows
    }, [[]]).map(row => <div key={row}>{row}</div>)
    return <PopupButton
      content={rows}
      id="rest-years"
      icon={DotsThree}
      className="nav-link"
      iconSize={18}
      weight="bold"
      alt={t('restYears')}
    />
  }
  return null
}

export const YearSelect = props => {
  const isMobile = useIsMobile()
  const {years, selectedYear, selectYear, visibleYears = isMobile ? 2 : 6} = props
  const onClick = year => () => selectYear(year)
  const getClassName = year => year === selectedYear ? 'selected' : ''
  const yearLinks = years.map(year => (
    <YearLink onClick={onClick(year)} className={getClassName(year)} key={year}>
      {year}
    </YearLink>
  ))
  const visibleLinks = yearLinks.filter((_y, i) => i < visibleYears)
  const expandableLinks = yearLinks.filter((_y, i) => i >= visibleYears)
  return <>
    {visibleLinks}
    <RestYears yearLinks={expandableLinks} />
  </>
}