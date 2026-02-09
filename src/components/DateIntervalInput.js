import DateField from './DateField.js'

const DateIntervalInput = ({from, till}) => {
  return (
    <div className="date-interval-input">
      <DateField {...from.stdProps}/>
       &nbsp;&mdash;&nbsp;
      <DateField {...till.stdProps}/>
    </div>
  )
}

export default DateIntervalInput