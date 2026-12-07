import { variant, section, eyebrow, heading, card, tag, photo } from './themes';

const item = (t, name, note, price, url, extra = '') =>
  `<article style="${extra}">
    ${photo(url, `height:140px;border-radius:${t.radius}`)}
    <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-top:12px">
      <p style="margin:0;font-size:13px;font-weight:700;color:${t.ink}">${name}</p>
      <p style="margin:0;font-size:13px;font-weight:700;color:${t.ink}">${price}</p>
    </div>
    <p style="margin:3px 0 0;font-size:11.5px;color:${t.muted}">${note}</p>
  </article>`;

export default {
  products: [
    variant('aurora', 'products-cards', 'Three cards', 'Photographed products with prices', (t) =>
      section(
        t,
        `${heading(t, 'Featured pieces', '22px')}
         <div style="margin-top:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px">
           ${item(t, 'Field Watch', 'Steel · 38mm', '$180', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=70', `padding:12px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface};box-shadow:${t.shadow}`)}
           ${item(t, 'Studio Mug', 'Stoneware', '$28', 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=700&q=70', `padding:12px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface};box-shadow:${t.shadow}`)}
           ${item(t, 'Canvas Tote', 'Waxed cotton', '$64', 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=70', `padding:12px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface};box-shadow:${t.shadow}`)}
         </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('maison', 'products-boutique', 'Boutique', 'Cream cards, serif names', (t) =>
      section(
        t,
        `<p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.3em;text-transform:uppercase;color:${t.muted}">The shop</p>
         <h2 style="margin:10px 0 16px;font-family:${t.head};font-size:26px;color:${t.ink}">Chosen for the home</h2>
         <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:16px">
           ${item(t, 'Oak Stool', 'Hand-finished', '£240', 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=700&q=70')}
           ${item(t, 'Linen Throw', 'Stone washed', '£95', 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=700&q=70')}
         </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('noir', 'products-dark', 'Dark grid', 'Charcoal cards with gold prices', (t) =>
      section(
        t,
        `${eyebrow(t, 'New arrivals')}
         <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
           ${['Field Watch', 'Studio Lamp', 'Canvas Tote']
             .map(
               (name, index) => `<article style="padding:12px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
                 ${photo(['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=70', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=70', 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=70'][index], `height:130px;border-radius:${t.radius};filter:saturate(0.85)`)}
                 <p style="margin:12px 0 0;font-family:${t.head};font-size:15px;color:${t.ink}">${name}</p>
                 <p style="margin:3px 0 0;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:${t.accent}">From £${[180, 120, 64][index]}</p>
               </article>`
             )
             .join('')}
         </div>`,
        { pad: '30px 22px' }
      )
    ),
    variant('slate', 'products-rows', 'List rows', 'Thumbnail rows with quick add', (t) =>
      section(
        t,
        `${heading(t, 'Everything in stock', '20px')}
         <div style="margin-top:14px">
           ${[
             ['Field Watch', 'Steel · 38mm', '$180', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=70'],
             ['Studio Mug', 'Stoneware', '$28', 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=400&q=70'],
           ]
             .map(
               ([name, note, price, url]) => `<div style="display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid ${t.line}">
                 ${photo(url, 'width:56px;height:56px;flex:none;border-radius:10px')}
                 <div style="flex:1;min-width:0"><p style="margin:0;font-size:13px;font-weight:700;color:${t.ink}">${name}</p><p style="margin:2px 0 0;font-size:11.5px;color:${t.muted}">${note}</p></div>
                 <p style="margin:0;font-size:12.5px;font-weight:700;color:${t.ink}">${price}</p>
                 <span style="padding:7px 12px;border-radius:${t.pill};background:${t.accent};color:${t.accentInk};font-size:10.5px;font-weight:700">Add</span>
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '28px 22px', bg: t.surface }
      )
    ),
    variant('neon', 'products-featured', 'Featured product', 'One hero product with a grid', (t) =>
      section(
        t,
        `<div style="display:flex;flex-wrap:wrap;gap:12px">
          <div style="flex:1 1 220px;padding:14px;border:1px solid rgba(163,245,78,0.25);border-radius:${t.radius};background:${t.surface}">
            ${photo('https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=70', 'height:170px;border-radius:16px')}
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px">
              <div><p style="margin:0;font-size:14px;font-weight:700;color:${t.ink}">Field Watch</p><p style="margin:2px 0 0;font-size:11px;color:${t.muted}">Steel · 38mm</p></div>
              <p style="margin:0;font-size:15px;font-weight:800;color:${t.accent}">$180</p>
            </div>
          </div>
          <div style="flex:1 1 130px;display:grid;gap:10px">
            ${['Studio Mug', 'Canvas Tote']
              .map(
                (name) => `<div style="padding:12px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
                  <p style="margin:0;font-size:12px;font-weight:700;color:${t.ink}">${name}</p>
                  <p style="margin:3px 0 0;font-size:10.5px;color:${t.muted}">In stock</p>
                </div>`
              )
              .join('')}
          </div>
        </div>`,
        { pad: '28px 22px' }
      )
    ),
  ],

  menu: [
    variant('maison', 'menu-classic', 'Dotted leaders', 'Classic menu with price leaders', (t) =>
      section(
        t,
        `<p style="margin:0;font-size:10px;font-weight:800;letter-spacing:0.3em;text-transform:uppercase;color:${t.muted}">Menu</p>
         <h2 style="margin:10px 0 16px;font-family:${t.head};font-size:26px;color:${t.ink}">Today at the table</h2>
         ${[
           ['Sourdough & cultured butter', '6'],
           ['Hand-cut pasta, sage butter', '18'],
           ['Line-caught fish, fennel', '26'],
           ['Dark chocolate tart', '11'],
         ]
           .map(
             ([dish, price]) => `<div style="display:flex;align-items:baseline;gap:8px;padding:10px 0;border-top:1px solid ${t.line}">
               <span style="font-size:13.5px;color:${t.ink}">${dish}</span>
               <span style="flex:1;border-bottom:1px dotted ${t.line};transform:translateY(-4px)"></span>
               <span style="font-family:${t.head};font-size:14px;color:${t.ink}">£${price}</span>
             </div>`
           )
           .join('')}`,
        { pad: '30px 22px' }
      )
    ),
    variant('noir', 'menu-dark', 'Dark menu', 'Gold prices on charcoal', (t) =>
      section(
        t,
        `${eyebrow(t, 'Kitchen')}${heading(t, 'The tasting menu', '26px')}
         <div style="margin-top:16px">
           ${[
             ['Oyster, apple mignonette', '14'],
             ['Aged beef, bone marrow', '32'],
             ['Pear, brown butter, honey', '12'],
           ]
             .map(
               ([dish, price], index) => `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:14px 0;border-top:1px solid ${t.line}">
                 <div style="display:flex;gap:12px;align-items:baseline"><span style="font-size:9.5px;letter-spacing:0.2em;color:${t.muted}">0${index + 1}</span><span style="font-size:13.5px;color:${t.ink}">${dish}</span></div>
                 <span style="font-family:${t.head};font-size:15px;color:${t.accent}">${price}</span>
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '32px 22px' }
      )
    ),
    variant('aurora', 'menu-cards', 'Cards', 'Dishes grouped in soft cards', (t) =>
      section(
        t,
        `${heading(t, 'Small plates', '22px')}
         <div style="margin-top:14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">
           ${[
             ['Burrata & tomato', 'Creamy, cold, generous.', '$12'],
             ['Crispy squid', 'Lemon, chilli, aioli.', '$14'],
           ]
             .map(
               ([dish, note, price]) => card(t, `<div style="display:flex;justify-content:space-between;gap:10px"><p style="margin:0;font-size:13.5px;font-weight:700;color:${t.ink}">${dish}</p><p style="margin:0;font-size:13px;font-weight:700;color:${t.accent}">${price}</p></div><p style="margin:5px 0 0;font-size:11.5px;color:${t.muted}">${note}</p>`)
             )
             .join('')}
         </div>`,
        { pad: '28px 22px' }
      )
    ),
    variant('slate', 'menu-compact', 'Compact list', 'Tight rows with tags', (t) =>
      section(
        t,
        `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
           <h2 style="margin:0;font-size:19px;color:${t.ink}">Lunch, today</h2>
           ${tag(t, '11–3')}
         </div>
         <div style="margin-top:12px">
           ${[
             ['Soup of the day', '8', 'Vegan'],
             ['Chicken sandwich', '12', 'House favourite'],
             ['Garden salad', '10', 'Vegan'],
           ]
             .map(
               ([dish, price, label]) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 0;border-top:1px solid ${t.line}">
                 <span style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:${t.ink}">${dish}<span style="font-size:9px;letter-spacing:0.08em;text-transform:uppercase;color:${t.accent}">${label}</span></span>
                 <span style="font-size:12.5px;font-weight:700;color:${t.ink}">$${price}</span>
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '28px 22px', bg: t.surface }
      )
    ),
    variant('neon', 'menu-glass', 'Glass menu', 'Frosted rows with lime prices', (t) =>
      section(
        t,
        `<p style="margin:0 0 12px;font-size:10px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${t.accent}">Late night</p>
         <div style="display:grid;gap:8px">
           ${[
             ['Negroni', '12'],
             ['House red, glass', '9'],
             ['Espresso martini', '13'],
           ]
             .map(
               ([drink, price]) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 16px;border:1px solid ${t.line};border-radius:${t.radius};background:${t.surface}">
                 <span style="font-size:12.5px;color:${t.ink}">${drink}</span>
                 <span style="font-size:12.5px;font-weight:800;color:${t.accent}">$${price}</span>
               </div>`
             )
             .join('')}
         </div>`,
        { pad: '28px 22px' }
      )
    ),
  ],
};
