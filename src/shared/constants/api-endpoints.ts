export { API_BASE_URL } from "@/src/config/api-base-url"

export const API_ENDPOINTS = {
  HEALTH: "/health",
  AUTH: {
    SESSION: "/auth/session",
  },
  USERS: {
    GET_ME: "/users/me",
    UPDATE_ME: "/users/me",
    DELETE_ME: "/users/me",
    DATA_BRANCHES: "/users/me/data/branches",
    WIPE_DATA: "/users/me/data/wipe",
    MODULE: (slug: string) => `/users/me/modules/${slug}`,
    RELEASE_NOTES_SEEN: "/users/me/release-notes-seen",
  },
  NOTIFICATIONS: {
    LIST: "/notifications",
    CREATE: "/notifications",
    UNREAD_COUNT: "/notifications/unread-count",
    READ_ALL: "/notifications/read-all",
    MARK_READ: (id: string) => `/notifications/${id}/read`,
    PUSH_TOKENS: "/notifications/push-tokens",
    DEACTIVATE_PUSH_TOKEN: (token: string) =>
      `/notifications/push-tokens/${token}`,
  },
  INTELLIGENCE: {
    DASHBOARD: "/intelligence",
    MESSAGES: "/intelligence/messages",
    MESSAGE: (id: string) => `/intelligence/messages/${encodeURIComponent(id)}`,
    DATASET: "/intelligence/dataset",
    REVIEW_QUEUE: "/intelligence/review-queue",
    REVIEW_GROUPS: "/intelligence/review-groups",
    VERIFY_REVIEW_GROUP: "/intelligence/review-groups/verifications",
    VERIFY_REVIEW_SELECTION: "/intelligence/messages/verifications/batch",
    VERIFY_MESSAGE: (id: string) =>
      `/intelligence/messages/${encodeURIComponent(id)}/verifications`,
    RUNS: "/intelligence/runs",
    EVALUATE_RUNS: "/intelligence/runs/evaluate",
    COMPARE_RUNS: "/intelligence/runs/compare",
    SIGNAL: (signalId: string) =>
      `/intelligence/signals/${encodeURIComponent(signalId)}`,
    CONNECT_EMAIL: "/intelligence/email/connect",
    OAUTH_DIAGNOSTICS: "/intelligence/email/oauth/diagnostics",
    SYNC_EMAIL: "/intelligence/email/sync",
    RESET_EMAIL: "/intelligence/email/reset",
    EMAIL_USAGE: "/intelligence/email/usage",
    EMAIL_PRODUCT_PROPOSALS: "/intelligence/email/product-proposals",
    EMAIL_PRODUCT_PROPOSAL_DISCOVER:
      "/intelligence/email/product-proposals/discover",
    EMAIL_PRODUCT_PROPOSAL_APPROVE: (proposalId: string) =>
      `/intelligence/email/product-proposals/${encodeURIComponent(proposalId)}/approve`,
    EMAIL_PRODUCT_PROPOSAL_DISCARD: (proposalId: string) =>
      `/intelligence/email/product-proposals/${encodeURIComponent(proposalId)}/discard`,
    KNOWLEDGE: "/intelligence/knowledge",
    KNOWLEDGE_ADMIN_QUEUE: "/intelligence/knowledge/admin/queue",
    KNOWLEDGE_PROMOTE: (knowledgeId: string) =>
      `/intelligence/knowledge/admin/${encodeURIComponent(knowledgeId)}/promote`,
    KNOWLEDGE_REVERT: (knowledgeId: string) =>
      `/intelligence/knowledge/admin/${encodeURIComponent(knowledgeId)}/revert`,
    KNOWLEDGE_EXPORT: "/intelligence/knowledge/me/export",
    KNOWLEDGE_DELETE: "/intelligence/knowledge/me",
    CONVERSATIONS: "/intelligence/conversations",
    AGENT_USAGE: "/intelligence/conversations/usage",
    CONVERSATION: (conversationId: string) =>
      `/intelligence/conversations/${encodeURIComponent(conversationId)}`,
    CONVERSATION_LATEST: "/intelligence/conversations/latest",
    CONVERSATION_MESSAGES: (conversationId: string) =>
      `/intelligence/conversations/${encodeURIComponent(conversationId)}/messages`,
    VIEW_SUGGESTIONS: "/intelligence/view-suggestions",
    VIEW_SUGGESTION: (suggestionId: string) =>
      `/intelligence/view-suggestions/${encodeURIComponent(suggestionId)}`,
    ACTIONS: "/intelligence/actions",
    ACTION: (actionId: string) =>
      `/intelligence/actions/${encodeURIComponent(actionId)}`,
    ACTION_CONFIRM: (actionId: string) =>
      `/intelligence/actions/${encodeURIComponent(actionId)}/confirm`,
    ACTION_CANCEL: (actionId: string) =>
      `/intelligence/actions/${encodeURIComponent(actionId)}/cancel`,
    ACTION_UNDO: (actionId: string) =>
      `/intelligence/actions/${encodeURIComponent(actionId)}/undo`,
    MEMORIES: "/intelligence/memories",
    MEMORY: (memoryId: string) =>
      `/intelligence/memories/${encodeURIComponent(memoryId)}`,
    MEMORY_CONFIRM: (memoryId: string) =>
      `/intelligence/memories/${encodeURIComponent(memoryId)}/confirm`,
    MEMORY_DISCARD: (memoryId: string) =>
      `/intelligence/memories/${encodeURIComponent(memoryId)}/discard`,
    CONSENT: "/intelligence/preferences/consent",
    ROLES: "/intelligence/admin/roles",
    ROLE: (userId: string) =>
      `/intelligence/admin/roles/${encodeURIComponent(userId)}`,
  },
  FINANCE: {
    INSTITUTIONS: "/finance/institutions",
    INSTITUTION_CATALOG: "/finance/institution-catalog",
    INSTITUTION: (id: string) => `/finance/institutions/${id}`,
    INSTITUTION_RESTORE: (id: string) => `/finance/institutions/${id}/restore`,
    INSTITUTION_LOGO: (id: string) => `/finance/institutions/${id}/logo`,
    BRANDS_SEARCH: "/brands/search",
    CURRENCIES: "/finance/currencies",
    RECYCLE_BIN: "/finance/recycle-bin",
    ACCOUNTS: "/finance/accounts",
    ACCOUNT: (id: string) => `/finance/accounts/${id}`,
    ACCOUNT_RESTORE: (id: string) => `/finance/accounts/${id}/restore`,
    ACCOUNT_HISTORY: (id: string) => `/finance/accounts/${id}/history`,
    CARDS: "/finance/cards",
    CARD: (id: string) => `/finance/cards/${id}`,
    CARD_RESTORE: (id: string) => `/finance/cards/${id}/restore`,
    CARD_HISTORY: (id: string) => `/finance/cards/${id}/history`,
    CARD_BALANCES: (id: string) => `/finance/cards/${id}/balances`,
    CARD_BALANCE: (id: string, currency: string) =>
      `/finance/cards/${id}/balances/${encodeURIComponent(currency)}`,
    CARD_CREDIT_LIMIT: (id: string) =>
      `/finance/cards/${id}/balances/credit-limit`,
    CARD_STATEMENTS: (id: string) => `/finance/cards/${id}/statements`,
    CARD_STATEMENT: (id: string, statementId: string) =>
      `/finance/cards/${id}/statements/${statementId}`,
    CARD_STATEMENT_IMPORT: (id: string) =>
      `/finance/cards/${id}/statements/import`,
    ACCOUNT_STATEMENT_IMPORT: (id: string) =>
      `/finance/accounts/${id}/statements/import`,
    STATEMENT_IMPORT: (id: string) => `/finance/statement-imports/${id}`,
    STATEMENT_IMPORT_LINE: (id: string, lineId: string) =>
      `/finance/statement-imports/${id}/lines/${lineId}`,
    STATEMENT_IMPORT_APPLY: (id: string) =>
      `/finance/statement-imports/${id}/apply`,
    BALANCE_ADJUSTMENT: "/finance/balance-adjustments",
    TRANSACTIONS: "/finance/transactions",
    TRANSFERS: "/finance/transfers",
    CARD_PAYMENTS: "/finance/card-payments",
    IMPORTS_REVIEW: "/finance/imports/review",
    IMPORT_REVIEW_RESOLVE: (id: string) =>
      `/finance/imports/review/${id}/resolve`,
    TRANSFER: (id: string) => `/finance/transfers/${id}`,
    TRANSFER_UNCONFIRM: (id: string) => `/finance/transfers/${id}/unconfirm`,
    TRANSFER_CONFIRM: (id: string) => `/finance/transfers/${id}/confirm`,
    TRANSFER_REVERSE: (id: string) => `/finance/transfers/${id}/reverse`,
    TRANSACTION: (id: string) => `/finance/transactions/${id}`,
    TRANSACTION_MERGE: (id: string) => `/finance/transactions/${id}/merge`,
    TRANSACTION_NOT_DUPLICATE: (id: string) =>
      `/finance/transactions/${id}/not-duplicate`,
    TRANSACTION_RESTORE: (id: string) => `/finance/transactions/${id}/restore`,
    TRANSACTION_CONFIRM: (id: string) => `/finance/transactions/${id}/confirm`,
    TRANSACTION_UNCONFIRM: (id: string) =>
      `/finance/transactions/${id}/unconfirm`,
    TRANSACTION_REVERSE: (id: string) => `/finance/transactions/${id}/reverse`,
    TRANSACTION_LINK: (id: string) => `/finance/transactions/${id}/link`,
    CATEGORIES: "/finance/categories",
    CATEGORY: (id: string) => `/finance/categories/${id}`,
    CATEGORY_RESTORE: (id: string) => `/finance/categories/${id}/restore`,
    BUDGETS: "/finance/budgets",
    BUDGET: (id: string) => `/finance/budgets/${id}`,
    BUDGET_TRANSACTIONS: (id: string) => `/finance/budgets/${id}/transactions`,
    BUDGET_RESTORE: (id: string) => `/finance/budgets/${id}/restore`,
    SAVINGS_GOALS: "/finance/savings-goals",
    SAVINGS_GOAL: (id: string) => `/finance/savings-goals/${id}`,
    SAVINGS_GOAL_RESTORE: (id: string) =>
      `/finance/savings-goals/${id}/restore`,
    SAVINGS_GOAL_CONTRIBUTIONS: (id: string) =>
      `/finance/savings-goals/${id}/allocations`,
    SAVINGS_GOAL_CONTRIBUTION: (id: string, contributionId: string) =>
      `/finance/savings-goals/${id}/allocations/${contributionId}`,
    RECEIVABLE_PAYMENTS: (id: string) => `/finance/receivables/${id}/payments`,
    LOANS: "/finance/loans",
    LOAN: (id: string) => `/finance/loans/${id}`,
    LOAN_RESTORE: (id: string) => `/finance/loans/${id}/restore`,
    LOAN_INSTALLMENTS: (id: string) => `/finance/loans/${id}/installments`,
    LOAN_SCHEDULE: (id: string) => `/finance/loans/${id}/schedule`,
    LOAN_PREPAYMENTS: (id: string) => `/finance/loans/${id}/prepayments`,
    LOAN_PAY_NEXT_INSTALLMENT: (id: string) =>
      `/finance/loans/${id}/pay-next-installment`,
    LOAN_PREPAYMENTS_PREVIEW: (id: string) =>
      `/finance/loans/${id}/prepayments/preview`,
    RECEIVABLES: "/finance/receivables",
    RECEIVABLE_SHARES: "/finance/receivable-shares",
    RECEIVABLE_SHARE_REVOKE: (id: string) =>
      `/finance/receivable-shares/${id}/revoke`,
    PUBLIC_RECEIVABLE_SHARE: (token: string) =>
      `/public/receivable-shares/${encodeURIComponent(token)}`,
    RECEIVABLE: (id: string) => `/finance/receivables/${id}`,
    RECEIVABLE_RESTORE: (id: string) => `/finance/receivables/${id}/restore`,
    RECEIVABLE_WRITE_OFF: (id: string) =>
      `/finance/receivables/${id}/write-off`,
    ANALYTICS_SUMMARY: "/finance/analytics/summary",
    ANALYTICS_WEEKLY_SUMMARY: "/finance/analytics/weekly-summary",
    ANALYTICS_SPENDING_BY_CATEGORY: "/finance/analytics/spending-by-category",
    ANALYTICS_BUDGET_STATUS: "/finance/analytics/budget-status",
    ANALYTICS_SPENDING_OVER_TIME: "/finance/analytics/spending-over-time",
    BANK_CHARGES: "/finance/bank-charges",
    BALANCE_SHEET: "/finance/balance-sheet",
    EXCHANGE_RATES: "/finance/exchange-rates",
    BASE_CURRENCY: "/finance/base-currency",
    MERCHANTS: "/finance/merchants",
    MERCHANT_SUGGEST: "/finance/merchants/suggest",
    MERCHANT: (id: string) => `/finance/merchants/${id}`,
    MERCHANT_RESTORE: (id: string) => `/finance/merchants/${id}/restore`,
    MERCHANT_MERGE: (id: string) => `/finance/merchants/${id}/merge`,
    MERCHANT_LOGO: (id: string) => `/finance/merchants/${id}/logo`,
    MERCHANT_DUPLICATES: (id: string) => `/finance/merchants/${id}/duplicates`,
    MERCHANT_DUPLICATE_DISMISS: (id: string, otherId: string) =>
      `/finance/merchants/${id}/duplicates/${otherId}/dismiss`,
    RECURRING: "/finance/recurring",
    RECURRING_UPCOMING: "/finance/recurring/upcoming",
    RECURRING_PATTERN: (id: string) => `/finance/recurring/${id}`,
    SUBSCRIPTIONS: "/finance/subscriptions",
    SUBSCRIPTION_SUMMARY: "/finance/subscriptions/summary",
    SUBSCRIPTION_BREAKDOWN: "/finance/subscriptions/breakdown",
    SUBSCRIPTION_UPCOMING: "/finance/subscriptions/upcoming",
    SUBSCRIPTION_ALERTS: "/finance/subscriptions/alerts",
    SUBSCRIPTION_ALERT_DISMISS_ALL: "/finance/subscriptions/alerts/dismiss-all",
    SUBSCRIPTION: (id: string) => `/finance/subscriptions/${id}`,
    SUBSCRIPTION_PAUSE: (id: string) => `/finance/subscriptions/${id}/pause`,
    SUBSCRIPTION_RESUME: (id: string) => `/finance/subscriptions/${id}/resume`,
    SUBSCRIPTION_CANCEL: (id: string) => `/finance/subscriptions/${id}/cancel`,
    SUBSCRIPTION_PAYMENTS: (id: string) =>
      `/finance/subscriptions/${id}/payments`,
    SUBSCRIPTION_LOGO: (id: string) => `/finance/subscriptions/${id}/logo`,
    RECONCILIATIONS: "/finance/reconciliations",
    RECONCILIATION_PREVIEW: "/finance/reconciliations/preview",
    RECONCILIATION: (id: string) => `/finance/reconciliations/${id}`,
    RECONCILIATION_RESTORE: (id: string) =>
      `/finance/reconciliations/${id}/restore`,
    RECONCILIATION_STATUS: "/finance/reconciliations/status",
    INTEGRITY_CHECK: "/finance/integrity/check",
    INTEGRITY_RECALCULATE: "/finance/integrity/recalculate",
  },
} as const
