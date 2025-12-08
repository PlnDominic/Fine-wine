# Supabase Foreign Key Constraint Fix

## Problem
The error "Unable to delete rows as one of them is currently referenced by a foreign key constraint from the table `sale_items`" occurs because the foreign key constraint doesn't have CASCADE delete behavior.

## Solution Options

### Option 1: Fix in Supabase Dashboard (Recommended)

1. **Go to your Supabase Dashboard**
2. **Navigate to Database > Schema > Tables**
3. **Find the `sale_items` table**
4. **Click on the table to view its structure**
5. **Go to the "Foreign Keys" tab**
6. **Find the foreign key `sale_items_sale_id_fkey`**
7. **Edit the foreign key constraint**
8. **Set "On Delete" behavior to `CASCADE`**
9. **Save the changes**

### Option 2: SQL Command (Alternative)

Run this SQL command in your Supabase SQL Editor:

```sql
-- Drop the existing foreign key constraint
ALTER TABLE sale_items 
DROP CONSTRAINT sale_items_sale_id_fkey;

-- Recreate it with CASCADE delete
ALTER TABLE sale_items 
ADD CONSTRAINT sale_items_sale_id_fkey 
FOREIGN KEY (sale_id) 
REFERENCES sales(id) 
ON DELETE CASCADE;
```

### Option 3: Check and Fix All Foreign Keys

Run this query to check all foreign key constraints:

```sql
SELECT 
    tc.table_name,
    tc.constraint_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    rc.delete_rule
FROM 
    information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
    JOIN information_schema.referential_constraints AS rc
      ON rc.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' 
AND tc.table_name IN ('sale_items', 'payments');
```

## What CASCADE Delete Does

When you set `ON DELETE CASCADE`:
- Deleting a sale will automatically delete all its related sale_items
- Deleting a sale will set the sale_id to NULL in related payments (if set to SET NULL)
- No more foreign key constraint errors

## Current Application Fix

The application now handles this issue by:

1. **Step 1**: Check for associated payments and handle them
2. **Step 2**: Explicitly delete sale_items first
3. **Step 3**: Delete the sale record
4. **Step 4**: Refresh the data

This works around the database constraint issue until you can fix it in Supabase.

## Recommended Actions

1. **Immediate**: Use the application's delete functionality at `/sales` page (not Supabase dashboard)
2. **Long-term**: Run the migration in `supabase/migrations/fix_foreign_keys.sql` to fix the database schema
3. **Testing**: Test deletion from both the application and Supabase dashboard after applying the database fix

## How to Apply the Database Fix

### Option 1: Run the Migration File
```bash
# If using Supabase CLI
supabase db push

# Or apply the migration manually in Supabase SQL Editor
# Copy and paste the contents of supabase/migrations/fix_foreign_keys.sql
```

### Option 2: Manual SQL Commands
Copy and run this in your Supabase SQL Editor:
```sql
-- Fix sale_items foreign key
ALTER TABLE sale_items DROP CONSTRAINT IF EXISTS sale_items_sale_id_fkey;
ALTER TABLE sale_items ADD CONSTRAINT sale_items_sale_id_fkey 
FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE;

-- Fix payments foreign key  
ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_sale_id_fkey;
ALTER TABLE payments ADD CONSTRAINT payments_sale_id_fkey 
FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE;
```

## Benefits of Database-Level Fix

- Cleaner code (no need for manual cascade deletes)
- Better performance (database handles cascading)
- Guaranteed data consistency
- Simpler application logic 