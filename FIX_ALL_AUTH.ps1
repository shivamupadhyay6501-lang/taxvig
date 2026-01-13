# PowerShell script to fix all auth imports

$files = @(
    "app/api/clients/route.ts",
    "app/api/clients/[id]/route.ts",
    "app/api/clients/[id]/details/route.ts",
    "app/api/clients/[id]/history/route.ts",
    "app/api/custom-keywords/route.ts",
    "app/api/custom-keywords/[id]/route.ts",
    "app/api/saved-mappings/route.ts",
    "app/api/reconciliation-settings/route.ts",
    "app/api/r2-presigned-url/route.ts",
    "app/api/clients/find-by-gstin/route.ts",
    "app/api/migrate-results-url/route.ts",
    "app/api/period-data/[clientId]/[period]/route.ts",
    "app/api/period-data/[clientId]/[period]/results/route.ts",
    "app/api/period-data/[clientId]/[period]/clear-raw/route.ts"
)

foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "Fixing $file..."
        
        # Read content
        $content = Get-Content $file -Raw
        
        # Replace { userId } = await auth() with session
        $content = $content -replace 'const \{ userId \} = await auth\(\);', 'const session = await auth();'
        
        # Replace if (!userId) with if (!session?.user?.id)
        $content = $content -replace 'if \(!userId\)', 'if (!session?.user?.id)'
        
        # Add userId = session.user.id after the check
        $content = $content -replace '(if \(!session\?\.user\?\.id\) \{[^}]+\})', "`$1`n`n    const userId = session.user.id;"
        
        # Write back
        Set-Content $file $content -NoNewline
        
        Write-Host "✓ Fixed $file"
    }
}

Write-Host "`n✅ All files fixed!"
