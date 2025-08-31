import z from "zod";

// User schemas
export const UserSchema = z.object({
  id: z.number(),
  email: z.string(),
  name: z.string(),
  role: z.enum(['user', 'admin']),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  password: z.string().min(6),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

// Household schemas
export const HouseholdSchema = z.object({
  id: z.number(),
  name: z.string(),
  admin_user_id: z.number(),
  invite_code: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateHouseholdSchema = z.object({
  name: z.string().min(1),
});

export const JoinHouseholdSchema = z.object({
  invite_code: z.string(),
});

// Item schemas
export const ItemSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  category: z.string().nullable(),
  quantity: z.number(),
  unit: z.string().nullable(),
  location: z.string().nullable(),
  purchase_date: z.string().nullable(),
  expiry_date: z.string().nullable(),
  purchase_price: z.number().nullable(),
  expected_duration_days: z.number().nullable(),
  actual_durations: z.string().nullable(), // JSON array
  barcode: z.string().nullable(),
  tags: z.string().nullable(), // JSON array
  notes: z.string().nullable(),
  owner_id: z.number(),
  household_id: z.number().nullable(),
  is_shared: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateItemSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  category: z.string().optional(),
  quantity: z.number().default(0),
  unit: z.string().optional(),
  location: z.string().optional(),
  purchase_date: z.string().optional(),
  expiry_date: z.string().optional(),
  purchase_price: z.number().optional(),
  expected_duration_days: z.number().optional(),
  barcode: z.string().optional(),
  tags: z.array(z.string()).optional(),
  notes: z.string().optional(),
  household_id: z.number().optional(),
  is_shared: z.boolean().default(false),
});

export const UpdateItemSchema = CreateItemSchema.partial();

// Suggestion schemas
export const SuggestionSchema = z.object({
  id: z.number(),
  item_name: z.string(),
  category: z.string().nullable(),
  reason: z.string().nullable(),
  priority: z.enum(['low', 'medium', 'high']),
  status: z.enum(['pending', 'approved', 'rejected']),
  suggested_by_ai: z.boolean(),
  user_id: z.number(),
  household_id: z.number().nullable(),
  reviewed_by: z.number().nullable(),
  date_reviewed: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateSuggestionSchema = z.object({
  item_name: z.string().min(1),
  category: z.string().optional(),
  reason: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  household_id: z.number().optional(),
});

export const UpdateSuggestionSchema = z.object({
  status: z.enum(['approved', 'rejected']),
});

// Bill schemas
export const BillSchema = z.object({
  id: z.number(),
  name: z.string(),
  amount: z.number(),
  due_date: z.string().nullable(),
  category: z.string().nullable(),
  recurrence: z.string().nullable(),
  visibility: z.string().nullable(),
  payment_reference: z.string().nullable(),
  is_paid: z.boolean(),
  paid_date: z.string().nullable(),
  user_id: z.number(),
  household_id: z.number().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateBillSchema = z.object({
  name: z.string().min(1),
  amount: z.number().positive(),
  due_date: z.string().optional(),
  category: z.string().optional(),
  recurrence: z.enum(['monthly', 'weekly', 'custom']).default('monthly'),
  visibility: z.enum(['private', 'shared']).default('shared'),
  payment_reference: z.string().optional(),
  household_id: z.number().optional(),
});

export const UpdateBillSchema = CreateBillSchema.partial().extend({
  is_paid: z.boolean().optional(),
  paid_date: z.string().optional(),
});

// Transaction schemas
export const TransactionSchema = z.object({
  id: z.number(),
  description: z.string(),
  amount: z.number(),
  type: z.enum(['income', 'expense']),
  category: z.string().nullable(),
  transaction_date: z.string(),
  user_id: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateTransactionSchema = z.object({
  description: z.string().min(1),
  amount: z.number(),
  type: z.enum(['income', 'expense']),
  category: z.string().optional(),
  transaction_date: z.string(),
});

// Report schemas
export const ReportSchema = z.object({
  id: z.string(),
  type: z.enum(['inventory', 'financial', 'bills']),
  data: z.record(z.any()),
  generated_at: z.string(),
});

export const GenerateReportSchema = z.object({
  type: z.enum(['inventory', 'financial', 'bills']),
  filters: z.record(z.any()).optional(),
});

// User Settings schemas
export const UserSettingsSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  sms_sync_enabled: z.boolean(),
  notifications_low_stock: z.boolean(),
  notifications_bills: z.boolean(),
  notifications_suggestions: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const UpdateUserSettingsSchema = z.object({
  sms_sync_enabled: z.boolean().optional(),
  notifications_low_stock: z.boolean().optional(),
  notifications_bills: z.boolean().optional(),
  notifications_suggestions: z.boolean().optional(),
});

// Mark Item Finished schema
export const MarkItemFinishedSchema = z.object({
  actual_duration_days: z.number().positive(),
  notes: z.string().optional(),
});

// Type exports
export type User = z.infer<typeof UserSchema>;
export type CreateUser = z.infer<typeof CreateUserSchema>;
export type Login = z.infer<typeof LoginSchema>;

export type Household = z.infer<typeof HouseholdSchema>;
export type CreateHousehold = z.infer<typeof CreateHouseholdSchema>;
export type JoinHousehold = z.infer<typeof JoinHouseholdSchema>;

export type Item = z.infer<typeof ItemSchema>;
export type CreateItem = z.infer<typeof CreateItemSchema>;
export type UpdateItem = z.infer<typeof UpdateItemSchema>;

export type Suggestion = z.infer<typeof SuggestionSchema>;
export type CreateSuggestion = z.infer<typeof CreateSuggestionSchema>;
export type UpdateSuggestion = z.infer<typeof UpdateSuggestionSchema>;

export type Bill = z.infer<typeof BillSchema>;
export type CreateBill = z.infer<typeof CreateBillSchema>;
export type UpdateBill = z.infer<typeof UpdateBillSchema>;

export type Transaction = z.infer<typeof TransactionSchema>;
export type CreateTransaction = z.infer<typeof CreateTransactionSchema>;

export type Report = z.infer<typeof ReportSchema>;
export type GenerateReport = z.infer<typeof GenerateReportSchema>;

export type UserSettings = z.infer<typeof UserSettingsSchema>;
export type UpdateUserSettings = z.infer<typeof UpdateUserSettingsSchema>;
export type MarkItemFinished = z.infer<typeof MarkItemFinishedSchema>;
