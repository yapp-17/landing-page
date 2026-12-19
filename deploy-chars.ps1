$ErrorActionPreference = 'Stop'

# Find the characters.webp source
$scratches = Get-ChildItem 'C:\Users' -Directory | Where-Object { Test-Path "$($_.FullName)\AppData\Local\Claude-Data" }
foreach ($u in $scratches) {
    $search = Get-ChildItem "$($u.FullName)\AppData\Local\Claude-Data" -Recurse -Filter 'characters.webp' -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($search) { $src = $search.FullName; break }
}

if (-not $src) {
    Write-Host "ERROR: characters.webp not found"
    exit 1
}

Write-Host "1. Copying $src ..."
Copy-Item $src 'C:\landing-page-deploy\public\assets\characters.webp' -Force
Write-Host "   Done."

Set-Location 'C:\landing-page-deploy'

Write-Host "2. Git add and commit..."
git add public/assets/characters.webp
git add components/village/PixelArt.tsx
git status
git commit -m "feat: replace pixel art avatars with character sprites"

Write-Host "3. Pushing..."
git push origin main

Write-Host "All done!"
