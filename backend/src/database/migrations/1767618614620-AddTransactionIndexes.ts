import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTransactionIndexes1767618614620 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // T140: Add indexes for performance optimization
        // Index on date for filtering and sorting by date
        await queryRunner.query(`
            CREATE INDEX "IDX_transactions_date" ON "transactions" ("date")
        `);

        // Index on type for filtering by income/expense
        await queryRunner.query(`
            CREATE INDEX "IDX_transactions_type" ON "transactions" ("type")
        `);

        // Index on category_id for filtering by category (already has FK, but explicit index helps)
        await queryRunner.query(`
            CREATE INDEX "IDX_transactions_category_id" ON "transactions" ("category_id")
        `);

        // Composite index for common query patterns (type + date)
        await queryRunner.query(`
            CREATE INDEX "IDX_transactions_type_date" ON "transactions" ("type", "date")
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_transactions_type_date"`);
        await queryRunner.query(`DROP INDEX "IDX_transactions_category_id"`);
        await queryRunner.query(`DROP INDEX "IDX_transactions_type"`);
        await queryRunner.query(`DROP INDEX "IDX_transactions_date"`);
    }

}
