import {cls, isArr} from '../app/utils.js'
import {useShowMainMenuIndicator} from '../app/store.js'

const Title = ({title}) => <h1>{isArr(title) ? <>{title[0]}<br/>{title[1]}</> : title}</h1>

const TitleBlock = ({title}) => {
  const addGap = useShowMainMenuIndicator()
  return <div className={cls('app-title', {addGap})}>
    <Title title={title}/>
  </div>
}

const AppTitle = ({mobile, title: appTitle}) => {
  let title = appTitle
  if (mobile) {
    const inTwoRows = title.split(' ').length >= 4
    if (inTwoRows) {
      const words = title.split(' ')
      const firstRow = words[0] + ' ' + words[1]
      const secondRow = words.filter((_w, i) => i >= 2).join(' ')
      title = [firstRow, secondRow]
    }
  }
  return <TitleBlock title={title}/>
}

export default AppTitle