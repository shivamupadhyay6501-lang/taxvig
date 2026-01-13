"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Save } from "lucide-react";
import {
  loadCustomKeywords,
  addCustomKeyword,
  deleteCustomKeyword,
  getAvailableFields,
  CustomKeyword,
} from "@/lib/custom-keywords";

interface CustomKeywordManagerProps {
  userId: string;
  onKeywordsUpdated?: () => void;
}

export function CustomKeywordManager({ userId, onKeywordsUpdated }: CustomKeywordManagerProps) {
  const [keywords, setKeywords] = useState<CustomKeyword[]>([]);
  const [newField, setNewField] = useState('');
  const [newKeyword, setNewKeyword] = useState('');
  const [loading, setLoading] = useState(false);

  const availableFields = getAvailableFields();

  useEffect(() => {
    loadKeywords();
  }, [userId]);

  const loadKeywords = async () => {
    const data = await loadCustomKeywords(userId);
    setKeywords(data);
  };

  const handleAdd = async () => {
    if (!newField || !newKeyword.trim()) return;
    
    setLoading(true);
    const success = await addCustomKeyword(userId, newField, newKeyword);
    
    if (success) {
      await loadKeywords();
      setNewField('');
      setNewKeyword('');
      if (onKeywordsUpdated) onKeywordsUpdated();
    }
    setLoading(false);
  };

  const handleDelete = async (keywordId: string) => {
    setLoading(true);
    const success = await deleteCustomKeyword(keywordId);
    
    if (success) {
      await loadKeywords();
      if (onKeywordsUpdated) onKeywordsUpdated();
    }
    setLoading(false);
  };

  const getFieldLabel = (fieldValue: string) => {
    return availableFields.find(f => f.value === fieldValue)?.label || fieldValue;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Custom Column Names</CardTitle>
        <CardDescription>
          Add your own column names that TaxVig should recognize. These will work across all your clients.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add New Keyword */}
        <div className="flex gap-2">
          <select
            className="flex-1 p-2 rounded-md border bg-background text-sm"
            value={newField}
            onChange={(e) => setNewField(e.target.value)}
          >
            <option value="">Select field...</option>
            {availableFields.map(field => (
              <option key={field.value} value={field.value}>
                {field.label}
              </option>
            ))}
          </select>
          
          <Input
            placeholder="Your column name (e.g., Ref No)"
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            className="flex-1"
          />
          
          <Button
            onClick={handleAdd}
            disabled={!newField || !newKeyword.trim() || loading}
            size="sm"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add
          </Button>
        </div>

        {/* Existing Keywords */}
        {keywords.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-medium">Your Custom Mappings:</p>
            <div className="space-y-2">
              {keywords.map(keyword => (
                <div
                  key={keyword.id}
                  className="flex items-center justify-between p-3 border rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">{getFieldLabel(keyword.mapped_to)}</Badge>
                    <span className="text-sm">→</span>
                    <span className="text-sm font-medium">{keyword.keyword}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => keyword.id && handleDelete(keyword.id)}
                    disabled={loading}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-6 text-muted-foreground text-sm">
            No custom keywords yet. Add one above to get started.
          </div>
        )}

        <div className="text-xs text-muted-foreground bg-blue-50 p-3 rounded-lg border border-blue-200">
          <strong>Example:</strong> If your Tally uses "Ref No" for Invoice Number, add it here. 
          TaxVig will automatically recognize "Ref No" in all future uploads.
        </div>
      </CardContent>
    </Card>
  );
}
