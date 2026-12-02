const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec']

/**
 * 
 * @param {String} dateStr a string like 2024-06-05T05:33:00.000Z or whatever is suitable for Date()
 * @returns {Boolean} true if yes, false if no
 */
export function isItToday(dateStr) {
    const now = new Date()
    const date = new Date(dateStr)
    return now.getFullYear() === date.getFullYear() &&
        now.getMonth() === date.getMonth() &&
        now.getDate() === date.getDate()
}

/**
 * 
 * @param {String} dateStr a string like 2024-06-05T05:33:00.000Z or whatever is suitable for Date()
 * @returns {String} a string in a dd/MM/YYYY format
 */
export function dateString(dateStr) {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${day}.${month}.${year}`
}

/**
 * 
 * @param {String|Date|null} dateStr a string like 2024-06-05T05:33:00.000Z or whatever is suitable for Date()
 * @returns {String} a string in a yyyy-mm-dd format
 */
export function formatDateForDateInput(dateStr) {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

/**
 * 
 * @param {String} dateStr a string like 2024-06-05T05:33:00.000Z or whatever is suitable for Date()
 * @returns {String} a string in a "dd.MM.YYYY hh:mm" format
 */
export function dateTimeString(dateStr) {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${day}.${month}.${year} ${hours}:${minutes}`
}

/**
 * it used to be dateStr of 2024-06-05T05:33:00.000Z format (just like in postgresql), 
 * and one could pass to the function date.toISOString()
 * but the method gives the wrong hours (UTC), so it is no use
 * 
 * @param {Date} date date should be a Date Object
 * @returns {String} a string in the following format YYYY-MM-DDTHH:mm
 */
export function formatDateForInput(date) {
    // const strArr = dateStr.split(':')
    // return strArr[0] + ':' + strArr[1]
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day}T${hours}:${minutes}`
}

/**
 * 
 * @param {any} dateStr might be a string in the 'yyyy-mm-dd' format, or a Date object
 * @returns {Date} a Date object with current time, but with the Day, Month and Year from the dateStr
 */
export function convertDateToDatetime(dateStr) {
    const now = new Date()
    const date = new Date(dateStr)
    now.setFullYear(date.getFullYear())
    now.setMonth(date.getMonth(), date.getDate())
    return now
}

/**
 * 
 * @param {Number} monthOffset a negative or positive integer, indicates an offset from the current month (negative means future)
 * @returns {Object} an object like {month: 3, year: 1995, name: 'Apr'}, where month = 0-11 for Jan-Dec
 */
export function getMonthYearByOffset(monthOffset) {
    if (monthOffset === null || monthOffset === undefined) {
        return {
            month: null,
            name: null,
            year: null
        }
    }
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    let yearOffset = monthOffset > 0 ? Math.floor(monthOffset / 12) : Math.ceil(monthOffset / 12)
    const monthOffsetRemainder = monthOffset - 12 * yearOffset

    let month = currentMonth - monthOffsetRemainder
    if (month < 0) {
        month = 12 - month
        yearOffset++
    } else if (month > 11) {
        month = month - 12
        yearOffset--
    }
    const year = currentYear - yearOffset

    return {
        month: month,
        name: months[month],
        year: year
    }
}

/**
 * Takes a number from 1 to 12 and converts it to month's name. 
 * 
 * @param {Number} num a number from 1 to 12
 * @returns string like 'Jun' or 'Sept'
 */
export function getMonthStrByNum(num) {
    if (num < 1 || num > 12) return null
    return months[num - 1]
}