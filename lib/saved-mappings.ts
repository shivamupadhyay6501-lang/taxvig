export interface SavedMapping {
  id?: string;
  user_id: string;
  client_id: string;
  file_type: 'tally' | 'gstr2b';
  mapping: Record<string, string>;
  created_at?: string;
  updated_at?: string;
}

/**
 * Load saved mapping for a client and file type
 */
export async function loadSavedMapping(
  clientId: string,
  fileType: 'tally' | 'gstr2b'
): Promise<Record<string, string> | null> {
  try {
    const response = await fetch(`/api/saved-mappings?client_id=${clientId}&file_type=${fileType}`);
    
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error('Failed to load saved mapping');
    }

    const data = await response.json();
    return data.mapping || null;
  } catch (error) {
    console.error('Error loading saved mapping:', error);
    return null;
  }
}

/**
 * Save or update mapping for a client and file type
 */
export async function saveMappingToDatabase(
  userId: string,
  clientId: string,
  fileType: 'tally' | 'gstr2b',
  mapping: Record<string, string>
): Promise<boolean> {
  try {
    const response = await fetch('/api/saved-mappings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: clientId,
        file_type: fileType,
        mapping,
      }),
    });

    if (!response.ok) {
      console.warn('Failed to save mapping, continuing without saving');
      return false;
    }
    return true;
  } catch (error) {
    console.error('Error saving mapping:', error);
    return false;
  }
}

/**
 * Delete saved mapping
 */
export async function deleteSavedMapping(
  clientId: string,
  fileType: 'tally' | 'gstr2b'
): Promise<boolean> {
  try {
    const response = await fetch(`/api/saved-mappings?client_id=${clientId}&file_type=${fileType}`, {
      method: 'DELETE',
    });

    if (!response.ok) throw new Error('Failed to delete mapping');
    return true;
  } catch (error) {
    console.error('Error deleting mapping:', error);
    return false;
  }
}
