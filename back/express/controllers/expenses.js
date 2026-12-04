import db from '../db.js'
import HttpError from '../utils/HttpError.js'
import { datesEqual } from '../utils/dateUtils.js'
import { isCategoryValid } from './categories.js'
import { calculateUSD } from './rates.js'

export async function getAll(req, res) {
    const { userId } = req
    let {
        page = 0,
        elementsPerPage = 10,
        category = null,
        regular = null,
        day = null,
        month = null,
        year = null
    } = req.query
    month = Number.isInteger(Number.parseInt(month)) ? Number.parseInt(month) + 1 : null
    const offset = elementsPerPage * page
    if (category) {
        const expenses = await db.query(db.expenses.getAllByCategory, [userId, category, year, month, day, elementsPerPage, offset])
        res.json(expenses.rows)
    } else {
        const expenses = await db.query(db.expenses.getAllByRegular, [userId, regular, year, month, day, elementsPerPage, offset])
        res.json(expenses.rows)
    }
}

export async function getNamesByPrefix(req, res) {
    let { prefix } = req.params
    const { userId } = req
    prefix += '%'
    const names = await db.query(db.expenses.getNamesByPrefix, [userId, prefix])
    res.json(names.rows)
}

export async function getOne(req, res) {
    const { id } = req.params
    const { userId } = req
    const expense = await db.query(db.expenses.getOne, [userId, id])
    res.json(expense.rows)
}

export async function create(req, res) {
    const { userId } = req
    const newData = req.body
    newData.user_id = userId
    console.info('create expense: ', newData)
    const result = await createExpense(newData)
    res.json(result)
}

export async function editOne(req, res) {
    const { id } = req.params
    const { userId } = req
    const expenseRes = await db.query(db.expenses.getOne, [userId, id])
    const expense = expenseRes.rows[0]
    if (!expense) {
        throw new HttpError(400, 'no such expense :(')
    }
    if (req.body.sum && parseFloat(req.body.sum) !== parseFloat(expense.sum) ||
        req.body.date && !datesEqual(req.body.date, expense.date) ||
        req.body.currency && req.body.currency !== expense.currency ||
        !expense.inusd || expense.inusd === -1) {
        console.log('calculating inUSD...')
        expense.inusd = await calculateUSD(req.body.sum, req.body.date, req.body.currency)
    }
    if (req.body.category_id) {
        const isCatValid = await isCategoryValid(req.body.category_id, userId)
        if (!isCatValid) {
            throw new HttpError(400, 'cannot use this category')
        }
    }
    expense.category_id = req.body.category_id ? req.body.category_id : expense.category_id
    expense.name = req.body.name ? req.body.name : expense.name
    expense.sum = req.body.sum ? req.body.sum : expense.sum
    expense.currency = req.body.currency ? req.body.currency : expense.currency
    expense.date = req.body.date ? req.body.date : expense.date
    await db.query(db.expenses.updateOne, [
        userId,
        id,
        expense.category_id,
        expense.name,
        expense.sum,
        expense.inusd,
        expense.currency,
        expense.date
    ])
    res.sendStatus(200)
}

export async function deleteOne(req, res) {
    const { userId } = req
    const { id } = req.params
    if (!id) {
        throw new HttpError(400, 'empty request')
    }
    await db.query(db.expenses.deleteOne, [userId, id])
    res.sendStatus(200)
}

export async function deleteMany(req, res) {
    const { userId } = req
    const { ids } = req.body
    if (!ids || !ids.length) {
        throw new HttpError(400, 'empty request')
    }
    const offset = 2
    const placeholders = ids.map((_, i) => '$' + (i + offset)).join(', ')
    await db.query(db.expenses.deleteMany + ' (' + placeholders + ')', [userId, ...ids])
    res.sendStatus(200)
}

export async function createExpense(expenseData) {
    expenseData.inUSD = await calculateUSD(expenseData.sum, expenseData.date, expenseData.currency)
    if (!expenseData.reqular_id) {
        expenseData.reqular_id = null
    }
    const isCatValid = await isCategoryValid(expenseData.category_id, expenseData.user_id)
    if (!isCatValid) {
        throw new HttpError(400, 'cannot use this category')
    }
    const result = await db.query(db.expenses.createOne, [
        expenseData.user_id,
        expenseData.category_id,
        expenseData.name,
        expenseData.sum,
        expenseData.inUSD,
        expenseData.currency,
        expenseData.reqular_id,
        expenseData.date
    ])
    await db.query(db.suggestions.addOneExpense, [expenseData.name, expenseData.category_id])
    return result.rows
}

