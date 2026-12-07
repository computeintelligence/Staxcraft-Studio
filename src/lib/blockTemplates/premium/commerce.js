import { section, heading } from '../themes';
import { make, lab, img } from './systems';

/** Commerce blocks: product cards and a menu. */
export default {
  products: make('products', 'products', (s) =>
    section(
      s,
      `<div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px">
        ${heading(s, 'New this week', '22px')}
        <a href="#" style="font-size:11.5px;font-weight:800;color:${s.accent};text-decoration:none">View all →</a>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:16px">
        ${[
          ['Linen throw', '$120', img('photo-1512436991641-6745cdb1723f', 800)],
          ['Ceramic vase', '$64', img('photo-1514228742587-6b1558fcca3d', 800)],
          ['Oak stool', '$210', img('photo-1503602642458-232111445657', 800)],
        ]
          .map(
            ([name, price, url]) => `<article>
              <div style="height:130px;border:1px solid ${s.line};border-radius:${s.radius};background-image:url('${url}');background-size:cover;background-position:center"></div>
              <div style="display:flex;justify-content:space-between;gap:8px;margin-top:10px">
                <span style="font-size:12.5px;font-weight:700;color:${s.ink}">${name}</span>
                <span style="font-size:12.5px;font-weight:800;color:${s.accent}">${price}</span>
              </div>
            </article>`
          )
          .join('')}
      </div>`,
      { pad: '30px 22px' }
    )
  ),

  menu: make('menu', 'menu list', (s) =>
    section(
      s,
      `<div style="max-width:420px;${s.align === 'center' ? 'margin:0 auto;text-align:center' : ''}">
        ${lab(s, 'The kitchen')}
        ${heading(s, 'Today’s menu', '24px', 'margin-top:10px')}
      </div>
      <div style="max-width:480px;margin-top:18px;${s.align === 'center' ? 'margin-left:auto;margin-right:auto;' : ''}">
        ${[
          ['Sourdough & cultured butter', '6'],
          ['Charred leeks, hazelnut', '14'],
          ['Line fish, brown butter', '24'],
          ['Dark chocolate tart', '11'],
        ]
          .map(
            ([dish, price], index) => `<div style="display:flex;align-items:baseline;gap:10px;padding:11px 0;${
              index ? `border-top:1px solid ${s.line};` : ''
            }">
              <span style="font-size:13px;font-weight:600;color:${s.ink}">${dish}</span>
              <span style="flex:1;border-bottom:1px dotted ${s.line}"></span>
              <span style="font-size:12.5px;font-weight:800;color:${s.accent}">$${price}</span>
            </div>`
          )
          .join('')}
      </div>`,
      { pad: '30px 22px' }
    )
  ),
};
