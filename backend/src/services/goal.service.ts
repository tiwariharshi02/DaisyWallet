import { supabaseAdmin } from '../config/supabase.js';
import type { Goal, GoalContribution, GoalStatus, PaginatedGoalsResponse } from '../types/goal.js';
import type { CreateGoalInput, GetGoalsQueryInput, UpdateGoalInput } from '../validators/goal.validator.js';
import { AppError } from '../utils/AppError.js';

export interface DbGoalContribution {
  id: string;
  goal_id: string;
  user_id: string;
  amount: number | string;
  note: string;
  contributed_at: string;
  created_at: string;
}

export interface DbGoalRow {
  id: string;
  user_id: string;
  name: string;
  emoji: string;
  color: string;
  target_amount: number | string;
  saved_amount: number | string;
  deadline: string | null;
  status: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  contributions?: DbGoalContribution[];
}

export function mapDbRowToGoal(row: DbGoalRow): Goal {
  const targetAmount = Number(row.target_amount);
  const savedAmount = Number(row.saved_amount);
  const remainingAmount = Math.max(0, targetAmount - savedAmount);
  const progressPercentage = targetAmount > 0 ? Math.round((savedAmount / targetAmount) * 100) : 0;

  // Calculate remaining days
  let remainingDays: number | null = null;
  if (row.deadline) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const deadlineDate = new Date(row.deadline);
    const diffTime = deadlineDate.getTime() - today.getTime();
    remainingDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // Calculate dynamic status
  let status: GoalStatus = 'Active';
  if (row.status === 'archived') {
    status = 'Archived' as GoalStatus;
  } else if (savedAmount >= targetAmount) {
    status = 'Completed';
  } else if (
    row.deadline &&
    new Date(row.deadline) < new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())
  ) {
    status = 'Overdue';
  } else {
    status = 'Active';
  }

  // Map contributions list if available
  const contributions: GoalContribution[] = (row.contributions || []).map((c) => ({
    id: c.id,
    goalId: c.goal_id,
    amount: Number(c.amount),
    note: c.note,
    contributedAt: c.contributed_at,
  }));

  // Sort contributions newest first
  contributions.sort((a, b) => new Date(b.contributedAt).getTime() - new Date(a.contributedAt).getTime());

  return {
    id: row.id,
    name: row.name,
    emoji: row.emoji,
    color: row.color,
    targetAmount,
    savedAmount,
    remainingAmount,
    progressPercentage,
    deadline: row.deadline || null,
    remainingDays,
    status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    contributions,
  };
}

/**
 * Fetch list of active savings goals with pagination, filters, and custom sorting.
 */
export async function getGoals(userId: string, filters: GetGoalsQueryInput): Promise<PaginatedGoalsResponse> {
  const page = filters.page && filters.page > 0 ? filters.page : 1;
  const limit = filters.limit && filters.limit > 0 ? filters.limit : 20;

  // Query all active goals for this user (including contributions)
  const { data, error } = await supabaseAdmin
    .from('savings_goals')
    .select('*, contributions:goal_contributions(*)')
    .eq('user_id', userId)
    .is('deleted_at', null);

  if (error) {
    throw new AppError('Failed to fetch savings goals', 500, {
      code: 'GOALS_FETCH_FAILED',
      details: error.message,
    });
  }

  // Map to core Domain models to calculate dynamic fields
  let goals = (data || []).map((row: any) => mapDbRowToGoal(row as DbGoalRow));

  // Filter archived goals or filter by specific status
  if (filters.status) {
    goals = goals.filter((g) => g.status.toLowerCase() === filters.status!.toLowerCase());
  } else {
    // Exclude archived goals by default
    goals = goals.filter((g) => g.status !== ('Archived' as any));
  }

  // Apply sorting
  const sortCol = filters.sortBy || 'createdAt';
  const ascending = filters.sortOrder === 'asc';

  goals.sort((a, b) => {
    let comparison = 0;
    if (sortCol === 'deadline') {
      const timeA = a.deadline ? new Date(a.deadline).getTime() : (ascending ? Infinity : -Infinity);
      const timeB = b.deadline ? new Date(b.deadline).getTime() : (ascending ? Infinity : -Infinity);
      comparison = timeA - timeB;
    } else if (sortCol === 'targetAmount') {
      comparison = a.targetAmount - b.targetAmount;
    } else {
      comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    return ascending ? comparison : -comparison;
  });

  // Paginate list slice
  const totalCount = goals.length;
  const totalPages = Math.ceil(totalCount / limit);
  const from = (page - 1) * limit;
  const paginatedGoals = goals.slice(from, from + limit);

  return {
    goals: paginatedGoals,
    pagination: {
      page,
      limit,
      totalCount,
      totalPages,
    },
  };
}

/**
 * Create a new savings goal.
 */
export async function createGoal(userId: string, input: CreateGoalInput): Promise<Goal> {
  const dbData = {
    user_id: userId,
    name: input.name,
    emoji: input.emoji || '🎯',
    color: input.color,
    target_amount: input.targetAmount,
    deadline: input.deadline || null,
    status: 'active',
  };

  const { data, error } = await supabaseAdmin
    .from('savings_goals')
    .insert(dbData)
    .select('*, contributions:goal_contributions(*)')
    .single();

  if (error || !data) {
    throw new AppError('Failed to create savings goal', 500, {
      code: 'GOAL_CREATION_FAILED',
      details: error?.message,
    });
  }

  return mapDbRowToGoal(data as DbGoalRow);
}

/**
 * Update an existing savings goal or add a contribution deposit.
 */
export async function updateGoal(userId: string, id: string, input: UpdateGoalInput): Promise<Goal> {
  // Check ownership
  const { data: existing, error: findError } = await supabaseAdmin
    .from('savings_goals')
    .select('id')
    .eq('id', id)
    .eq('user_id', userId)
    .is('deleted_at', null)
    .single();

  if (findError || !existing) {
    throw new AppError('Savings goal not found', 404, { code: 'GOAL_NOT_FOUND' });
  }

  // 1. If amount is provided, log a contribution first (database triggers will sync savings goals table)
  if (input.amount !== undefined) {
    const { error: contribError } = await supabaseAdmin.from('goal_contributions').insert({
      goal_id: id,
      user_id: userId,
      amount: input.amount,
      note: input.note || 'Savings contribution',
    });

    if (contribError) {
      throw new AppError('Failed to record savings contribution', 500, {
        code: 'CONTRIBUTION_FAILED',
        details: contribError.message,
      });
    }
  }

  // 2. Perform settings update on the goal itself
  const dbData: Record<string, any> = {
    updated_at: new Date().toISOString(),
  };

  if (input.name !== undefined) dbData.name = input.name;
  if (input.emoji !== undefined) dbData.emoji = input.emoji;
  if (input.color !== undefined) dbData.color = input.color;
  if (input.targetAmount !== undefined) dbData.target_amount = input.targetAmount;
  if (input.deadline !== undefined) dbData.deadline = input.deadline;
  if (input.status !== undefined) dbData.status = input.status;

  // Execute update if any goal fields are changed
  if (Object.keys(dbData).length > 1) {
    const { error: updateError } = await supabaseAdmin
      .from('savings_goals')
      .update(dbData)
      .eq('id', id)
      .eq('user_id', userId);

    if (updateError) {
      throw new AppError('Failed to update savings goal details', 500, {
        code: 'GOAL_UPDATE_FAILED',
        details: updateError.message,
      });
    }
  }

  // 3. Fetch final goal state including all contributions
  const { data, error } = await supabaseAdmin
    .from('savings_goals')
    .select('*, contributions:goal_contributions(*)')
    .eq('id', id)
    .eq('user_id', userId)
    .single();

  if (error || !data) {
    throw new AppError('Failed to retrieve updated savings goal', 500, {
      code: 'GOAL_RETRIEVAL_FAILED',
      details: error?.message,
    });
  }

  return mapDbRowToGoal(data as DbGoalRow);
}

/**
 * Soft delete a savings goal by setting deleted_at = NOW().
 */
export async function deleteGoal(userId: string, id: string): Promise<void> {
  const { data: existing, error: findError } = await supabaseAdmin
    .from('savings_goals')
    .select('id')
    .eq('id', id)
    .eq('user_id', userId)
    .is('deleted_at', null)
    .single();

  if (findError || !existing) {
    throw new AppError('Savings goal not found', 404, { code: 'GOAL_NOT_FOUND' });
  }

  const { error } = await supabaseAdmin
    .from('savings_goals')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', userId);

  if (error) {
    throw new AppError('Failed to delete savings goal', 500, {
      code: 'GOAL_DELETION_FAILED',
      details: error.message,
    });
  }
}
