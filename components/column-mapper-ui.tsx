"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import {
  autoMapColumns,
  getSampleData,
  validateMapping,
  getFieldDisplayName,
  getRequiredFields,
  FieldMapping,
  MappingDictionary,
} from "@/lib/column-mapper";

interface ColumnMapperUIProps {
  fileType: 'tally' | 'gstr2b';
  excelHeaders: string[];
  rawData: any[];
  savedMapping?: Record<string, string>;
  customDictionary?: MappingDictionary;
  onMappingConfirmed: (mapping: Record<string, string>) => void;
  onSaveMapping?: (mapping: Record<string, string>) => void;
}

export function ColumnMapperUI({
  fileType,
  excelHeaders,
  rawData,
  savedMapping,
  customDictionary,
  onMappingConfirmed,
  onSaveMapping,
}: ColumnMapperUIProps) {
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [autoMapped, setAutoMapped] = useState(false);
  const [validation, setValidation] = useState({ valid: false, missing: [] as string[] });
  const [isConfirmed, setIsConfirmed] = useState(false);

  const requiredFields = useMemo(() => getRequiredFields(fileType), [fileType]);
  const allFields = useMemo(() => 
    fileType === 'tally' 
      ? ['invoice_no', 'invoice_date', 'vendor_gstin', 'vendor_name', 'taxable_value', 'cgst', 'sgst', 'igst']
      : ['invoice_no', 'invoice_date', 'vendor_gstin', 'vendor_name', 'taxable_value', 'cgst', 'sgst', 'igst', 'pos'],
    [fileType]
  );

  useEffect(() => {
    // Check if we have a saved mapping
    if (savedMapping && Object.keys(savedMapping).length > 0) {
      setMapping(savedMapping);
      setAutoMapped(true);
    } else {
      // Auto-map using fuzzy logic with custom dictionary
      const autoMappings = autoMapColumns(excelHeaders, customDictionary);
      const initialMapping: Record<string, string> = {};
      
      Object.entries(autoMappings).forEach(([field, fieldMapping]) => {
        // Only auto-select if confidence is high enough
        if (fieldMapping.confidence >= 60) {
          initialMapping[field] = fieldMapping.excelColumn;
        }
      });
      
      setMapping(initialMapping);
    }
  }, [excelHeaders, savedMapping, customDictionary]);

  useEffect(() => {
    const result = validateMapping(mapping, requiredFields);
    setValidation(result);
  }, [mapping, requiredFields]);

  const handleMappingChange = (taxvigField: string, excelColumn: string) => {
    setMapping(prev => ({ ...prev, [taxvigField]: excelColumn }));
    setIsConfirmed(false); // Reset confirmation when mapping changes
  };

  const handleConfirm = () => {
    if (validation.valid && !isConfirmed) {
      setIsConfirmed(true);
      onMappingConfirmed(mapping);
      if (onSaveMapping) {
        onSaveMapping(mapping);
      }
    }
  };

  const getConfidenceBadge = (field: string) => {
    if (!mapping[field]) return null;
    
    const autoMappings = autoMapColumns(excelHeaders, customDictionary);
    const fieldMapping = autoMappings[field];
    
    if (fieldMapping.excelColumn === mapping[field]) {
      if (fieldMapping.confidence >= 80) {
        return <Badge variant="default" className="ml-2">High Confidence</Badge>;
      } else if (fieldMapping.confidence >= 60) {
        return <Badge variant="secondary" className="ml-2">Medium</Badge>;
      }
    }
    return null;
  };

  return (
    <Card className={isConfirmed ? 'border-green-500 border-2' : ''}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {isConfirmed ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  <span className="text-green-600">Mapping Confirmed ✓</span>
                </>
              ) : savedMapping ? (
                <>
                  <Sparkles className="h-5 w-5 text-green-500" />
                  Mappings Applied Automatically
                </>
              ) : (
                <>Map {fileType === 'tally' ? 'Purchase Register' : 'GSTR-2B'} Columns</>
              )}
            </CardTitle>
            <CardDescription>
              {isConfirmed
                ? 'Ready to proceed! You can modify mappings if needed.'
                : savedMapping 
                  ? 'We remembered your column preferences from last time'
                  : 'Match your Excel columns to TaxVig fields. We\'ve made smart guesses for you.'
              }
            </CardDescription>
          </div>
          {(savedMapping || isConfirmed) && (
            <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">
              {isConfirmed ? 'Confirmed' : 'Saved Mapping'}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {allFields.map(field => {
            const isRequired = requiredFields.includes(field);
            const isMapped = mapping[field] && mapping[field] !== '';
            const sampleValue = mapping[field] ? getSampleData(rawData, mapping[field]) : '';
            
            return (
              <div key={field} className="border rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium">
                      {getFieldDisplayName(field)}
                      {isRequired && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    {isMapped && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                    {getConfidenceBadge(field)}
                  </div>
                </div>
                
                <select
                  className="w-full p-2 rounded-md border bg-card text-foreground text-sm"
                  value={mapping[field] || ''}
                  onChange={(e) => handleMappingChange(field, e.target.value)}
                >
                  <option value="">Select column...</option>
                  {excelHeaders.map(header => (
                    <option key={header} value={header}>{header}</option>
                  ))}
                </select>
                
                {sampleValue && (
                  <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
                    <span className="font-medium">Example: </span>
                    {sampleValue}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!validation.valid && validation.missing.length > 0 && (
          <div className="flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium">Required fields missing:</p>
              <p className="text-muted-foreground">
                {validation.missing.map(f => getFieldDisplayName(f)).join(', ')}
              </p>
            </div>
          </div>
        )}

        <Button 
          onClick={handleConfirm} 
          disabled={!validation.valid || isConfirmed}
          className={`w-full transition-all duration-300 ${
            isConfirmed
              ? 'bg-green-600 hover:bg-green-600 cursor-default'
              : validation.valid 
                ? 'bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl scale-100 hover:scale-[1.02]' 
                : 'opacity-50 cursor-not-allowed'
          }`}
          size="lg"
        >
          {isConfirmed ? (
            <span className="flex items-center gap-2 text-lg font-semibold">
              <CheckCircle2 className="h-5 w-5" />
              Mapping Confirmed ✓
            </span>
          ) : validation.valid ? (
            <span className="flex items-center gap-2 text-lg font-semibold">
              <CheckCircle2 className="h-5 w-5" />
              Confirm Mapping & Continue
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Please map all required fields first
            </span>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
