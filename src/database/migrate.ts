import { PoolClient } from 'pg';
import { runMigrations } from './migrations';

const migrate = async (): Promise<void> => {
  console.log('Running migrations...');
  await runMigrations();
  console.log('Migrations completed successfully');
};

if (require.main === module) {
  migrate()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

export default migrate;
