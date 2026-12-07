import { make, lab, img } from './systems';

/** Media blocks: a single image, a gallery and a video still. */
export default {
  image: make('image', 'image', (s) =>
    `<figure style="margin:0;padding:22px;background:${s.bg};font-family:${s.font}">
      <div style="height:200px;border:1px solid ${s.line};border-radius:${s.radius};box-shadow:${s.shadow};background-image:url('${img('photo-1497366754035-f200968a6e72', 1200)}');background-size:cover;background-position:center"></div>
      <figcaption style="margin-top:10px;display:flex;justify-content:space-between;gap:10px;text-align:${s.align}">
        <span style="font-size:11px;font-weight:600;color:${s.muted}">The studio, early morning</span>
        <span style="font-size:9.5px;font-weight:800;letter-spacing:${s.eyebrow};text-transform:uppercase;color:${s.muted}">01 / 04</span>
      </figcaption>
    </figure>`
  ),

  gallery: make('gallery', 'gallery', (s) =>
    `<div style="padding:22px;background:${s.bg};font-family:${s.font}">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px">
        ${[
          'photo-1512436991641-6745cdb1723f',
          'photo-1503602642458-232111445657',
          'photo-1514228742587-6b1558fcca3d',
          'photo-1441986300917-64674bd600d8',
        ]
          .map(
            (id) =>
              `<div style="height:110px;border-radius:${s.radius};background-image:url('${img(id, 700)}');background-size:cover;background-position:center"></div>`
          )
          .join('')}
      </div>
      <div style="display:flex;justify-content:space-between;gap:10px;margin-top:12px;text-align:${s.align}">
        ${lab(s, 'Inside the studio')}
        ${lab(s, 'Four rooms, one light')}
      </div>
    </div>`
  ),

  video: make('video', 'video still', (s) =>
    `<div style="padding:22px;background:${s.bg};font-family:${s.font}">
      <div style="position:relative;height:200px;border:1px solid ${s.line};border-radius:${s.radius};overflow:hidden;background-image:url('${img('photo-1521737604893-d14cc237f11d', 1200)}');background-size:cover;background-position:center">
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,10,20,0.05),rgba(10,10,20,0.45))"></div>
        <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:grid;place-items:center;width:46px;height:46px;border-radius:999px;background:${s.surface};box-shadow:${s.shadow}">
          <div style="width:0;height:0;margin-left:3px;border-left:12px solid ${s.ink};border-top:7px solid transparent;border-bottom:7px solid transparent"></div>
        </div>
      </div>
      <p style="margin:10px 0 0;font-size:11.5px;color:${s.muted}">Inside the workshop — 2 min</p>
    </div>`
  ),
};
