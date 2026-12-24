#!/usr/bin/env bash
# deploy.sh — publica a pasta site/ no GitHub Pages (repo público, branch main)
# uso: bash deploy.sh [nome-do-repo]     padrão: studio-consultorio-site
# Pré-requisito: gh auth login (2FA do GitHub) — uma vez.
set -euo pipefail
cd "$(dirname "$0")"
REPO="${1:-studio-consultorio-site}"

if ! gh auth status >/dev/null 2>&1; then
  echo "✖ Sem autenticação do GitHub. Rode uma vez: gh auth login --web"
  echo "  (abra o link que o gh imprime e digite o código; 2FA é no seu celular)"
  exit 1
fi

if ! git rev-parse --git-dir >/dev/null 2>&1; then
  git init -b main
  git config user.name "Studio Consultório"
  git config user.email "studio@bancada.local"
fi

git add -A
git commit -q -m "site: publicação" || echo "(sem commits novos)"

if gh repo view "$REPO" >/dev/null 2>&1; then
  echo "→ repo existente: $REPO"
else
  echo "→ criando repo público: $REPO"
  gh repo create "$REPO" --public --source=. --remote=origin
fi

git push -u origin main

# GitHub Pages a partir da branch main / raiz
gh api "repos/$(gh repo view --json nameWithOwner -q .nameWithOwner)/pages" -X PUT \
  -f "source[branch]=main" -f "source[path]=/" >/dev/null 2>&1 || true

URL="https://$(gh repo view --json owner -q .owner.login).github.io/$REPO/"
echo "✔ publicado: $URL"