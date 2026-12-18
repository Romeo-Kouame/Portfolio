# Active l'envoi des e-mails du formulaire de contact sur Vercel, avec Gmail (gratuit).
#
#   npm run mail:setup
#
# Il faut un compte Gmail avec la validation en 2 étapes. Le script ouvre la page
# des mots de passe d'application, demande l'adresse et le mot de passe (tapé sans
# s'afficher), les enregistre sur Vercel pour la production, puis redéploie le site.
# Rien n'est écrit sur le disque ni dans le dépôt.

param([string]$Adresse = 'kouameromeo962@gmail.com')

$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)

Write-Host ''
Write-Host '1. Une page Google va s''ouvrir : créez un mot de passe d''application nommé « Portfolio ».' -ForegroundColor Green
Write-Host '   (Si Google dit que l''option est indisponible, activez d''abord la validation en 2 étapes.)'
Start-Process 'https://myaccount.google.com/apppasswords'

$saisie = Read-Host "2. Adresse Gmail qui enverra les e-mails [$Adresse]"
if ($saisie) { $Adresse = $saisie.Trim() }

$secret = Read-Host '3. Collez le mot de passe d''application (16 lettres)' -AsSecureString
$pointeur = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
try {
  $motDePasse = ([Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointeur)) -replace '\s', ''
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointeur)
}
if ($motDePasse.Length -ne 16) {
  Write-Warning "Le mot de passe d'application fait 16 lettres (ici $($motDePasse.Length)). Rien n'a été changé."
  exit 1
}

Write-Host '4. Enregistrement sur Vercel (production)...' -ForegroundColor Green
foreach ($variable in @(@('GMAIL_USER', $Adresse), @('GMAIL_APP_PASSWORD', $motDePasse))) {
  # Remplace l'ancienne valeur s'il y en a une.
  npx vercel env rm $variable[0] production --yes 2>$null | Out-Null
  $variable[1] | npx vercel env add $variable[0] production | Out-Null
  if ($LASTEXITCODE -ne 0) {
    Write-Warning "Vercel a refusé $($variable[0]). Vérifiez la connexion avec : npx vercel whoami"
    exit 1
  }
}
$motDePasse = $null

$push = Read-Host '5. Recevoir aussi une notification sur le téléphone à chaque message (gratuit, appli « ntfy ») ? [o/N]'
if ($push -match '^[oOyY]') {
  $octets = New-Object byte[] 9
  [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($octets)
  $sujet = 'portfolio-' + (($octets | ForEach-Object { $_.ToString('x2') }) -join '')
  npx vercel env rm NTFY_TOPIC production --yes 2>$null | Out-Null
  $sujet | npx vercel env add NTFY_TOPIC production | Out-Null
  Write-Host "   Installez l'appli « ntfy » (Android ou iPhone), touchez +, et abonnez-vous à : $sujet" -ForegroundColor Yellow
  Write-Host '   Gardez ce nom pour vous : qui le connaît reçoit aussi les notifications (elles ne disent jamais qui écrit ni quoi).'
}

Write-Host '6. Redéploiement du site pour prendre en compte les e-mails...' -ForegroundColor Green
npx vercel redeploy https://romeo-kouame.vercel.app --target production
if ($LASTEXITCODE -ne 0) {
  Write-Host 'Le redéploiement automatique a échoué : les e-mails marcheront au prochain déploiement (prochaine fusion sur main).'
}

Write-Host ''
Write-Host 'Terminé. Vérification : https://romeo-kouame.vercel.app/api/health doit afficher "mail": true,' -ForegroundColor Green
Write-Host 'puis envoyez-vous un message depuis la page Contact.'
