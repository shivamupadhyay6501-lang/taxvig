/**
 * Migration helper to add results_url column
 * Run this once: node -e "require('./lib/migrate-results-url.ts').addResultsUrlColumn()"
 */

import { sql } from './neon';

export async function addResultsUrlColumn() {
  try {
    console.log('Adding results_url column to period_data...');
    
    await sql`
      ALTER TABLE period_data 
      ADD COLUMN IF NOT EXISTS results_url TEXT
    `;
    
    console.log('✅ Column added successfully!');
    return true;
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    return false;
  }
}

// Auto-run if executed directly
if (require.main === module) {
  addResultsUrlColumn().then(() => process.exit(0));
}
