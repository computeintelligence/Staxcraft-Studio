import { NORMALIZE_BUNDLE_SCRIPT } from './bundleAssets.ts';
import { scriptFile } from './workflowScripts.ts';

const ZIP_URL_VAR = `          ZIP_URL=$(node -p 'JSON.parse(process.env.PAYLOAD||"{}").zip_url||""')
          if [ -z "$ZIP_URL" ]; then echo "::error::No codebase archive was provided."; exit 1; fi`;

/**
 * Prepares the uploaded archive so the compiled app opens real content:
 * a source project is built first, a static site is used as-is, the entry
 * folder is detected on its own. Root-absolute assets stay rooted at the local
 * web origin; only proven deployment-prefix mismatches are normalized.
 */
const PREPARE_FUNCTION = `          prepare_codebase() {
            dest="$1"
            dl="/tmp/myapps-codebase.zip"
            work="/tmp/myapps-codebase"
            rm -rf "$work" "$dest"
            mkdir -p "$work"
            echo "Downloading the uploaded archive"
            curl -sSL --fail "$ZIP_URL" -o "$dl"
            if [ "\${RUNNER_OS:-Linux}" = "Windows" ]; then
              powershell -NoProfile -Command "Expand-Archive -LiteralPath '$(cygpath -w "$dl")' -DestinationPath '$(cygpath -w "$work")' -Force"
            else
              # Reject an archive that would write outside the project folder (zip-slip)
              # and one with an implausible number of entries, before it is extracted.
              entries=$(unzip -Z1 "$dl")
              if printf '%s\\n' "$entries" | grep -Eq '(^/|(^|/)\\.\\.(/|$))'; then
                echo "::error::The archive contains a file path that points outside the project folder."
                exit 1
              fi
              if [ "$(printf '%s\\n' "$entries" | wc -l)" -gt 200000 ]; then
                echo "::error::The archive holds more than 200000 files."
                exit 1
              fi
              unzip -q "$dl" -d "$work"
            fi

            # The shallowest index.html is the website's entry point.
            find_entry() {
              depth=1
              while [ "$depth" -le 5 ]; do
                hit=$(find "$1" -mindepth "$depth" -maxdepth "$depth" -name index.html \\
                  -not -path '*/node_modules/*' -not -path '*/.git/*' -print -quit)
                if [ -n "$hit" ]; then dirname "$hit"; return 0; fi
                depth=$((depth + 1))
              done
              return 1
            }

            # A project with a build script is a source tree - it has to be compiled.
            find_project() {
              if [ -f "$1/package.json" ]; then
                if node -e 'const p=require(process.argv[1]);process.exit(p.scripts&&p.scripts.build?0:1)' "$1/package.json" >/dev/null 2>&1; then
                  printf '%s' "$1"; return 0
                fi
              fi
              find "$1" -mindepth 2 -maxdepth 3 -name package.json \\
                -not -path '*/node_modules/*' -not -path '*/.git/*' -print > /tmp/myapps-manifests.txt 2>/dev/null || true
              while read -r manifest; do
                if node -e 'const p=require(process.argv[1]);process.exit(p.scripts&&p.scripts.build?0:1)' "$manifest" >/dev/null 2>&1; then
                  dirname "$manifest"; return 0
                fi
              done < /tmp/myapps-manifests.txt
              return 1
            }

            # Where a compiled project puts the files that run in a browser.
            find_output() {
              for candidate in dist out build .next/out .output/public site _site public www; do
                if [ -f "$1/$candidate/index.html" ]; then printf '%s' "$1/$candidate"; return 0; fi
              done
              if [ -n "$2" ]; then
                fresh=$(find "$1" -maxdepth 4 -name index.html -newer "$2" \\
                  -not -path '*/node_modules/*' -not -path '*/.git/*' -print -quit 2>/dev/null || true)
                if [ -n "$fresh" ]; then dirname "$fresh"; return 0; fi
              fi
              return 1
            }

            root=""
            project=$(find_project "$work" || true)
            if [ -n "$project" ]; then
              echo "Found a source project - running its build command"
              stamp=/tmp/myapps-build-stamp
              touch "$stamp"
              # A source project can read the original site address while it compiles.
              SITE_URL=$(node -p 'const p=JSON.parse(process.env.PAYLOAD||"{}");const c=p.app_config||{};String(c.site_url||p.website_url||"")' || true)
              (
                cd "$project"
                if [ -n "\${SITE_URL:-}" ]; then
                  export VITE_APP_URL="$SITE_URL"
                  export REACT_APP_API_URL="$SITE_URL"
                  export NEXT_PUBLIC_APP_URL="$SITE_URL"
                fi
                # A supplied Supabase connection reaches the project's own build too,
                # through the environment variables Vite and Create React App read.
                SUPABASE_URL=$(node -p 'const p=JSON.parse(process.env.PAYLOAD||"{}");String(p.supabase_url||(p.app_config||{}).supabase_url||"")' || true)
                SUPABASE_ANON_KEY=$(node -p 'const p=JSON.parse(process.env.PAYLOAD||"{}");String(p.supabase_anon_key||(p.app_config||{}).supabase_anon_key||"")' || true)
                if [ -n "\${SUPABASE_URL:-}" ] && [ -n "\${SUPABASE_ANON_KEY:-}" ]; then
                  export VITE_SUPABASE_URL="$SUPABASE_URL" VITE_SUPABASE_ANON_KEY="$SUPABASE_ANON_KEY"
                  export REACT_APP_SUPABASE_URL="$SUPABASE_URL" REACT_APP_SUPABASE_ANON_KEY="$SUPABASE_ANON_KEY"
                  export NEXT_PUBLIC_SUPABASE_URL="$SUPABASE_URL" NEXT_PUBLIC_SUPABASE_ANON_KEY="$SUPABASE_ANON_KEY"
                  printf 'VITE_SUPABASE_URL=%s\\nVITE_SUPABASE_ANON_KEY=%s\\nREACT_APP_SUPABASE_URL=%s\\nREACT_APP_SUPABASE_ANON_KEY=%s\\nNEXT_PUBLIC_SUPABASE_URL=%s\\nNEXT_PUBLIC_SUPABASE_ANON_KEY=%s\\n' \\
                    "$SUPABASE_URL" "$SUPABASE_ANON_KEY" "$SUPABASE_URL" "$SUPABASE_ANON_KEY" "$SUPABASE_URL" "$SUPABASE_ANON_KEY" >> .env.production
                  echo "MYAPPS_SUPABASE_ENV the project build reads the supplied Supabase settings"
                fi
                if [ -f package-lock.json ]; then
                  npm ci --no-audit --no-fund || npm install --no-audit --no-fund
                else
                  npm install --no-audit --no-fund
                fi
                npm run build
              )
              root=$(find_output "$project" "$stamp" || true)
              if [ -z "$root" ]; then
                echo "::error::The build did not produce a static site. Export browser-ready output (dist, build or out); a server-only app cannot run offline."
                exit 1
              fi
            fi
            if [ -z "$root" ]; then root=$(find_entry "$work" || true); fi

            if [ -z "$root" ] || [ ! -f "$root/index.html" ]; then
              echo "::error::No browser-ready site was found in the archive. Upload a built site with index.html at its root, or a project whose build command produces one."
              echo "Files found in the archive:"
              ls -1 "$work" | head -n 15 || true
              exit 1
            fi

            mkdir -p "$dest"
            cp -R "$root/." "$dest/"
            echo "Bundling the site from $(basename "$root")"
            node /tmp/myapps-normalize-bundle.cjs "$dest"
            echo "Bundled $(find "$dest" -type f | wc -l) files into the app"
          }`;

/**
 * A workflow step that prepares the uploaded archive into `destination`
 * (relative to the repository root) and then runs `after` to fold the files
 * into the native project.
 */
export function unpackCodebaseStep(name: string, destination: string, after: string) {
  return [
    `      - name: ${name}`,
    `        if: github.event.client_payload.build_type == 'zip'`,
    '        shell: bash',
    '        env:',
    '          PAYLOAD: ${{ toJson(github.event.client_payload) }}',
    '        run: |',
    '          set -euo pipefail',
    ZIP_URL_VAR,
    ...scriptFile('/tmp/myapps-normalize-bundle.cjs', NORMALIZE_BUNDLE_SCRIPT).split('\n').map((line) => `          ${line}`),
    PREPARE_FUNCTION,
    `          prepare_codebase "${destination}"`,
    ...after.split('\n').map((line) => (line.trim() ? `          ${line}` : '')),
  ].join('\n');
}