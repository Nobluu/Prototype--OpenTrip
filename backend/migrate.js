/**
 * Migration Script - Add Approval Fields to Trips
 */
const { sequelize } = require('./_lib/database');

const migrate = async () => {
    try {
        console.log('🔄 Running migration...\n');

        // Add approval_status column
        await sequelize.query(`
            ALTER TABLE trips
            ADD COLUMN approval_status ENUM('pending', 'approved', 'rejected') DEFAULT 'approved'
        `);
        console.log('✅ Added approval_status column');

        // Add submitted_by column
        await sequelize.query(`
            ALTER TABLE trips
            ADD COLUMN submitted_by INT
        `);
        console.log('✅ Added submitted_by column');

        // Add approved_by column
        await sequelize.query(`
            ALTER TABLE trips
            ADD COLUMN approved_by INT
        `);
        console.log('✅ Added approved_by column');

        // Add approved_at column
        await sequelize.query(`
            ALTER TABLE trips
            ADD COLUMN approved_at DATETIME
        `);
        console.log('✅ Added approved_at column');

        // Add submitted_at column
        await sequelize.query(`
            ALTER TABLE trips
            ADD COLUMN submitted_at DATETIME
        `);
        console.log('✅ Added submitted_at column');

        // Add rejection_reason column
        await sequelize.query(`
            ALTER TABLE trips
            ADD COLUMN rejection_reason VARCHAR(500)
        `);
        console.log('✅ Added rejection_reason column');

        console.log('\n✅ Migration completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration error:', error.message);
        process.exit(1);
    }
};

migrate();
