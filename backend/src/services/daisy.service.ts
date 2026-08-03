import { supabaseAdmin } from '../config/supabase.js';
import type {
  UserFinancialContext,
  ChatReplyResponse,
  AffordabilityInput,
  AffordabilityResponse,
  AffordabilityStatus
} from '../types/daisy.ts';
import { getProfile } from './profile.service.js';
import { getDashboardSummary } from './dashboard.service.js';
import { getSpendingAnalytics } from './analytics.service.js';
import { getMonthlyReport } from './report.service.js';
import { calculateAchievements } from './achievement.service.js';
import { AppError } from '../utils/AppError.js';

/**
 * Gather all user financial context variables in parallel from existing services.
 */
export async function buildFinancialContext(userId: string): Promise<UserFinancialContext> {
  const [profile, dashboard, analytics, monthlyReport, achievements] = await Promise.all([
    getProfile(userId),
    getDashboardSummary(userId),
    getSpendingAnalytics(userId),
    getMonthlyReport(userId),
    calculateAchievements(userId)
  ]);

  return {
    profile: {
      fullName: profile.fullName,
      currency: profile.currency,
      monthlyBudget: profile.monthlyBudget,
      theme: profile.theme,
      onboardingCompletedAt: profile.onboardingCompletedAt
    },
    dashboard,
    analytics,
    monthlyReport,
    achievements
  };
}

/**
 * Isolated response generator using rule-based algorithms.
 * Easily swappable later for Gemini/OpenAI integration.
 */
export async function generateResponse(message: string, context: UserFinancialContext): Promise<ChatReplyResponse> {
  const query = message.toLowerCase();
  const name = context.profile.fullName || 'friend';
  const currency = context.profile.currency;
  const spent = context.dashboard.totalSpent;
  const budget = context.dashboard.monthlyBudget;
  const remaining = context.dashboard.remainingBudget;
  const utilization = context.dashboard.budgetUtilizationPercentage;
  const activeGoals = context.monthlyReport.activeGoals;

  let reply = '';
  let suggestions: string[] = [];
  let contextUsed: Partial<UserFinancialContext> = {};

  if (
    query.includes('spend') ||
    query.includes('spent') ||
    query.includes('expense') ||
    query.includes('transaction') ||
    query.includes('summarize') ||
    query.includes('summary') ||
    query.includes('finances') ||
    query.includes('cost')
  ) {
    // Spending summary & overall finances
    contextUsed = { dashboard: context.dashboard };
    reply = `Hi ${name}! You've spent ${currency} ${spent} this month across ${context.dashboard.transactionCount} transactions. Out of your ${currency} ${budget} monthly budget, you have ${currency} ${remaining} remaining. Your overall budget utilization is at ${utilization}%.`;
    suggestions = ['Show my category breakdown', 'Explain my monthly insights', 'How can I save more?'];
  } else if (query.includes('category') || query.includes('categories') || query.includes('most')) {
    // Category metrics
    contextUsed = { analytics: context.analytics, monthlyReport: context.monthlyReport };
    const highestCat = context.analytics.highestSpendingCategory;
    const bestCat = context.monthlyReport.bestSpendingCategory;
    reply = `Your highest spending category is "${highestCat?.category?.name || 'none'}" where you spent ${currency} ${highestCat?.spent || 0}. On the bright side, your lowest spending category is "${bestCat?.name || 'none'}".`;
    suggestions = ['What was my largest expense?', 'Summarize my monthly budget'];
  } else if (
    query.includes('save') ||
    query.includes('savings') ||
    query.includes('deposit') ||
    query.includes('contribution')
  ) {
    // Savings suggestions
    contextUsed = { dashboard: context.dashboard, monthlyReport: context.monthlyReport };
    const topGoal = context.dashboard.topGoals[0];
    reply = `You have saved ${currency} ${context.dashboard.savingsAmount} in contributions this month! You have ${activeGoals} active savings goals. Your closest goal to completion is "${topGoal?.name || 'none'}" which is at ${topGoal?.progressPercentage || 0}% progress. Daisy suggests setting aside 20% of your income at the start of the month.`;
    suggestions = ['Show all active goals', 'What is my budget utilization?'];
  } else if (query.includes('goal') || query.includes('goals') || query.includes('target')) {
    // Goal progress
    contextUsed = { dashboard: context.dashboard, monthlyReport: context.monthlyReport };
    const topGoal = context.dashboard.topGoals[0];
    reply = `You have ${activeGoals} active goals, ${context.monthlyReport.completedGoals} completed goals, and ${context.monthlyReport.overdueGoals} overdue goals. Your top active goal is "${topGoal?.name || 'none'}" with target ${currency} ${topGoal?.targetAmount || 0} (${topGoal?.progressPercentage || 0}% progress).`;
    suggestions = ['How can I save more?', 'Explain my financial personality'];
  } else if (query.includes('personality') || query.includes('character') || query.includes('profile')) {
    // Financial Personality
    contextUsed = { monthlyReport: context.monthlyReport };
    const personality = context.monthlyReport.financialPersonality;
    reply = `Daisy has calculated your financial personality as "${personality.title}" (${personality.badge})! Description: ${personality.description} Reason: ${personality.reason}.`;
    suggestions = ['How can I improve my health score?', 'What are my achievements?'];
  } else if (
    query.includes('insight') ||
    query.includes('improve') ||
    query.includes('improvement') ||
    query.includes('health') ||
    query.includes('score') ||
    query.includes('tip')
  ) {
    // Insights & Improvement recommendations
    contextUsed = { dashboard: context.dashboard, monthlyReport: context.monthlyReport };
    const score = context.dashboard.financialHealthScore;
    const tips = context.monthlyReport.financialPersonality.improvementSuggestions;
    reply = `Your Financial Health Score is currently ${score}/100. Daisy recommends: ${tips.join(' ')}`;
    suggestions = ['Explain my financial personality', 'Summarize my finances'];
  } else if (
    query.includes('achievement') ||
    query.includes('achievements') ||
    query.includes('badge') ||
    query.includes('badges') ||
    query.includes('trophy')
  ) {
    // Achievements
    contextUsed = { achievements: context.achievements };
    const unlocked = context.achievements.filter((a) => a.status === 'Unlocked');
    reply = `You have unlocked ${unlocked.length} out of ${context.achievements.length} achievements! Badges unlocked include: ${unlocked.map((a) => `${a.badge} ${a.name}`).join(', ') || 'none yet'}. Keep logging and saving to unlock more!`;
    suggestions = ['What was my largest expense?', 'Summarize my finances'];
  } else if (query.includes('overspend') || query.includes('overspent') || query.includes('warning') || query.includes('alert')) {
    // Overspending alerts
    contextUsed = { dashboard: context.dashboard };
    reply = `Your budget utilization is at ${utilization}%. ${utilization > 100 ? 'Warning: you have overspent your monthly budget limit! Consider freezing non-essential category purchases.' : 'Good job! You are currently within your monthly budget limits.'}`;
    suggestions = ['What is my remaining budget?', 'How can I save more?'];
  } else {
    // Fallback general financial response
    contextUsed = { profile: context.profile };
    reply = `Hello ${name}! I am Daisy, your personal financial mascot chatbot 🌼. I can summarize your finances, analyze your budget, explain your financial personality, track your goals progress, or estimate if you can afford a new purchase. What would you like to know?`;
    suggestions = ['Summarize my finances', 'Explain my financial personality', 'Show my active goals'];
  }

  return {
    reply,
    suggestions,
    contextUsed
  };
}

/**
 * Handle AI chat logic: gathers context, writes history logging in DB, and returns computed response.
 */
export async function handleDaisyChat(userId: string, message: string): Promise<ChatReplyResponse> {
  const context = await buildFinancialContext(userId);
  const response = await generateResponse(message, context);

  // 1. Resolve or create chat session
  const { data: recentSession } = await supabaseAdmin
    .from('daisy_chat_sessions')
    .select('id')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('last_message_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  let sessionId: string;
  if (recentSession) {
    sessionId = recentSession.id;
  } else {
    const { data: newSession, error: sessionCreateError } = await supabaseAdmin
      .from('daisy_chat_sessions')
      .insert({
        user_id: userId,
        title: 'Daisy Chat Session'
      })
      .select('id')
      .single();

    if (sessionCreateError || !newSession) {
      throw new AppError('Failed to create chat session', 500, {
        code: 'SESSION_CREATION_FAILED',
        details: sessionCreateError?.message
      });
    }
    sessionId = newSession.id;
  }

  // 2. Insert user message in database history log
  const { error: userMsgError } = await supabaseAdmin
    .from('daisy_chat_history')
    .insert({
      session_id: sessionId,
      user_id: userId,
      role: 'user',
      content: message
    });

  if (userMsgError) {
    console.error('Failed to log user chat message:', userMsgError.message);
  }

  // 3. Insert assistant reply in database history log
  const { error: assistantMsgError } = await supabaseAdmin
    .from('daisy_chat_history')
    .insert({
      session_id: sessionId,
      user_id: userId,
      role: 'assistant',
      content: response.reply,
      metadata: {
        suggestions: response.suggestions,
        contextKeysUsed: Object.keys(response.contextUsed)
      }
    });

  if (assistantMsgError) {
    console.error('Failed to log assistant chat response:', assistantMsgError.message);
  }

  return response;
}

/**
 * Handle affordability checks: computes purchase limits, advice, and saves checks logs in DB.
 */
export async function processAffordabilityCheck(
  userId: string,
  input: AffordabilityInput
): Promise<AffordabilityResponse> {
  const context = await buildFinancialContext(userId);
  const { price, category, description } = input;

  const remaining = context.dashboard.remainingBudget;
  const budget = context.dashboard.monthlyBudget;
  const spent = context.dashboard.totalSpent;

  const remainingBudgetAfterPurchase = Number((remaining - price).toFixed(2));
  const budgetUtilizationAfterPurchase = budget > 0
    ? Math.min(100, Math.round(((spent + price) / budget) * 100))
    : 0;

  let status: AffordabilityStatus = 'AFFORDABLE';
  let recommendation = '';
  let explanation = '';
  let impactOnGoals = 'Low';
  let suggestedWeeklySavings = 0;

  const currency = context.profile.currency;
  const itemName = description || category || 'this item';

  if (remainingBudgetAfterPurchase < 0 || (budget > 0 && budgetUtilizationAfterPurchase > 100)) {
    status = 'NOT_RECOMMENDED';
    recommendation = `Buying ${itemName} is not recommended as it will exceed your monthly budget limits.`;
    explanation = `This purchase of ${currency} ${price} exceeds your remaining budget of ${currency} ${remaining} by ${currency} ${Math.abs(remainingBudgetAfterPurchase)}. Buying it now would push your budget utilization to ${budgetUtilizationAfterPurchase}%.`;
    impactOnGoals = 'High';
    suggestedWeeklySavings = Math.ceil(price / 4);
  } else if (budgetUtilizationAfterPurchase > 80 || price > remaining * 0.5) {
    status = 'CAUTION';
    recommendation = `Buying ${itemName} is possible, but leaves you with a very narrow budget cushion.`;
    explanation = `Your budget utilization will increase to ${budgetUtilizationAfterPurchase}%, leaving only ${currency} ${remainingBudgetAfterPurchase} for the rest of the month. Delaying this purchase is advised.`;
    impactOnGoals = 'Medium';
    suggestedWeeklySavings = Math.ceil(price / 2);
  } else {
    status = 'AFFORDABLE';
    recommendation = `This purchase fits comfortably within your remaining monthly budget.`;
    explanation = `You have a healthy remaining budget of ${currency} ${remaining}. After purchasing ${itemName}, you will still have ${currency} ${remainingBudgetAfterPurchase} left and your utilization will rise to ${budgetUtilizationAfterPurchase}%.`;
    impactOnGoals = 'Low';
    suggestedWeeklySavings = 0;
  }

  // Database insert log mapping
  const verdictMap = {
    AFFORDABLE: 'yes',
    CAUTION: 'maybe',
    NOT_RECOMMENDED: 'no'
  };

  const budgetHealth =
    context.monthlyReport.financialHealthScore >= 85 ? 'excellent' :
    context.monthlyReport.financialHealthScore >= 70 ? 'good' :
    context.monthlyReport.financialHealthScore >= 50 ? 'fair' : 'poor';

  const { error: insertError } = await supabaseAdmin
    .from('affordability_checks')
    .insert({
      user_id: userId,
      item_name: description || category || 'Purchase Item',
      item_price: price,
      verdict: verdictMap[status],
      remaining_budget: remainingBudgetAfterPurchase,
      savings_impact: suggestedWeeklySavings,
      goal_impact: { impact: impactOnGoals },
      budget_health: budgetHealth,
      explanation: [explanation]
    });

  if (insertError) {
    console.error('Failed to log affordability check in DB:', insertError.message);
  }

  return {
    status,
    remainingBudgetAfterPurchase,
    budgetUtilizationAfterPurchase,
    impactOnGoals,
    suggestedWeeklySavings,
    recommendation,
    explanation
  };
}
