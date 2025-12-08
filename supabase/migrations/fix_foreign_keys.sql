-- Fix Foreign Key Constraints to Enable CASCADE Delete
-- This migration adds CASCADE delete behavior to prevent foreign key constraint errors

-- Drop and recreate sale_items foreign key with CASCADE
ALTER TABLE sale_items 
DROP CONSTRAINT IF EXISTS sale_items_sale_id_fkey;

ALTER TABLE sale_items 
ADD CONSTRAINT sale_items_sale_id_fkey 
FOREIGN KEY (sale_id) 
REFERENCES sales(id) 
ON DELETE CASCADE;

-- Drop and recreate payments foreign key with CASCADE  
ALTER TABLE payments 
DROP CONSTRAINT IF EXISTS payments_sale_id_fkey;

ALTER TABLE payments 
ADD CONSTRAINT payments_sale_id_fkey 
FOREIGN KEY (sale_id) 
REFERENCES sales(id) 
ON DELETE CASCADE;

-- Optional: Add policies for delete operations
CREATE POLICY "Users can delete sale items for their sales"
  ON sale_items FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM sales
    WHERE sales.id = sale_items.sale_id
    AND sales.created_by = auth.uid()
  ));

CREATE POLICY "Users can delete sales they created"
  ON sales FOR DELETE
  USING (auth.uid() = created_by);

CREATE POLICY "Users can delete payments they created"
  ON payments FOR DELETE
  USING (auth.uid() = created_by); 