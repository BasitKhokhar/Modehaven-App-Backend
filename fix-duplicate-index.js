const mysql = require('mysql2/promise');

async function fixIndexes() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: '',
    database: 'basitsanitaryappdb',
  });

  const indexesToDrop = [
    { tableName: 'bookings', indexName: 'bookings_loginuserid_idx', columnName: 'loginuserid' },
    { tableName: 'bookings', indexName: 'bookings_technician_id_idx', columnName: 'technician_id' },
    { tableName: 'onsaleproducts', indexName: 'onsaleproducts_product_id_idx', columnName: 'product_id' },
    { tableName: 'trendingproducts', indexName: 'trendingproducts_product_id_idx', columnName: 'product_id' },
    { tableName: 'products', indexName: 'products_subcategory_id_idx', columnName: 'subcategory_id' },
    { tableName: 'notifications', indexName: 'notifications_userId_idx', columnName: 'userId' },
    { tableName: 'notifications', indexName: 'notifications_isRead_idx', columnName: 'isRead' },
    { tableName: 'userimages', indexName: 'userimages_user_id_idx', columnName: 'user_id' },
    { tableName: 'userimages', indexName: 'userimages_user_id_key', columnName: 'user_id' },
    { tableName: 'users', indexName: 'users_email_key', columnName: 'email' },
    { tableName: 'users', indexName: 'users_googleId_key', columnName: 'googleId' },
    { tableName: 'admins', indexName: 'admins_email_key', columnName: 'email' },
  ];

  try {
    console.log('Connected to database.');

    for (const { tableName, indexName, columnName } of indexesToDrop) {
      console.log(`\n--- Checking ${indexName} on ${tableName} ---`);
      
      const [fkRows] = await connection.execute(`
        SELECT CONSTRAINT_NAME
        FROM information_schema.KEY_COLUMN_USAGE
        WHERE TABLE_SCHEMA = 'basitsanitaryappdb'
          AND TABLE_NAME = ?
          AND REFERENCED_TABLE_NAME IS NOT NULL
          AND COLUMN_NAME = ?
      `, [tableName, columnName]);

      for (const fk of fkRows) {
        console.log(`Dropping foreign key: ${fk.CONSTRAINT_NAME}`);
        await connection.execute(`ALTER TABLE ${tableName} DROP FOREIGN KEY \`${fk.CONSTRAINT_NAME}\``);
        console.log(`✅ Dropped FK: ${fk.CONSTRAINT_NAME}`);
      }

      const [idxRows] = await connection.execute(
        `SHOW INDEX FROM ${tableName} WHERE Key_name = ?`, [indexName]
      );

      if (idxRows.length > 0) {
        console.log(`Dropping duplicate index ${indexName}...`);
        await connection.execute(`DROP INDEX ${indexName} ON ${tableName}`);
        console.log('✅ Index dropped successfully.');
      } else {
        console.log(`ℹ️  Index ${indexName} not found — nothing to drop.`);
      }
    }
    console.log('\n✅ Done. Now run: npx prisma db push');

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await connection.end();
  }
}

fixIndexes();
