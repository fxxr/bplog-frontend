import {createContainer} from '../app/utils.js'

export const Sections = createContainer('section-container')
export const Section = ({children}) => (<section>{children}</section>)
export const Title = ({children}) => (<h2>{children}</h2>)