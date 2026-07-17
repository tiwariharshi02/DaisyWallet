import { Router } from 'express';
import * as expenseController from '../controllers/expense.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.js';
import { createExpenseSchema, getExpensesQuerySchema, updateExpenseSchema } from '../validators/expense.validator.js';

const router = Router();

// Protect all expense routes
router.use(authenticate);

router.get('/', validate(getExpensesQuerySchema, 'query'), expenseController.getExpenses);
router.post('/', validate(createExpenseSchema, 'body'), expenseController.createExpense);
router.put('/:id', validate(updateExpenseSchema, 'body'), expenseController.updateExpense);
router.delete('/:id', expenseController.deleteExpense);

export default router;
