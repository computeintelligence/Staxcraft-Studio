import { Heart, Home, Search, ShoppingBag, User } from 'lucide-react';

/**
 * The app screen shown inside the hero's phone. It is a small, real-looking
 * storefront — banner, product row and tab bar — so the mockup reads as an
 * actual converted website instead of a placeholder icon.
 */
const PRODUCTS = [
  { name: 'Runner Low', price: '$129', photo: 'photo-1542291026-7eec264c27ff' },
  { name: 'Studio Buds', price: '$89', photo: 'photo-1505740420928-5e560c06d30e' },
  { name: 'Field Watch', price: '$215', photo: 'photo-1523275335684-37898b6baf30' },
];

const TABS = [Home, Search, Heart, ShoppingBag, User];

const photo = (id, width = 200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=70`;

export default function HeroAppScreen() {
  return (
    <div className="flex h-full w-full flex-col bg-[#fbfbfd] text-[#0b0b12]">
      <div className="px-2 pb-1 pt-[15px]">
        <div className="flex items-center justify-between">
          <span className="text-[7px] font-semibold tracking-[-0.02em]">Lumen</span>
          <Search className="h-[7px] w-[7px] text-black/40" strokeWidth={2.4} />
        </div>
        <p className="mt-[1px] text-[4.5px] text-black/45">Cape Town · Free delivery</p>
      </div>

      <div className="relative mx-1.5 overflow-hidden rounded-[5px]">
        <img
          src={photo('photo-1441986300917-64674bd600d8', 260)}
          alt=""
          className="h-[62px] w-full object-cover"
          loading="lazy"
        />
        <span className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.68),transparent_65%)]" aria-hidden="true" />
        <div className="absolute inset-x-1.5 bottom-1">
          <p className="text-[6px] font-semibold leading-tight text-white">New season drop</p>
          <p className="text-[4.5px] text-white/75">Up to 30% off</p>
        </div>
      </div>

      <div className="mt-1.5 flex items-end justify-between px-2">
        <p className="text-[5.5px] font-semibold">Popular now</p>
        <p className="text-[4.5px] text-black/40">See all</p>
      </div>

      <div className="mt-1 flex gap-1 px-1.5">
        {PRODUCTS.map((item) => (
          <div key={item.name} className="min-w-0 flex-1">
            <div className="overflow-hidden rounded-[4px] bg-black/5">
              <img src={photo(item.photo)} alt="" className="h-[38px] w-full object-cover" loading="lazy" />
            </div>
            <p className="mt-[2px] truncate text-[4.5px] font-medium">{item.name}</p>
            <p className="text-[4.5px] text-black/45">{item.price}</p>
          </div>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-around border-t border-black/[0.06] px-2 pb-[9px] pt-1.5">
        {TABS.map((Icon, position) => (
          <Icon
            key={position}
            className={position === 0 ? 'h-[8px] w-[8px] text-[#5b3fd6]' : 'h-[8px] w-[8px] text-black/30'}
            strokeWidth={2}
          />
        ))}
      </div>
    </div>
  );
}
