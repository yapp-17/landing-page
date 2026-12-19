Set-Location 'C:\landing-page-deploy'
git config user.email "agogdim99@gmail.com"
git config user.name "juyeon"
git add public/assets/characters.webp
git add components/village/PixelArt.tsx
git commit -m "feat: replace pixel art avatars with character sprites"
git push origin main
Write-Host "Push complete!"
