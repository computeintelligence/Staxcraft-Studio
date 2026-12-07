/** Embed a maintained script in a GitHub Actions bash step without shell expansion. */
export function scriptFile(path, source) {
  return [`cat > ${path} <<'MYAPPS_SCRIPT'`, source.trim(), 'MYAPPS_SCRIPT'].join('\n');
}

/** A step that only runs for the Android TV target. */
export function tvStep(name: string, commands: string) {
  return [
    `      - name: ${name}`,
    "        if: github.event.client_payload.platform == 'android_tv'",
    '        shell: bash',
    '        env:',
    '          PAYLOAD: ${{ toJson(github.event.client_payload) }}',
    '        run: |',
    ...['set -euo pipefail', commands].join('\n').split('\n').map((line) => `          ${line}`),
  ].join('\n');
}

export function zipOnlyStep(name, commands) {
  return [
    `      - name: ${name}`,
    "        if: github.event.client_payload.build_type == 'zip'",
    '        shell: bash',
    '        env:',
    '          PAYLOAD: ${{ toJson(github.event.client_payload) }}',
    '        run: |',
    ...['set -euo pipefail', commands].join('\n').split('\n').map((line) => `          ${line}`),
  ].join('\n');
}