import { variant, section, eyebrow, heading, card, tag } from './themes';

const IMG = {
  studio: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=70',
  interior: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=70',
  chair: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1200&q=70',
  team: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=70',
  cafe: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=70',
  store: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=70',
};

const frame = (t, inner, extra = '') =>
  `<div style="padding:10px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface};${extra}">${inner}</div>`;

const playButton = (t, size = 54) =>
  `<span style="display:grid;place-items:center;width:${size}px;height:${size}px;border-radius:999px;background:rgba(255,255,255,0.94);color:${t.ink};font-size:16px">▶</span>`;

export default {
  image: [
    variant('aurora', 'image-rounded', 'Rounded photo', 'Soft corners with a caption', (t) =>
      section(
        t,
        `<figure style="margin:0">
          <img src="${IMG.interior}" alt="Interior" style="display:block;width:100%;height:210px;object-fit:cover;border-radius:${t.radius};box-shadow:${t.shadow}" />
          <figcaption style="margin-top:10px;font-size:11.5px;color:${t.muted}">The studio, mid-afternoon.</figcaption>
        </figure>`,
        { pad: '24px 22px' }
      )
    ),
    variant('maison', 'image-framed', 'Framed print', 'White mat with a serif caption', (t) =>
      section(
        t,
        `<figure style="margin:0">
          <img src="${IMG.chair}" alt="Oak stool" style="display:block;width:100%;height:220px;object-fit:cover;border:8px solid ${t.surface};box-shadow:${t.shadow}" />
          <figcaption style="margin-top:10px;font-family:${t.head};font-size:13px;color:${t.muted};text-align:center">Oak stool, finished by hand</figcaption>
        </figure>`,
        { pad: '24px 22px' }
      )
    ),
    variant('noir', 'image-overlay', 'Overlay photo', 'Dark image with text on top', (t) =>
      section(
        t,
        `<div style="position:relative;border-radius:${t.radius};overflow:hidden">
          <img src="${IMG.studio}" alt="Studio" style="display:block;width:100%;height:230px;object-fit:cover;filter:brightness(0.55)" />
          <div style="position:absolute;left:18px;right:18px;bottom:16px">
            <p style="margin:0;font-size:9.5px;letter-spacing:0.24em;text-transform:uppercase;color:${t.accent}">Behind the scenes</p>
            <p style="margin:6px 0 0;font-family:${t.head};font-size:19px;color:#FFFFFF">Inside the atelier</p>
          </div>
        </div>`,
        { pad: '24px 22px' }
      )
    ),
    variant('slate', 'image-caption', 'Caption card', 'Photo with a ruled caption beside it', (t) =>
      section(
        t,
        card(
          t,
          `<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center">
            <img src="${IMG.team}" alt="Team" style="flex:1 1 180px;width:100%;height:140px;object-fit:cover;border-radius:10px" />
            <div style="flex:1 1 140px">
              <p style="margin:0;font-size:9.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${t.accent}">The team</p>
              <p style="margin:6px 0 0;font-size:12.5px;line-height:1.7;color:${t.muted}">Six people, one room, a very long whiteboard.</p>
            </div>
          </div>`,
          'padding:12px'
        ),
        { pad: '24px 22px' }
      )
    ),
    variant('neon', 'image-glass', 'Glass frame', 'Lime-lit frame on midnight', (t) =>
      section(
        t,
        `<div style="padding:12px;border:1px solid rgba(163,245,78,0.24);border-radius:${t.radius};background:${t.surface};box-shadow:0 0 40px -24px rgba(163,245,78,0.8)">
          <img src="${IMG.cafe}" alt="Cafe" style="display:block;width:100%;height:200px;object-fit:cover;border-radius:16px" />
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px">
            ${tag(t, 'On location')}
            <span style="font-size:10.5px;color:${t.muted}">35mm · f/2</span>
          </div>
        </div>`,
        { pad: '24px 22px' }
      )
    ),
  ],

  gallery: [
    variant('aurora', 'gallery-grid', 'Even grid', 'Four photographs, equal frames', (t) =>
      section(
        t,
        `${heading(t, 'Recent work', '21px')}
         <div style="margin-top:14px;display:grid;grid-template-columns:repeat(2,1fr);gap:8px">
           ${[IMG.interior, IMG.chair, IMG.cafe, IMG.store]
             .map((url) => `<img src="${url}" alt="Gallery" style="display:block;width:100%;height:120px;object-fit:cover;border-radius:14px" />`)
             .join('')}
         </div>`,
        { pad: '28px 22px' }
      )
    ),
    variant('slate', 'gallery-strip', 'Tall strip', 'Three portrait frames in a row', (t) =>
      section(
        t,
        `${eyebrow(t, 'Gallery')}
         <div style="display:flex;gap:8px;overflow:hidden">
           ${[IMG.cafe, IMG.studio, IMG.store]
             .map((url) => `<img src="${url}" alt="Gallery" style="flex:1;min-width:0;height:190px;object-fit:cover;border-radius:12px" />`)
             .join('')}
         </div>`,
        { pad: '26px 22px', bg: t.surface }
      )
    ),
    variant('noir', 'gallery-mixed', 'Mixed grid', 'A wide frame above two squares', (t) =>
      section(
        t,
        `${eyebrow(t, 'Selected frames')}
         <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">
           <img src="${IMG.studio}" alt="Studio" style="grid-column:span 2;width:100%;height:150px;object-fit:cover;border-radius:${t.radius};filter:saturate(0.9)" />
           <img src="${IMG.chair}" alt="Chair" style="width:100%;height:100px;object-fit:cover;border-radius:${t.radius};filter:saturate(0.9)" />
           <img src="${IMG.cafe}" alt="Cafe" style="width:100%;height:100px;object-fit:cover;border-radius:${t.radius};filter:saturate(0.9)" />
         </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('maison', 'gallery-captions', 'Captioned frames', 'Two framed prints with labels', (t) =>
      section(
        t,
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px">
          ${[
            [IMG.chair, 'Oak stool, 2026'],
            [IMG.interior, 'The reading room'],
          ]
            .map(
              ([url, caption]) => `<figure style="margin:0">
                <img src="${url}" alt="${caption}" style="display:block;width:100%;height:150px;object-fit:cover;border:1px solid ${t.line};padding:5px;background:${t.surface}" />
                <figcaption style="margin-top:8px;font-family:${t.head};font-size:11.5px;color:${t.muted}">${caption}</figcaption>
              </figure>`
            )
            .join('')}
        </div>`,
        { pad: '28px 22px' }
      )
    ),
    variant('neon', 'gallery-bordered', 'Bordered tiles', 'Two rows of lit tiles', (t) =>
      section(
        t,
        `<p style="margin:0 0 12px;font-size:10px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${t.accent}">Archive</p>
         <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">
           ${[IMG.cafe, IMG.store, IMG.team, IMG.chair, IMG.interior, IMG.studio]
             .map((url) => `<img src="${url}" alt="Gallery" style="width:100%;height:78px;object-fit:cover;border-radius:12px;border:1px solid ${t.line}" />`)
             .join('')}
         </div>`,
        { pad: '26px 22px' }
      )
    ),
  ],

  video: [
    variant('noir', 'video-cinema', 'Cinema frame', 'Dark 16:9 with a duration chip', (t) =>
      section(
        t,
        `<div style="position:relative;aspect-ratio:16/9;border-radius:${t.radius};overflow:hidden;background:${t.grad};display:grid;place-items:center">
          <span style="position:absolute;inset:0;background-image:url('${IMG.studio}');background-size:cover;background-position:center;opacity:0.42"></span>
          <span style="position:relative">${playButton(t)}</span>
          <span style="position:absolute;right:12px;bottom:10px;padding:3px 8px;border-radius:4px;background:rgba(0,0,0,0.6);font-size:10px;letter-spacing:0.1em;color:#F5F3EE">2:14</span>
        </div>`,
        { pad: '26px 22px' }
      )
    ),
    variant('aurora', 'video-card', 'Titled player', 'Soft card with a caption below', (t) =>
      section(
        t,
        card(
          t,
          `<div style="position:relative;aspect-ratio:16/9;border-radius:14px;background:linear-gradient(140deg,#1F2033,#0F0F1A);display:grid;place-items:center">${playButton(t)}</div>
           <p style="margin:12px 0 0;font-size:13px;font-weight:700;color:${t.ink}">A two-minute product tour</p>
           <p style="margin:3px 0 0;font-size:11.5px;color:${t.muted}">See how a page goes from blocks to live.</p>`,
          'padding:12px'
        ),
        { pad: '26px 22px' }
      )
    ),
    variant('slate', 'video-split', 'Player + copy', 'Video beside a short explanation', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center">
          <div style="flex:1 1 240px;position:relative;aspect-ratio:16/9;border-radius:${t.radius};background:${t.grad};border:1px solid ${t.line};display:grid;place-items:center">${playButton(t, 46)}</div>
          <div style="flex:1 1 180px">
            <p style="margin:0;font-size:9.5px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${t.accent}">Watch</p>
            <p style="margin:6px 0 0;font-size:14px;font-weight:700;color:${t.ink}">How the canvas works</p>
            <p style="margin:5px 0 0;font-size:12px;line-height:1.7;color:${t.muted}">Drag a block in, edit the copy, then publish.</p>
          </div>
        </div>`,
        { pad: '26px 22px', bg: t.surface }
      )
    ),
    variant('maison', 'video-framed', 'Framed film', 'Matte frame with a serif caption', (t) =>
      section(
        t,
        `<figure style="margin:0">
          <div style="position:relative;aspect-ratio:16/9;background:${t.grad};display:grid;place-items:center;border:1px solid ${t.line};padding:6px">
            <span style="display:grid;place-items:center;width:50px;height:50px;border-radius:999px;background:${t.surface};color:${t.ink};font-size:15px">▶</span>
          </div>
          <figcaption style="margin-top:10px;text-align:center;font-family:${t.head};font-size:12px;color:${t.muted}">A short film about the making</figcaption>
        </figure>`,
        { pad: '28px 22px' }
      )
    ),
    variant('neon', 'video-glow', 'Glow player', 'Midnight player with a lime ring', (t) =>
      section(
        t,
        `<div style="position:relative;aspect-ratio:16/9;border-radius:${t.radius};background:${t.grad};border:1px solid rgba(163,245,78,0.3);display:grid;place-items:center;box-shadow:0 0 50px -30px rgba(163,245,78,0.9)">
          <span style="display:grid;place-items:center;width:56px;height:56px;border-radius:999px;background:${t.accent};color:${t.accentInk};font-size:16px">▶</span>
          <span style="position:absolute;left:14px;bottom:12px;font-size:10px;letter-spacing:0.14em;text-transform:uppercase;color:${t.muted}">Demo · 1:40</span>
        </div>`,
        { pad: '26px 22px' }
      )
    ),
  ],
};
