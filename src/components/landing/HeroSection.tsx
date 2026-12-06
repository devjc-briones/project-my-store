import { ArrowRight, Eye, Lock, Store } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  STATIC_MAISON_PREVIEW_PRODUCTS,
  STATIC_MAISON_PREVIEW_STORE,
} from '../../data/staticMaisonPreviewStore';
import { formatCurrency } from '../../utils/pricing';

export function HeroSection() {
  const { navigate } = useStore();
  const sampleItems = STATIC_MAISON_PREVIEW_PRODUCTS.slice(0, 3);
  const openStaticPreview = () => navigate({ name: 'template-preview', view: 'home' });

  return (
    <section className="bg-gradient-to-b from-slate-100/70 via-slate-50 to-slate-50 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-medium tracking-wide text-slate-600">
              Multi-tenant storefront builder · Instant subpath links at mystore.com/your-brand
            </p>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-slate-900 leading-[1.1] [text-wrap:balance]">
              Launch a ready-to-sell online store in under 5 minutes.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Configure your storefront branding, apply your palette and banner, add products with
              automatic promo math, and publish directly to your own URL.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate({ name: 'login', mode: 'signup' })}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
              >
                Create Your Free Store
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={openStaticPreview}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-slate-400 hover:text-slate-900 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <Eye className="w-4 h-4 shrink-0" />
                <span>Preview Live Store</span>
              </button>
            </div>

            <div className="pt-4 border-t border-slate-200 grid grid-cols-3 gap-4 max-w-lg">
              <div>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">No code</p>
                <p className="text-xs text-slate-500 mt-0.5">Storefront setup</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">&lt; 5 min</p>
                <p className="text-xs text-slate-500 mt-0.5">Setup to publish</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">₱0</p>
                <p className="text-xs text-slate-500 mt-0.5">To launch first store</p>
              </div>
            </div>
          </div>

          {/* Right Visual Mockup: Single Static Maison Editorial Preview */}
          <div className="lg:col-span-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-600 truncate">
                  <Store className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="truncate">{STATIC_MAISON_PREVIEW_STORE.domainUrl}</span>
                </div>

                <button
                  type="button"
                  onClick={openStaticPreview}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                  <span>Open Preview</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-4 items-stretch">
                {/* Static Catalog Preview Side */}
                <div className="sm:col-span-7 flex flex-col justify-between bg-slate-50 border border-slate-200/80 rounded-xl p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div>
                        <p className="text-xs text-slate-500">Static Store Showcase</p>
                        <p className="text-sm font-semibold text-slate-900">
                          {STATIC_MAISON_PREVIEW_STORE.name} Catalog
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                        <Lock className="w-3 h-3" />
                        <span>Read-only</span>
                      </span>
                    </div>

                    <div className="divide-y divide-slate-200/80 border-t border-b border-slate-200/80 bg-white rounded-lg overflow-hidden">
                      {sampleItems.map((item) => (
                        <div
                          key={item.id}
                          className="px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 truncate">{item.name}</p>
                            <p className="text-slate-500 truncate">{item.category}</p>
                          </div>
                          <div className="text-right shrink-0 tabular-nums">
                            <p className="font-semibold text-slate-900">
                              {formatCurrency(item.finalPrice, 'PHP')}
                            </p>
                            {item.discountPercent > 0 && (
                              <p className="text-[11px] text-emerald-700">
                                -{item.discountPercent}% promo
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                    <span>Maison Editorial Layout</span>
                    <button
                      type="button"
                      onClick={openStaticPreview}
                      className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:underline cursor-pointer"
                    >
                      <span>View Storefront</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Compact Storefront Preview Frame */}
                <button
                  type="button"
                  onClick={openStaticPreview}
                  aria-label="Preview Vespera Maison storefront"
                  className="sm:col-span-5 border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between text-left cursor-pointer group hover:border-slate-300 transition-colors"
                  style={{ backgroundColor: STATIC_MAISON_PREVIEW_STORE.branding.surfaceColor }}
                >
                  <div className="w-full">
                    <div
                      className="w-full overflow-hidden py-1.5 px-3 text-[10px] font-medium text-white truncate"
                      style={{
                        backgroundColor: STATIC_MAISON_PREVIEW_STORE.branding.primaryColor,
                      }}
                    >
                      {STATIC_MAISON_PREVIEW_STORE.branding.announcementText}
                    </div>
                    <div className="px-3 py-2.5 flex items-center justify-between border-b border-black/10">
                      <span
                        className="text-xs font-bold tracking-tight truncate"
                        style={{ color: STATIC_MAISON_PREVIEW_STORE.branding.textColor }}
                      >
                        {STATIC_MAISON_PREVIEW_STORE.branding.logoText}
                      </span>
                      <span className="text-[10px] font-medium text-slate-500">Preview</span>
                    </div>

                    <div className="aspect-[4/3] w-full overflow-hidden bg-slate-200">
                      <img
                        src={STATIC_MAISON_PREVIEW_STORE.branding.heroBannerUrl}
                        alt={`${STATIC_MAISON_PREVIEW_STORE.name} storefront preview`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="p-3 space-y-1.5">
                      <p
                        className="text-xs font-bold leading-snug line-clamp-2"
                        style={{ color: STATIC_MAISON_PREVIEW_STORE.branding.textColor }}
                      >
                        {STATIC_MAISON_PREVIEW_STORE.branding.heroTitle}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] text-slate-600 tabular-nums">
                          From {formatCurrency(sampleItems[0].finalPrice, 'PHP')}
                        </span>
                        <span
                          className="text-[11px] font-semibold text-white px-2.5 py-1 rounded"
                          style={{
                            backgroundColor: STATIC_MAISON_PREVIEW_STORE.branding.primaryColor,
                          }}
                        >
                          Inspect
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
