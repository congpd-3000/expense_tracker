import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTables1735915200000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create transaction type enum
    await queryRunner.query(`
      CREATE TYPE transaction_type AS ENUM ('income', 'expense');
    `);

    // Create categories table
    await queryRunner.query(`
      CREATE TABLE categories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL UNIQUE,
        is_predefined BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create transactions table
    await queryRunner.query(`
      CREATE TABLE transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        amount DECIMAL(12,2) NOT NULL CHECK (amount > 0),
        description TEXT NOT NULL,
        date DATE NOT NULL,
        type transaction_type NOT NULL,
        category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create indexes for performance
    await queryRunner.query(`
      CREATE INDEX idx_transactions_date ON transactions(date);
    `);
    await queryRunner.query(`
      CREATE INDEX idx_transactions_type ON transactions(type);
    `);
    await queryRunner.query(`
      CREATE INDEX idx_transactions_category_id ON transactions(category_id);
    `);
    await queryRunner.query(`
      CREATE INDEX idx_transactions_date_type ON transactions(date, type);
    `);

    // Create updated_at trigger
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    await queryRunner.query(`
      CREATE TRIGGER set_updated_at
      BEFORE UPDATE ON transactions
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
    `);

    // Insert predefined categories (T013)
    await queryRunner.query(`
      INSERT INTO categories (id, name, is_predefined) VALUES
        ('11111111-1111-1111-1111-111111111111', 'Food', TRUE),
        ('22222222-2222-2222-2222-222222222222', 'Transport', TRUE),
        ('33333333-3333-3333-3333-333333333333', 'Salary', TRUE),
        ('44444444-4444-4444-4444-444444444444', 'Entertainment', TRUE),
        ('55555555-5555-5555-5555-555555555555', 'Healthcare', TRUE),
        ('66666666-6666-6666-6666-666666666666', 'Shopping', TRUE),
        ('77777777-7777-7777-7777-777777777777', 'Bills', TRUE),
        ('88888888-8888-8888-8888-888888888888', 'Other', TRUE);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TRIGGER IF EXISTS set_updated_at ON transactions;`);
    await queryRunner.query(`DROP FUNCTION IF EXISTS update_updated_at_column();`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_transactions_date_type;`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_transactions_category_id;`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_transactions_type;`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_transactions_date;`);
    await queryRunner.query(`DROP TABLE IF EXISTS transactions;`);
    await queryRunner.query(`DROP TABLE IF EXISTS categories;`);
    await queryRunner.query(`DROP TYPE IF EXISTS transaction_type;`);
  }
}
