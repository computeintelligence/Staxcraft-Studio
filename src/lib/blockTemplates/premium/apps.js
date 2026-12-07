import { section, body, btn, card, avatar, tag } from '../themes';
import { make, lab } from './systems';

/**
 * Templates for the app-building blocks (App Structure, Product Features,
 * Data & Metrics). Every block ships one design per system in `systems.js`, so
 * the same shell or table comes out as seven different products instead of one
 * layout recoloured seven times.
 */

/** A small icon tile that follows the system's shape and palette. */
const tile = (s, path, size = 34) =>
  `<span style="display:grid;place-items:center;width:${size}px;height:${size}px;border-radius:${
    s.pill === '999px' ? '999px' : s.radius
  };background:${s.soft};color:${s.accent}"><svg viewBox="0 0 24 24" width="${Math.round(size * 0.5)}" height="${Math.round(
    size * 0.5
  )}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg></span>`;

/** A status pill for tables and lists. */
const badge = (s, text, tone = 'accent') => {
  const bg = tone === 'ok' ? 'rgba(16,185,129,0.15)' : tone === 'warn' ? 'rgba(245,158,11,0.18)' : s.soft;
  const ink = tone === 'ok' ? '#0C7A5C' : tone === 'warn' ? '#96600A' : s.accent;
  return `<span style="display:inline-block;padding:3px 9px;border-radius:${s.pill};background:${bg};color:${ink};font-size:10px;font-weight:800;letter-spacing:0.03em">${text}</span>`;
};

/** A labeled form field in the system's own shape. */
const field = (s, label, value, options) =>
  `<label style="display:grid;gap:5px;font-size:11px;font-weight:700;color:${s.ink}">${label}
    ${
      options
        ? `<select style="padding:10px 12px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface};color:${s.ink};font-size:12.5px;font-family:${s.font}">${options
            .map((option) => `<option>${option}</option>`)
            .join('')}</select>`
        : `<input type="text" value="${value}" style="padding:10px 12px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface};color:${s.ink};font-size:12.5px;font-family:${s.font}" />`
    }
  </label>`;

/** A soft rounded rectangle used for avatar chips and skeleton bars. */
const softRadius = (s) => (s.pill === '999px' ? '999px' : '9px');

export default {
  'app-shell': make('app-shell', 'app shell', (s) => {
    const nav = [
      ['Dashboard', true],
      ['Projects', false],
      ['Reports', false],
      ['Settings', false],
    ]
      .map(
        ([label, active]) =>
          `<a href="#" style="padding:8px 10px;border-radius:${softRadius(s)};${
            active ? `background:${s.soft};color:${s.accent};font-weight:700` : `color:${s.muted};font-weight:600`
          };text-decoration:none">${label}</a>`
      )
      .join('');
    const stat = (label, value) =>
      `<div style="padding:12px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface}">
        <p style="margin:0;font-size:10px;font-weight:700;color:${s.muted}">${label}</p>
        <p style="margin:4px 0 0;font-family:${s.head};font-size:20px;letter-spacing:-0.03em;color:${s.ink}">${value}</p>
      </div>`;
    return section(
      s,
      `<div style="display:flex;flex-wrap:wrap;gap:14px">
        <aside style="flex:1 1 180px;max-width:230px;padding:14px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface};box-shadow:${s.shadow}">
          <div style="display:flex;align-items:center;gap:9px;padding-bottom:12px;border-bottom:1px solid ${s.line}">
            <span style="display:grid;place-items:center;width:26px;height:26px;border-radius:${softRadius(
              s
            )};background:${s.accent};color:${s.accentInk};font-size:11px;font-weight:800">A</span>
            <span style="font-family:${s.head};font-size:13px;font-weight:700;color:${s.ink}">Acme</span>
          </div>
          <nav style="display:grid;gap:3px;margin-top:10px;font-size:12px">${nav}</nav>
          <div style="display:flex;align-items:center;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid ${s.line}">
            ${avatar(s, 'AR')}
            <div>
              <p style="margin:0;font-size:11.5px;font-weight:700;color:${s.ink}">Ava Reed</p>
              <p style="margin:1px 0 0;font-size:10px;color:${s.muted}">Owner</p>
            </div>
          </div>
        </aside>
        <div style="flex:3 1 260px;min-width:0">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px">
            <div>${lab(s, 'Dashboard')}<h2 style="margin:6px 0 0;font-family:${s.head};font-size:22px;line-height:1.15;letter-spacing:-0.02em;color:${s.ink}">Overview</h2></div>
            ${btn(s, 'New project')}
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:9px;margin-top:14px">
            ${stat('Active', '24')}${stat('Completed', '186')}${stat('Team', '9')}
          </div>
          <div style="margin-top:10px;padding:15px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface};box-shadow:${s.shadow}">
            <p style="margin:0;font-size:12px;font-weight:700;color:${s.ink}">Recent activity</p>
            ${body(s, 'Drop blocks into the main area to build the rest of this screen.', 'font-size:11.5px;max-width:340px')}
          </div>
        </div>
      </div>`,
      { pad: '26px 22px', bg: s.grad }
    );
  }),

  'app-topbar': make('app-topbar', 'app top bar', (s) => {
    const links = ['Overview', 'Projects', 'Team']
      .map(
        (label, index) =>
          `<a href="#" style="padding-bottom:3px;${
            index === 0
              ? `border-bottom:2px solid ${s.accent};color:${s.ink};font-weight:700`
              : `color:${s.muted};font-weight:600`
          };text-decoration:none">${label}</a>`
      )
      .join('');
    return section(
      s,
      `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px">
        <div style="display:flex;align-items:center;gap:9px">
          <span style="display:grid;place-items:center;width:28px;height:28px;border-radius:${softRadius(
            s
          )};background:${s.accent};color:${s.accentInk};font-size:11px;font-weight:800">A</span>
          <span style="font-family:${s.head};font-size:14px;font-weight:700;color:${s.ink}">Acme</span>
        </div>
        <nav style="display:flex;flex-wrap:wrap;gap:14px;font-size:12px">${links}</nav>
        <div style="flex:1 1 150px;display:flex;align-items:center;gap:7px;padding:8px 11px;border:1px solid ${s.line};border-radius:${s.pill};background:${s.bg};color:${s.muted};font-size:11.5px">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          Search anything
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          ${avatar(s, 'AR')}
          <a href="#" style="font-size:11.5px;font-weight:700;color:${s.muted};text-decoration:none">Sign out</a>
        </div>
      </div>`,
      { pad: '14px 22px', bg: s.surface, extra: `border-bottom:1px solid ${s.line}` }
    );
  }),

  'app-page-header': make('app-page-header', 'page header', (s) =>
    section(
      s,
      `<div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:14px">
        <div>
          <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:${s.eyebrow};text-transform:${
            s.caps ? 'uppercase' : 'none'
          };color:${s.muted}">Workspace / Projects</p>
          <h1 style="margin:8px 0 0;font-family:${s.head};font-size:27px;line-height:1.1;letter-spacing:-0.03em;color:${s.ink}">Projects</h1>
          ${body(s, 'Everything your team is building right now, in one place.', 'max-width:380px;font-size:12.5px')}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px">${btn(s, 'Export', { ghost: true })}${btn(s, 'New project')}</div>
      </div>`,
      { pad: '28px 22px', bg: s.grad }
    )
  ),

  'app-tabs': make('app-tabs', 'tab bar', (s) =>
    section(
      s,
      `<div style="display:flex;flex-wrap:wrap;gap:4px;border-bottom:1px solid ${s.line}">
        ${['Overview', 'Activity', 'Members', 'Settings']
          .map(
            (label, index) =>
              `<a href="#" style="padding:9px 12px;border-bottom:2px solid ${
                index === 0 ? s.accent : 'transparent'
              };color:${index === 0 ? s.ink : s.muted};font-size:12.5px;font-weight:${
                index === 0 ? '700' : '600'
              };text-decoration:none">${label}</a>`
          )
          .join('')}
      </div>
      ${body(s, 'Content for the selected tab goes here.', 'margin-top:12px;font-size:12.5px')}`,
      { pad: '18px 22px', bg: s.surface }
    )
  ),

  'app-bottom-nav': make('app-bottom-nav', 'bottom nav', (s) => {
    const items = [
      ['Home', '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>', true],
      ['Search', '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', false],
      [
        'Alerts',
        '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
        false,
      ],
      ['Profile', '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', false],
    ];
    return section(
      s,
      `<div style="max-width:420px;margin:0 auto;display:grid;grid-template-columns:repeat(4,1fr);gap:2px;padding:9px 8px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface};box-shadow:${s.shadow}">
        ${items
          .map(
            ([label, path, active]) =>
              `<a href="#" style="display:grid;justify-items:center;gap:4px;padding:7px 4px;border-radius:${softRadius(
                s
              )};${
                active ? `background:${s.soft};color:${s.accent}` : `color:${s.muted}`
              };font-size:10px;font-weight:700;text-decoration:none"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg>${label}</a>`
          )
          .join('')}
      </div>`,
      { pad: '24px 22px' }
    );
  }),

  'app-form': make('app-form', 'settings form', (s) =>
    section(
      s,
      card(
        s,
        `<h2 style="margin:0;font-family:${s.head};font-size:17px;letter-spacing:-0.02em;color:${s.ink}">Profile settings</h2>
        ${body(s, 'Update how your account appears to the team.', 'font-size:12px')}
        <div style="display:grid;gap:12px;margin-top:16px">
          ${field(s, 'Full name', 'Ava Reed')}
          ${field(s, 'Email', 'ava@acme.co')}
          ${field(s, 'Role', '', ['Owner', 'Member', 'Viewer'])}
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 12px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.bg}">
            <div>
              <p style="margin:0;font-size:12px;font-weight:700;color:${s.ink}">Email notifications</p>
              <p style="margin:3px 0 0;font-size:11px;color:${s.muted}">A weekly summary of activity.</p>
            </div>
            <span style="display:inline-flex;align-items:center;width:38px;height:22px;padding:2px;border-radius:999px;background:${s.accent}"><span style="margin-left:auto;width:18px;height:18px;border-radius:999px;background:${s.surface}"></span></span>
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px">${btn(s, 'Cancel', {
          ghost: true,
        })}${btn(s, 'Save changes')}</div>`,
        'max-width:460px;margin:0 auto'
      ),
      { pad: '28px 22px', bg: s.grad }
    )
  ),

  'app-table': make('app-table', 'data table', (s) => {
    const rows = [
      ['Ava Reed', 'Owner', ['Active', 'ok'], '2 min ago'],
      ['Noah Kim', 'Designer', ['Invited', 'warn'], 'Yesterday'],
      ['Mia Torres', 'Engineer', ['Active', 'ok'], '3 days ago'],
    ];
    const th = (text) =>
      `<th style="padding:10px 12px;font-size:9.5px;font-weight:800;letter-spacing:${s.eyebrow};text-transform:uppercase;color:${s.muted};text-align:left">${text}</th>`;
    return section(
      s,
      `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px">
        <div>${lab(s, 'Workspace')}<h2 style="margin:6px 0 0;font-family:${s.head};font-size:20px;letter-spacing:-0.02em;color:${s.ink}">Team members</h2></div>
        ${btn(s, 'Invite')}
      </div>
      <div style="margin-top:12px;overflow-x:auto;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface};box-shadow:${s.shadow}">
        <table style="width:100%;min-width:430px;border-collapse:collapse;font-family:${s.font};font-size:12px">
          <thead><tr style="background:${s.soft}">${th('Name')}${th('Role')}${th('Status')}${th('Last active')}</tr></thead>
          <tbody>
            ${rows
              .map(
                ([name, role, [statusText, tone], last]) =>
                  `<tr style="border-top:1px solid ${s.line}">
                    <td style="padding:11px 12px;font-weight:700;color:${s.ink}">${name}</td>
                    <td style="padding:11px 12px;color:${s.muted}">${role}</td>
                    <td style="padding:11px 12px">${badge(s, statusText, tone)}</td>
                    <td style="padding:11px 12px;color:${s.muted}">${last}</td>
                  </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`,
      { pad: '28px 22px' }
    );
  }),

  'app-search': make('app-search', 'search bar', (s) =>
    section(
      s,
      `<div style="max-width:460px">
        <div style="display:flex;align-items:center;gap:8px;padding:11px 13px;border:1px solid ${s.line};border-radius:${s.pill};background:${s.surface};color:${s.muted};font-size:12.5px;box-shadow:${s.shadow}">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          Search projects, people or files
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
          ${['All', 'Active', 'Archived', 'Mine']
            .map(
              (chip, index) =>
                `<a href="#" style="padding:6px 12px;border-radius:${s.pill};${
                  index === 0
                    ? `background:${s.accent};color:${s.accentInk}`
                    : `border:1px solid ${s.line};background:${s.surface};color:${s.muted}`
                };font-size:11px;font-weight:700;text-decoration:none">${chip}</a>`
            )
            .join('')}
        </div>
        <p style="margin:12px 0 0;font-size:11.5px;color:${s.muted}">24 results</p>
      </div>`,
      { pad: '26px 22px', bg: s.grad }
    )
  ),

  'app-profile': make('app-profile', 'profile card', (s) =>
    section(
      s,
      `<div style="max-width:400px;margin:0 auto;overflow:hidden;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface};box-shadow:${s.shadow}">
        <div style="height:66px;background:${s.grad}"></div>
        <div style="padding:0 18px 18px">
          <span style="display:grid;place-items:center;width:56px;height:56px;margin-top:-28px;border:3px solid ${
            s.surface
          };border-radius:999px;background:${s.accent};color:${s.accentInk};font-size:16px;font-weight:800">AR</span>
          <h3 style="margin:10px 0 0;font-family:${s.head};font-size:18px;letter-spacing:-0.02em;color:${s.ink}">Ava Reed</h3>
          <p style="margin:3px 0 0;font-size:12px;color:${s.muted}">Product designer · Cape Town</p>
          <div style="display:flex;gap:20px;margin-top:14px">
            ${[
              ['128', 'Projects'],
              ['2.4k', 'Followers'],
              ['12', 'Awards'],
            ]
              .map(
                ([value, label]) =>
                  `<div><p style="margin:0;font-family:${s.head};font-size:17px;font-weight:800;color:${s.ink}">${value}</p><p style="margin:1px 0 0;font-size:10.5px;color:${s.muted}">${label}</p></div>`
              )
              .join('')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px">${btn(s, 'Follow')}${btn(s, 'Message', {
            ghost: true,
          })}</div>
        </div>
      </div>`,
      { pad: '28px 22px', bg: s.grad }
    )
  ),

  'app-empty': make('app-empty', 'empty state', (s) =>
    section(
      s,
      `<div style="max-width:360px;margin:0 auto;padding:26px 20px;border:1px dashed ${s.line};border-radius:${s.radius};background:${s.surface};text-align:center">
        ${tile(s, '<path d="M3 7h6l2 2h10v10H3z"/>', 46)}
        <h3 style="margin:12px 0 0;font-family:${s.head};font-size:16px;letter-spacing:-0.02em;color:${s.ink}">No projects yet</h3>
        ${body(s, 'Create your first project and it will show up here.', 'font-size:12.5px;max-width:260px;margin-left:auto;margin-right:auto')}
        <div style="margin-top:16px">${btn(s, 'Create project')}</div>
      </div>`,
      { pad: '30px 22px', bg: s.grad }
    )
  ),

  'app-onboarding': make('app-onboarding', 'checklist', (s) => {
    const steps = [
      ['Create your account', true],
      ['Invite a teammate', true],
      ['Connect a data source', false],
      ['Publish your first page', false],
    ];
    return section(
      s,
      `<div style="max-width:460px;margin:0 auto;padding:18px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface};box-shadow:${s.shadow}">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">
          <div>${lab(s, 'Getting started')}<h3 style="margin:6px 0 0;font-family:${s.head};font-size:17px;letter-spacing:-0.02em;color:${s.ink}">Set up your workspace</h3></div>
          ${tag(s, '2 of 4')}
        </div>
        <div style="height:6px;margin-top:12px;border-radius:999px;background:${s.soft};overflow:hidden"><div style="width:50%;height:100%;background:${s.accent}"></div></div>
        <ul style="list-style:none;margin:14px 0 0;padding:0;display:grid;gap:9px">
          ${steps
            .map(
              ([label, done]) =>
                `<li style="display:flex;align-items:center;gap:9px;font-size:12.5px;${
                  done ? `color:${s.muted};text-decoration:line-through` : `font-weight:600;color:${s.ink}`
                }">
                  ${
                    done
                      ? `<span style="display:grid;place-items:center;width:20px;height:20px;border-radius:999px;background:${s.accent};color:${s.accentInk};font-size:10px;font-weight:800">✓</span>`
                      : `<span style="width:20px;height:20px;border-radius:999px;border:1.5px solid ${s.line};background:${s.bg}"></span>`
                  }
                  ${label}
                </li>`
            )
            .join('')}
        </ul>
      </div>`,
      { pad: '28px 22px', bg: s.grad }
    );
  }),

  'app-kpis': make('app-kpis', 'KPI cards', (s) =>
    section(
      s,
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px">
        ${[
          ['Revenue', '$12,480', '↑ 12.4%', '#0C7A5C'],
          ['Active users', '3,942', '↑ 4.8%', '#0C7A5C'],
          ['Conversion', '6.2%', '↓ 1.1%', '#96600A'],
        ]
          .map(
            ([label, value, delta, deltaInk]) =>
              `<div style="padding:14px;border:1px solid ${s.line};border-radius:${s.radius};background:${s.surface};box-shadow:${s.shadow}">
                <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:${s.eyebrow};text-transform:uppercase;color:${s.muted}">${label}</p>
                <p style="margin:6px 0 0;font-family:${s.head};font-size:22px;letter-spacing:-0.03em;color:${s.ink}">${value}</p>
                <p style="margin:6px 0 0;font-size:10.5px;font-weight:800;color:${deltaInk}">${delta}</p>
              </div>`
          )
          .join('')}
      </div>`,
      { pad: '28px 22px', bg: s.grad }
    )
  ),

  'app-bar-chart': make('app-bar-chart', 'bar chart', (s) => {
    const bars = [
      ['M', 56],
      ['T', 78],
      ['W', 46],
      ['T', 96],
      ['F', 70],
      ['S', 38],
      ['S', 52],
    ];
    const peak = 96;
    return section(
      s,
      card(
        s,
        `<div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px">
          <div>${lab(s, 'Last 7 days')}<p style="margin:5px 0 0;font-family:${s.head};font-size:13px;font-weight:700;color:${s.ink}">Weekly revenue</p></div>
          <p style="margin:0;font-family:${s.head};font-size:18px;font-weight:800;color:${s.ink}">$12,480</p>
        </div>
        <div style="display:flex;align-items:flex-end;gap:8px;height:124px;margin-top:16px">
          ${bars
            .map(
              ([label, height]) =>
                `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px">
                  <div style="width:100%;height:${height}px;border-radius:${softRadius(s)} ${softRadius(s)} 0 0;background:${
                  height === peak ? s.accent : s.soft
                }"></div>
                  <span style="font-size:10px;font-weight:${height === peak ? '800' : '600'};color:${
                  height === peak ? s.ink : s.muted
                }">${label}</span>
                </div>`
            )
            .join('')}
        </div>`,
        'max-width:520px;margin:0 auto'
      ),
      { pad: '28px 22px' }
    );
  }),

  'app-line-chart': make('app-line-chart', 'line chart', (s) =>
    section(
      s,
      card(
        s,
        `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">
          <div>${lab(s, 'Trend')}<p style="margin:5px 0 0;font-family:${s.head};font-size:13px;font-weight:700;color:${s.ink}">Growth this year</p></div>
          <div style="display:flex;align-items:center;gap:12px;font-size:10.5px;font-weight:700;color:${s.muted}">
            <span style="display:inline-flex;align-items:center;gap:5px"><span style="width:8px;height:8px;border-radius:999px;background:${s.accent}"></span>This year</span>
            <span style="display:inline-flex;align-items:center;gap:5px"><span style="width:8px;height:8px;border-radius:999px;background:${s.line}"></span>Last year</span>
          </div>
        </div>
        <svg viewBox="0 0 320 110" preserveAspectRatio="none" style="display:block;width:100%;height:130px;margin-top:14px">
          <path d="M0 88 L53 66 L106 76 L160 44 L213 54 L266 26 L320 36 L320 110 L0 110 Z" fill="${s.soft}"/>
          <path d="M0 88 L53 66 L106 76 L160 44 L213 54 L266 26 L320 36" fill="none" stroke="${s.accent}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M0 96 L53 88 L106 90 L160 72 L213 78 L266 62 L320 68" fill="none" stroke="${s.line}" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 4"/>
        </svg>
        <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:10px;color:${s.muted}"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span></div>`,
        'max-width:520px;margin:0 auto'
      ),
      { pad: '28px 22px' }
    )
  ),

  'app-activity': make('app-activity', 'activity feed', (s) => {
    const items = [
      ['NK', 'Noah', 'shared Brand kit with the team', '12 minutes ago'],
      ['MT', 'Mia', 'closed 3 tasks in Sprint 12', '1 hour ago'],
      ['AR', 'Ava', 'published Marketing site', 'Yesterday'],
    ];
    return section(
      s,
      card(
        s,
        `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <p style="margin:0;font-family:${s.head};font-size:13px;font-weight:700;color:${s.ink}">Activity</p>
          <a href="#" style="font-size:11px;font-weight:800;color:${s.accent};text-decoration:none">View all</a>
        </div>
        <ul style="list-style:none;margin:12px 0 0;padding:0;display:grid;gap:11px">
          ${items
            .map(
              ([initials, who, what, when]) =>
                `<li style="display:flex;align-items:flex-start;gap:10px">
                  ${avatar(s, initials)}
                  <div>
                    <p style="margin:0;font-size:12px;line-height:1.55;color:${s.ink}"><strong>${who}</strong> ${what}</p>
                    <p style="margin:2px 0 0;font-size:10.5px;color:${s.muted}">${when}</p>
                  </div>
                </li>`
            )
            .join('')}
        </ul>`,
        'max-width:460px;margin:0 auto'
      ),
      { pad: '28px 22px', bg: s.grad }
    );
  }),

  'app-goals': make('app-goals', 'goal meters', (s) => {
    const goals = [
      ['Revenue target', 72],
      ['New customers', 48],
      ['Retention', 91],
    ];
    return section(
      s,
      card(
        s,
        `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <p style="margin:0;font-family:${s.head};font-size:13px;font-weight:700;color:${s.ink}">Quarterly goals</p>
          ${tag(s, 'Q4')}
        </div>
        <div style="display:grid;gap:12px;margin-top:14px">
          ${goals
            .map(
              ([label, percent]) =>
                `<div>
                  <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:${s.ink}"><span>${label}</span><span style="color:${s.muted}">${percent}%</span></div>
                  <div style="height:7px;margin-top:6px;border-radius:999px;background:${s.soft};overflow:hidden"><div style="width:${percent}%;height:100%;background:${s.accent}"></div></div>
                </div>`
            )
            .join('')}
        </div>`,
        'max-width:460px;margin:0 auto'
      ),
      { pad: '28px 22px' }
    );
  }),
};
