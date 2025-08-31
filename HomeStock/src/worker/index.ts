import { Hono } from "hono";
import { cors } from "hono/cors";
import { zValidator } from "@hono/zod-validator";
import { 
  CreateUserSchema, LoginSchema,
  CreateHouseholdSchema, JoinHouseholdSchema,
  CreateItemSchema, UpdateItemSchema,
  CreateSuggestionSchema, UpdateSuggestionSchema,
  CreateBillSchema, UpdateBillSchema,
  CreateTransactionSchema,
  GenerateReportSchema,
  MarkItemFinishedSchema
} from "@/shared/types";
import { 
  generateToken, 
  hashPassword, 
  verifyPassword, 
  requireAuth, 
  getCurrentUser 
} from "@/worker/auth";
import { Env } from "@/worker/types";

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

// Health check
app.get("/api/health", (c) => {
  return c.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Authentication routes
app.post("/api/auth/register", zValidator("json", CreateUserSchema), async (c) => {
  const { email, name, password } = c.req.valid("json");
  
  try {
    // Check if user already exists
    const existingUser = await c.env.DB.prepare(
      "SELECT id FROM users WHERE email = ?"
    ).bind(email).first();
    
    if (existingUser) {
      return c.json({ error: "User already exists" }, 400);
    }
    
    const passwordHash = await hashPassword(password);
    
    const result = await c.env.DB.prepare(
      "INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?) RETURNING id, email, name, role"
    ).bind(email, name, passwordHash).first();
    
    if (!result) {
      return c.json({ error: "Failed to create user" }, 500);
    }
    
    const token = await generateToken(
      result.id as number, 
      result.email as string, 
      result.role as string,
      c.env.JWT_SECRET
    );
    
    return c.json({ 
      user: { 
        id: result.id, 
        email: result.email, 
        name: result.name, 
        role: result.role 
      }, 
      token 
    });
  } catch (error) {
    return c.json({ error: "Registration failed" }, 500);
  }
});

app.post("/api/auth/login", zValidator("json", LoginSchema), async (c) => {
  const { email, password } = c.req.valid("json");
  
  try {
    const user = await c.env.DB.prepare(
      "SELECT id, email, name, role, password_hash FROM users WHERE email = ?"
    ).bind(email).first();
    
    if (!user || !(await verifyPassword(password, user.password_hash as string))) {
      return c.json({ error: "Invalid credentials" }, 401);
    }
    
    const token = await generateToken(
      user.id as number, 
      user.email as string, 
      user.role as string,
      c.env.JWT_SECRET
    );
    
    return c.json({ 
      user: { 
        id: user.id, 
        email: user.email, 
        name: user.name, 
        role: user.role 
      }, 
      token 
    });
  } catch (error) {
    return c.json({ error: "Login failed" }, 500);
  }
});

// Household routes
app.get("/api/households", requireAuth(), async (c) => {
  const user = getCurrentUser(c);
  
  try {
    const households = await c.env.DB.prepare(`
      SELECT h.* FROM households h 
      JOIN household_members hm ON h.id = hm.household_id 
      WHERE hm.user_id = ?
    `).bind(user.userId).all();
    
    return c.json(households.results);
  } catch (error) {
    return c.json({ error: "Failed to fetch households" }, 500);
  }
});

app.post("/api/households", requireAuth(), zValidator("json", CreateHouseholdSchema), async (c) => {
  const user = getCurrentUser(c);
  const { name } = c.req.valid("json");
  
  try {
    // Generate invite code
    const inviteCode = Math.random().toString(36).substring(2, 15);
    
    const household = await c.env.DB.prepare(
      "INSERT INTO households (name, admin_user_id, invite_code) VALUES (?, ?, ?) RETURNING *"
    ).bind(name, user.userId, inviteCode).first();
    
    if (!household) {
      return c.json({ error: "Failed to create household" }, 500);
    }
    
    // Add creator as admin member
    await c.env.DB.prepare(
      "INSERT INTO household_members (household_id, user_id, role) VALUES (?, ?, 'admin')"
    ).bind(household.id, user.userId).run();
    
    return c.json(household);
  } catch (error) {
    return c.json({ error: "Failed to create household" }, 500);
  }
});

app.post("/api/households/join", requireAuth(), zValidator("json", JoinHouseholdSchema), async (c) => {
  const user = getCurrentUser(c);
  const { invite_code } = c.req.valid("json");
  
  try {
    const household = await c.env.DB.prepare(
      "SELECT id FROM households WHERE invite_code = ?"
    ).bind(invite_code).first();
    
    if (!household) {
      return c.json({ error: "Invalid invite code" }, 400);
    }
    
    // Check if already a member
    const existingMember = await c.env.DB.prepare(
      "SELECT id FROM household_members WHERE household_id = ? AND user_id = ?"
    ).bind(household.id, user.userId).first();
    
    if (existingMember) {
      return c.json({ error: "Already a member of this household" }, 400);
    }
    
    await c.env.DB.prepare(
      "INSERT INTO household_members (household_id, user_id, role) VALUES (?, ?, 'member')"
    ).bind(household.id, user.userId).run();
    
    return c.json({ message: "Successfully joined household" });
  } catch (error) {
    return c.json({ error: "Failed to join household" }, 500);
  }
});

// Items routes
app.get("/api/items", requireAuth(), async (c) => {
  const user = getCurrentUser(c);
  const householdId = c.req.query("household_id");
  
  try {
    let query = "SELECT * FROM items WHERE owner_id = ?";
    let params = [user.userId];
    
    if (householdId) {
      // Verify user is member of household
      const membership = await c.env.DB.prepare(
        "SELECT id FROM household_members WHERE household_id = ? AND user_id = ?"
      ).bind(householdId, user.userId).first();
      
      if (!membership) {
        return c.json({ error: "Not a member of this household" }, 403);
      }
      
      query = "SELECT * FROM items WHERE household_id = ? AND is_shared = 1";
      params = [parseInt(householdId)];
    }
    
    const items = await c.env.DB.prepare(query).bind(...params).all();
    return c.json(items.results);
  } catch (error) {
    return c.json({ error: "Failed to fetch items" }, 500);
  }
});

app.post("/api/items", requireAuth(), zValidator("json", CreateItemSchema), async (c) => {
  const user = getCurrentUser(c);
  const itemData = c.req.valid("json");
  
  try {
    if (itemData.household_id) {
      // Verify user is member of household
      const membership = await c.env.DB.prepare(
        "SELECT id FROM household_members WHERE household_id = ? AND user_id = ?"
      ).bind(itemData.household_id, user.userId).first();
      
      if (!membership) {
        return c.json({ error: "Not a member of this household" }, 403);
      }
    }
    
    const tags = itemData.tags ? JSON.stringify(itemData.tags) : null;
    
    const item = await c.env.DB.prepare(`
      INSERT INTO items (
        name, description, category, quantity, unit, location, 
        purchase_date, expiry_date, purchase_price, expected_duration_days,
        barcode, tags, notes, owner_id, household_id, is_shared
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *
    `).bind(
      itemData.name,
      itemData.description || null,
      itemData.category || null,
      itemData.quantity || 0,
      itemData.unit || null,
      itemData.location || null,
      itemData.purchase_date || null,
      itemData.expiry_date || null,
      itemData.purchase_price || null,
      itemData.expected_duration_days || null,
      itemData.barcode || null,
      tags,
      itemData.notes || null,
      user.userId,
      itemData.household_id || null,
      itemData.is_shared || false
    ).first();
    
    return c.json(item);
  } catch (error) {
    return c.json({ error: "Failed to create item" }, 500);
  }
});

app.get("/api/items/:id", requireAuth(), async (c) => {
  const user = getCurrentUser(c);
  const itemId = c.req.param("id");
  
  try {
    const item = await c.env.DB.prepare(
      "SELECT * FROM items WHERE id = ? AND owner_id = ?"
    ).bind(itemId, user.userId).first();
    
    if (!item) {
      return c.json({ error: "Item not found" }, 404);
    }
    
    return c.json(item);
  } catch (error) {
    return c.json({ error: "Failed to fetch item" }, 500);
  }
});

app.put("/api/items/:id", requireAuth(), zValidator("json", UpdateItemSchema), async (c) => {
  const user = getCurrentUser(c);
  const itemId = c.req.param("id");
  const updates = c.req.valid("json");
  
  try {
    // Verify ownership
    const item = await c.env.DB.prepare(
      "SELECT owner_id FROM items WHERE id = ?"
    ).bind(itemId).first();
    
    if (!item || item.owner_id !== user.userId) {
      return c.json({ error: "Item not found or not owned by user" }, 404);
    }
    
    const updateFields = Object.keys(updates).filter(key => updates[key as keyof typeof updates] !== undefined);
    if (updateFields.length === 0) {
      return c.json({ error: "No fields to update" }, 400);
    }
    
    const setClause = updateFields.map(field => `${field} = ?`).join(", ");
    const values = updateFields.map(field => updates[field as keyof typeof updates]);
    
    await c.env.DB.prepare(`
      UPDATE items SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `).bind(...values, itemId).run();
    
    const updatedItem = await c.env.DB.prepare(
      "SELECT * FROM items WHERE id = ?"
    ).bind(parseInt(itemId)).first();
    
    return c.json(updatedItem);
  } catch (error) {
    return c.json({ error: "Failed to update item" }, 500);
  }
});

app.delete("/api/items/:id", requireAuth(), async (c) => {
  const user = getCurrentUser(c);
  const itemId = c.req.param("id");
  
  try {
    const result = await c.env.DB.prepare(
      "DELETE FROM items WHERE id = ? AND owner_id = ?"
    ).bind(itemId, user.userId).run();
    
    if (!result.success) {
      return c.json({ error: "Item not found or not owned by user" }, 404);
    }
    
    return c.json({ message: "Item deleted successfully" });
  } catch (error) {
    return c.json({ error: "Failed to delete item" }, 500);
  }
});

// Bills routes (personal only - no household exposure)
app.get("/api/bills", requireAuth(), async (c) => {
  const user = getCurrentUser(c);
  
  try {
    const bills = await c.env.DB.prepare(
      "SELECT * FROM bills WHERE user_id = ? ORDER BY due_date ASC"
    ).bind(user.userId).all();
    
    return c.json(bills.results);
  } catch (error) {
    return c.json({ error: "Failed to fetch bills" }, 500);
  }
});

app.post("/api/bills", requireAuth(), zValidator("json", CreateBillSchema), async (c) => {
  const user = getCurrentUser(c);
  const billData = c.req.valid("json");
  
  try {
    if (billData.household_id) {
      // Verify user is admin of household for bill creation
      const household = await c.env.DB.prepare(
        "SELECT admin_user_id FROM households WHERE id = ?"
      ).bind(billData.household_id as number).first();
      
      if (!household || household.admin_user_id !== user.userId) {
        return c.json({ error: "Only household admin can create bills" }, 403);
      }
    }
    
    const bill = await c.env.DB.prepare(`
      INSERT INTO bills (name, amount, due_date, category, recurrence, visibility, payment_reference, user_id, household_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *
    `).bind(
      billData.name,
      billData.amount,
      billData.due_date || null,
      billData.category || null,
      billData.recurrence || 'monthly',
      billData.visibility || 'shared',
      billData.payment_reference || null,
      user.userId,
      billData.household_id || null
    ).first();
    
    return c.json(bill);
  } catch (error) {
    return c.json({ error: "Failed to create bill" }, 500);
  }
});

// Transactions routes (personal only - strict privacy)
app.get("/api/transactions", requireAuth(), async (c) => {
  const user = getCurrentUser(c);
  
  try {
    const transactions = await c.env.DB.prepare(
      "SELECT * FROM transactions WHERE user_id = ? ORDER BY transaction_date DESC"
    ).bind(user.userId).all();
    
    return c.json(transactions.results);
  } catch (error) {
    return c.json({ error: "Failed to fetch transactions" }, 500);
  }
});

app.post("/api/transactions", requireAuth(), zValidator("json", CreateTransactionSchema), async (c) => {
  const user = getCurrentUser(c);
  const transactionData = c.req.valid("json");
  
  try {
    const transaction = await c.env.DB.prepare(`
      INSERT INTO transactions (description, amount, type, category, transaction_date, user_id)
      VALUES (?, ?, ?, ?, ?, ?) RETURNING *
    `).bind(
      transactionData.description,
      transactionData.amount,
      transactionData.type,
      transactionData.category || null,
      transactionData.transaction_date,
      user.userId
    ).first();
    
    return c.json(transaction);
  } catch (error) {
    return c.json({ error: "Failed to create transaction" }, 500);
  }
});

// Suggestions routes
app.get("/api/suggestions", requireAuth(), async (c) => {
  const user = getCurrentUser(c);
  const householdId = c.req.query("household_id");
  
  try {
    let query = "SELECT * FROM suggestions WHERE user_id = ? ORDER BY created_at DESC";
    let params = [user.userId];
    
    if (householdId) {
      // Verify user is member of household
      const membership = await c.env.DB.prepare(
        "SELECT id FROM household_members WHERE household_id = ? AND user_id = ?"
      ).bind(householdId, user.userId).first();
      
      if (!membership) {
        return c.json({ error: "Not a member of this household" }, 403);
      }
      
      query = "SELECT * FROM suggestions WHERE household_id = ? ORDER BY created_at DESC";
      params = [parseInt(householdId)];
    } else {
      // Get user's household suggestions if they're in a household
      const membership = await c.env.DB.prepare(
        "SELECT household_id FROM household_members WHERE user_id = ?"
      ).bind(user.userId).first();
      
      if (membership && membership.household_id) {
        query = "SELECT * FROM suggestions WHERE household_id = ? ORDER BY created_at DESC";
        params = [membership.household_id as number];
      }
    }
    
    const suggestions = await c.env.DB.prepare(query).bind(...params).all();
    return c.json(suggestions.results);
  } catch (error) {
    return c.json({ error: "Failed to fetch suggestions" }, 500);
  }
});

app.post("/api/suggestions", requireAuth(), zValidator("json", CreateSuggestionSchema), async (c) => {
  const user = getCurrentUser(c);
  const suggestionData = c.req.valid("json");
  
  try {
    // Get user's household ID if not provided
    let householdId = suggestionData.household_id;
    if (!householdId) {
      const membership = await c.env.DB.prepare(
        "SELECT household_id FROM household_members WHERE user_id = ?"
      ).bind(user.userId).first();
      
      if (!membership || !membership.household_id) {
        return c.json({ error: "User is not part of any household" }, 400);
      }
      householdId = membership.household_id as number;
    } else {
      // Verify user is member of specified household
      const membership = await c.env.DB.prepare(
        "SELECT id FROM household_members WHERE household_id = ? AND user_id = ?"
      ).bind(householdId, user.userId).first();
      
      if (!membership) {
        return c.json({ error: "Not a member of this household" }, 403);
      }
    }
    
    const suggestion = await c.env.DB.prepare(`
      INSERT INTO suggestions (item_name, category, reason, priority, user_id, household_id)
      VALUES (?, ?, ?, ?, ?, ?) RETURNING *
    `).bind(
      suggestionData.item_name,
      suggestionData.category || null,
      suggestionData.reason || null,
      suggestionData.priority || 'medium',
      user.userId,
      householdId
    ).first();
    
    return c.json(suggestion);
  } catch (error) {
    return c.json({ error: "Failed to create suggestion" }, 500);
  }
});

app.put("/api/suggestions/:id", requireAuth(), zValidator("json", UpdateSuggestionSchema), async (c) => {
  const user = getCurrentUser(c);
  const suggestionId = c.req.param("id");
  const { status } = c.req.valid("json");
  
  try {
    // Get suggestion and verify household admin permissions
    const suggestion = await c.env.DB.prepare(
      "SELECT household_id FROM suggestions WHERE id = ?"
    ).bind(suggestionId).first();
    
    if (!suggestion) {
      return c.json({ error: "Suggestion not found" }, 404);
    }
    
    // Verify user is admin of the household
    const household = await c.env.DB.prepare(
      "SELECT admin_user_id FROM households WHERE id = ?"
    ).bind(suggestion.household_id as number).first();
    
    if (!household || household.admin_user_id !== user.userId) {
      return c.json({ error: "Only household admin can approve/reject suggestions" }, 403);
    }
    
    // Update suggestion
    await c.env.DB.prepare(`
      UPDATE suggestions 
      SET status = ?, reviewed_by = ?, date_reviewed = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `).bind(status, user.userId, suggestionId).run();
    
    // If approved, optionally create household item (for now, just return success)
    const updatedSuggestion = await c.env.DB.prepare(
      "SELECT * FROM suggestions WHERE id = ?"
    ).bind(suggestionId).first();
    
    return c.json(updatedSuggestion);
  } catch (error) {
    return c.json({ error: "Failed to update suggestion" }, 500);
  }
});

// Item finishing route for AI duration tracking
app.post("/api/items/:id/mark-finished", requireAuth(), zValidator("json", MarkItemFinishedSchema), async (c) => {
  const user = getCurrentUser(c);
  const itemId = c.req.param("id");
  const { actual_duration_days, notes } = c.req.valid("json");
  
  try {
    // Verify ownership
    const item = await c.env.DB.prepare(
      "SELECT owner_id, actual_durations FROM items WHERE id = ?"
    ).bind(itemId).first();
    
    if (!item || item.owner_id !== user.userId) {
      return c.json({ error: "Item not found or not owned by user" }, 404);
    }
    
    // Update actual durations array
    let durations: number[] = [];
    if (item.actual_durations) {
      try {
        durations = JSON.parse(item.actual_durations as string);
      } catch (e) {
        durations = [];
      }
    }
    durations.push(actual_duration_days);
    
    await c.env.DB.prepare(`
      UPDATE items 
      SET actual_durations = ?, notes = COALESCE(notes || char(10) || ?, ?), updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(
      JSON.stringify(durations),
      notes || '',
      notes || '',
      itemId
    ).run();
    
    const updatedItem = await c.env.DB.prepare(
      "SELECT * FROM items WHERE id = ?"
    ).bind(itemId).first();
    
    return c.json(updatedItem);
  } catch (error) {
    return c.json({ error: "Failed to mark item as finished" }, 500);
  }
});

// Bills update route
app.put("/api/bills/:id", requireAuth(), zValidator("json", UpdateBillSchema), async (c) => {
  const user = getCurrentUser(c);
  const billId = c.req.param("id");
  const updates = c.req.valid("json");
  
  try {
    // Verify ownership or household admin permissions
    const bill = await c.env.DB.prepare(
      "SELECT user_id, household_id FROM bills WHERE id = ?"
    ).bind(billId).first();
    
    if (!bill) {
      return c.json({ error: "Bill not found" }, 404);
    }
    
    let hasPermission = bill.user_id === user.userId;
    
    // If it's a household bill, check admin permissions
    if (bill.household_id) {
      const household = await c.env.DB.prepare(
        "SELECT admin_user_id FROM households WHERE id = ?"
      ).bind(bill.household_id as number).first();
      
      if (household && household.admin_user_id === user.userId) {
        hasPermission = true;
      }
    }
    
    if (!hasPermission) {
      return c.json({ error: "Insufficient permissions" }, 403);
    }
    
    const updateFields = Object.keys(updates).filter(key => updates[key as keyof typeof updates] !== undefined);
    if (updateFields.length === 0) {
      return c.json({ error: "No fields to update" }, 400);
    }
    
    const setClause = updateFields.map(field => `${field} = ?`).join(", ");
    const values = updateFields.map(field => updates[field as keyof typeof updates]);
    
    await c.env.DB.prepare(`
      UPDATE bills SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `).bind(...values, billId).run();
    
    const updatedBill = await c.env.DB.prepare(
      "SELECT * FROM bills WHERE id = ?"
    ).bind(billId).first();
    
    return c.json(updatedBill);
  } catch (error) {
    return c.json({ error: "Failed to update bill" }, 500);
  }
});

// Bills delete route
app.delete("/api/bills/:id", requireAuth(), async (c) => {
  const user = getCurrentUser(c);
  const billId = c.req.param("id");
  
  try {
    const result = await c.env.DB.prepare(
      "DELETE FROM bills WHERE id = ? AND user_id = ?"
    ).bind(billId, user.userId).run();
    
    if (!result.success) {
      return c.json({ error: "Bill not found or not owned by user" }, 404);
    }
    
    return c.json({ message: "Bill deleted successfully" });
  } catch (error) {
    return c.json({ error: "Failed to delete bill" }, 500);
  }
});

// Reports routes (with AI integration stubs)
app.post("/api/reports/generate", requireAuth(), zValidator("json", GenerateReportSchema), async (c) => {
  const user = getCurrentUser(c);
  const { type } = c.req.valid("json");
  
  try {
    let data = {};
    
    switch (type) {
      case 'inventory':
        const items = await c.env.DB.prepare(
          "SELECT * FROM items WHERE owner_id = ?"
        ).bind(user.userId).all();
        data = { items: items.results, summary: { total: items.results.length } };
        break;
        
      case 'financial':
        const transactions = await c.env.DB.prepare(
          "SELECT * FROM transactions WHERE user_id = ?"
        ).bind(user.userId).all();
        data = { transactions: transactions.results };
        break;
        
      case 'bills':
        const bills = await c.env.DB.prepare(
          "SELECT * FROM bills WHERE user_id = ?"
        ).bind(user.userId).all();
        data = { bills: bills.results };
        break;
    }
    
    const report = {
      id: crypto.randomUUID(),
      type,
      data,
      generated_at: new Date().toISOString()
    };
    
    return c.json(report);
  } catch (error) {
    return c.json({ error: "Failed to generate report" }, 500);
  }
});

app.post("/api/reports/generate-ai", requireAuth(), zValidator("json", GenerateReportSchema), async (c) => {
  const { type } = c.req.valid("json");
  
  // Stub for AI-generated reports using self-hosted LLM
  try {
    const aiSummary = `AI-generated insights for ${type} report (placeholder - connect to self-hosted LLM endpoint at http://localhost:8000/model)`;
    
    const report = {
      id: crypto.randomUUID(),
      type: `${type}_ai`,
      data: {
        ai_summary: aiSummary,
        recommendations: [
          "Consider reviewing items nearing expiry",
          "Optimize household budget allocation",
          "Set up automated bill reminders"
        ]
      },
      generated_at: new Date().toISOString()
    };
    
    return c.json(report);
  } catch (error) {
    return c.json({ error: "Failed to generate AI report" }, 500);
  }
});

export default app;
