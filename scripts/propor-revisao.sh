#!/usr/bin/env bash
set -euo pipefail
file=docs/propostas/codigos.json
branch=automacao/revisao-codigos
generated="$RUNNER_TEMP/codigos.json"
[[ -s "$generated" ]] || { echo 'Nenhuma proposta nova.'; exit 0; }
pnpm exec tsx scripts/proposal-check.ts "$generated"
if [[ -f "$file" ]] && pnpm exec tsx scripts/proposal-check.ts "$generated" "$file"; then
  echo 'A proposta já está registrada na main.'
  exit 0
fi

existing=$(gh pr list --state open --head "$branch" --base main --json number --jq '.[0].number // empty')
target=origin/main
same=false
if git ls-remote --exit-code --heads origin "$branch" >/dev/null; then
  git fetch --no-tags origin "$branch"
  target=FETCH_HEAD
  previous=$(mktemp "$RUNNER_TEMP/codigos-anteriores.XXXXXX")
  trap 'rm -f "$previous"' EXIT
  # A branch de propostas pode anteceder o validador. Compare seu JSON com o código da main.
  if git show "$target:$file" > "$previous" 2>/dev/null &&
      pnpm exec tsx scripts/proposal-check.ts "$generated" "$previous"; then
    same=true
  fi
else
  status=$?
  if [[ $status != 2 ]]; then exit "$status"; fi
fi

if [[ $same == true ]]; then
  echo 'A branch já registra os mesmos eventos e alterações.'
else
  git switch --detach "$target"
  mkdir -p "$(dirname "$file")"
  cp "$generated" "$file"
  git config user.name "github-actions[bot]"
  git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
  git add -- "$file"
  if ! git diff --cached --quiet; then
    git commit -m "Propõe revisão editorial de códigos e banners"
    git push origin "HEAD:refs/heads/$branch"
  fi
fi
if [[ -z "$existing" ]]; then
  gh pr create --draft --base main --head "$branch" --title "Revisão editorial de códigos e banners" \
    --body "Conferir fontes, regiões, fases e prazos antes de alterar content/resgates/catalogo.json ou src/content/banners.ts. Este PR só contém candidatos. Nenhum registro foi publicado ou teve sua data de conferência atualizada."
fi
