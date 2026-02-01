import { sql, executeQuery } from './neon';
import { withCache, invalidateClientsList, invalidateDashboard, invalidateKeywords } from './cache';

// Clients
export async function getClients(userId: string) {
  return withCache(
    `clients:${userId}`,
    async () => {
      return executeQuery(async () => {
        const clients = await sql`
          SELECT * FROM clients 
          WHERE user_id = ${userId} 
          AND status = 'active'
          ORDER BY created_at DESC
        `;
        return clients;
      });
    },
    300 // 5 minutes cache
  );
}

export async function getClientById(clientId: string, userId: string) {
  return withCache(
    `client:${clientId}:${userId}`,
    async () => {
      const result = await sql`
        SELECT * FROM clients 
        WHERE id = ${clientId} 
        AND user_id = ${userId}
      `;
      return result[0] || null;
    },
    300
  );
}

export async function createClient(data: any) {
  const result = await executeQuery(async () => {
    const result = await sql`
      INSERT INTO clients (user_id, gstin, legal_name, financial_year, status, created_at, updated_at)
      VALUES (${data.user_id}, ${data.gstin}, ${data.legal_name}, ${data.financial_year}, ${data.status}, NOW(), NOW())
      RETURNING *
    `;
    return result[0];
  });
  
  // Selective invalidation - only clients list
  invalidateClientsList(data.user_id);
  
  return result;
}

export async function updateClient(clientId: string, userId: string, data: any) {
  const result = await sql`
    UPDATE clients 
    SET legal_name = ${data.legal_name},
        gstin = ${data.gstin},
        financial_year = ${data.financial_year},
        status = ${data.status},
        updated_at = NOW()
    WHERE id = ${clientId} 
    AND user_id = ${userId}
    RETURNING *
  `;
  return result[0];
}

export async function deleteClient(clientId: string, userId: string) {
  // SOFT DELETE - just mark as inactive, don't actually delete
  // This is instant and doesn't lose data
  const result = await sql`
    UPDATE clients 
    SET status = 'inactive',
        updated_at = NOW()
    WHERE id = ${clientId} 
    AND user_id = ${userId}
    RETURNING *
  `;
  console.log('✅ Client marked as inactive (soft delete)');
  return result[0];
}

// Period Data
export async function getPeriodData(clientId: string, period: string) {
  const result = await sql`
    SELECT * FROM period_data 
    WHERE client_id = ${clientId} 
    AND period = ${period}
  `;
  return result[0] || null;
}

export async function getAllPeriodData(clientIds: string[]) {
  if (!clientIds || clientIds.length === 0) {
    return [];
  }

  const cacheKey = `period_data:${clientIds.sort().join(',')}`;
  
  return withCache(
    cacheKey,
    async () => {
      return executeQuery(async () => {
        const periodData = await sql`
          SELECT 
            id,
            client_id,
            period,
            created_at,
            updated_at,
            results_url,
            reconciliation_summary
          FROM period_data 
          WHERE client_id = ANY(${clientIds})
          ORDER BY period DESC
          LIMIT 50
        `;
        return periodData;
      });
    },
    180 // 3 minutes cache (shorter for dashboard)
  );
}

export async function upsertPeriodData(data: any) {
  const result = await sql`
    INSERT INTO period_data (
      client_id, period, tally_data, govt_data_2b, 
      reconciliation_results, reconciliation_summary, 
      created_at, updated_at
    )
    VALUES (
      ${data.client_id}, ${data.period}, ${JSON.stringify(data.tally_data)}, 
      ${JSON.stringify(data.govt_data_2b)}, ${JSON.stringify(data.reconciliation_results || null)}, 
      ${JSON.stringify(data.reconciliation_summary || null)}, NOW(), NOW()
    )
    ON CONFLICT (client_id, period) 
    DO UPDATE SET
      tally_data = ${JSON.stringify(data.tally_data)},
      govt_data_2b = ${JSON.stringify(data.govt_data_2b)},
      reconciliation_results = ${JSON.stringify(data.reconciliation_results || null)},
      reconciliation_summary = ${JSON.stringify(data.reconciliation_summary || null)},
      updated_at = NOW()
    RETURNING *
  `;
  
  // Selective invalidation - only dashboard (not clients list)
  invalidateDashboard();
  
  return result[0];
}

// Custom Keywords
export async function getCustomKeywords(userId: string) {
  return withCache(
    `keywords:${userId}`,
    async () => {
      const result = await sql`
        SELECT * FROM custom_keywords 
        WHERE user_id = ${userId}
        ORDER BY created_at DESC
      `;
      return result;
    },
    600 // 10 minutes (keywords don't change often)
  );
}

export async function createCustomKeyword(userId: string, keyword: string, mappedTo: string) {
  const result = await sql`
    INSERT INTO custom_keywords (user_id, keyword, mapped_to, created_at)
    VALUES (${userId}, ${keyword}, ${mappedTo}, NOW())
    RETURNING *
  `;
  
  // Selective invalidation - only keywords
  invalidateKeywords(userId);
  
  return result[0];
}

export async function deleteCustomKeyword(id: string, userId: string) {
  await sql`
    DELETE FROM custom_keywords 
    WHERE id = ${id} 
    AND user_id = ${userId}
  `;
}

export async function getSavedMapping(clientId: string, fileType: string) {
  const result = await sql`
    SELECT * FROM saved_mappings 
    WHERE client_id = ${clientId} 
    AND file_type = ${fileType}
  `;
  return result[0] || null;
}

export async function upsertSavedMapping(data: any) {
  const result = await sql`
    INSERT INTO saved_mappings (
      user_id, client_id, file_type, mapping_json, created_at, updated_at
    )
    VALUES (
      ${data.user_id}, ${data.client_id}, ${data.file_type}, 
      ${JSON.stringify(data.mapping)}, NOW(), NOW()
    )
    ON CONFLICT (client_id, file_type) 
    DO UPDATE SET
      mapping_json = ${JSON.stringify(data.mapping)},
      updated_at = NOW()
    RETURNING *
  `;
  return result[0];
}

// Reconciliation Settings
export async function getReconciliationSettings(clientId: string) {
  const result = await sql`
    SELECT * FROM reconciliation_settings 
    WHERE client_id = ${clientId}
  `;
  return result[0] || null;
}

export async function upsertReconciliationSettings(data: any) {
  const result = await sql`
    INSERT INTO reconciliation_settings (
      client_id, amount_tolerance_type, amount_tolerance_value,
      date_tolerance_days, gstin_strict, ignore_below_amount,
      match_tax_components, created_at, updated_at
    )
    VALUES (
      ${data.client_id}, ${data.amount_tolerance_type}, ${data.amount_tolerance_value},
      ${data.date_tolerance_days}, ${data.gstin_strict}, ${data.ignore_below_amount},
      ${data.match_tax_components}, NOW(), NOW()
    )
    ON CONFLICT (client_id) 
    DO UPDATE SET
      amount_tolerance_type = ${data.amount_tolerance_type},
      amount_tolerance_value = ${data.amount_tolerance_value},
      date_tolerance_days = ${data.date_tolerance_days},
      gstin_strict = ${data.gstin_strict},
      ignore_below_amount = ${data.ignore_below_amount},
      match_tax_components = ${data.match_tax_components},
      updated_at = NOW()
    RETURNING *
  `;
  return result[0];
}

// Users
export async function getOrCreateUser(userId: string, email: string) {
  return executeQuery(async () => {
    try {
      // Check if user exists
      const existing = await sql`
        SELECT * FROM users WHERE id = ${userId}
      `;
      
      if (existing.length > 0) {
        return existing[0];
      }
      
      // Create new user
      const result = await sql`
        INSERT INTO users (id, email, created_at)
        VALUES (${userId}, ${email}, NOW())
        RETURNING *
      `;
      return result[0];
    } catch (error: any) {
      console.error('Error in getOrCreateUser:', error);
      // If it's a connection timeout, return a mock user to prevent blocking
      if (error.code === 'UND_ERR_CONNECT_TIMEOUT' || error.message?.includes('timeout')) {
        console.warn('Database timeout, returning mock user');
        return { id: userId, email, created_at: new Date().toISOString() };
      }
      throw error;
    }
  });
}
