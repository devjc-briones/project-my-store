import { ArrowRight, Eye, Globe, Lock } from 'lucide-react';
import {
  STATIC_MAISON_PREVIEW_PRODUCTS,
  STATIC_MAISON_PREVIEW_STORE,
} from '../../data/staticMaisonPreviewStore';
import { INDUSTRY_TEMPLATES } from '../../data/templates';
import { formatCurrency } from '../../utils/pricing';
import { useStore } from '../../context/StoreContext';

export function TemplatesShowcaseSection() {
  const { navigate } = useStore();
  const templateMeta = INDUSTRY_TEMPLATES['clothing-editorial-pro'];
  const featuredSamples = STATIC_MAISON_PREVIEW_PRODUCTS.slice(0, 3);
  const openStaticPreview = () => navigate({ name: 'template-preview', view: 'home' });

  return (
    <section id="templates" className="bg-slate-50 border-b border-slate-200/80 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-slate-500 mb-2">
              Live Storefront Preview · Maison Editorial
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              Explore a live storefront before you sign up.
            </h2>
          </div>

          <p className="inline-flex items-center gap-2 text-xs text-slate-600 shrink-0">
            <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>Read-only template preview · Editing and checkout disabled</span>
          </p>
        </div>

        {/* Single Static Storefront Showcase (Vespera Maison · Maison Editorial) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)] grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Visual Media Column */}
          <div className="lg:col-span-7 relative bg-slate-100 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col">
            <div className="px-4 py-3 bg-white border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-600 truncate">
                <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{STATIC_MAISON_PREVIEW_STORE.domainUrl}</span>
              </div>
              <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                Static Preview · No Login Required
              </span>
            </div>

            <button
              type="button"
              onClick={openStaticPreview}
              aria-label="Open Vespera Maison storefront preview"
              className="group aspect-[4/3] lg:aspect-auto lg:flex-1 w-full overflow-hidden bg-slate-200 relative text-left cursor-pointer"
            >
              <img
                src={STATIC_MAISON_PREVIEW_STORE.branding.heroBannerUrl}
                alt={`${STATIC_MAISON_PREVIEW_STORE.name} storefront preview`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 sm:p-6">
                <p className="text-xs font-medium text-white/80 mb-1">
                  {STATIC_MAISON_PREVIEW_STORE.branding.logoText}
                </p>
                <p className="text-lg sm:text-xl font-bold text-white leading-snug">
                  {STATIC_MAISON_PREVIEW_STORE.branding.heroTitle}
                </p>
              </div>
            </button>
          </div>

          {/* Details & Static Sample Items Column */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <p className="text-xs text-slate-500 mb-1">
                  Maison Editorial · Read-Only Showcase
                </p>
                <h3 className="text-xl font-bold text-slate-900">
                  {STATIC_MAISON_PREVIEW_STORE.name}
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {templateMeta.layoutSummary} Browse the full storefront without signing in—editing,
                  form submission, and checkout are turned off in preview mode.
                </p>
              </div>

              <div className="text-xs text-slate-500 border-t border-b border-slate-200 py-3">
                <span className="font-medium text-slate-700">Featured Capsules: </span>
                {templateMeta.recommendedCategories.join(' · ')}
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 mb-3">
                  Static Showcase Catalog
                </p>
                <div className="divide-y divide-slate-200/80 border border-slate-200/80 rounded-xl overflow-hidden">
                  {featuredSamples.map((item) => (
                    <div
                      key={item.id}
                      className="px-4 py-3 flex items-center justify-between gap-3 bg-white"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{item.name}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {item.category} · {item.variants.map((v) => v.label).join(' · ')}
                        </p>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <p className="text-sm font-semibold text-slate-900">
                          {formatCurrency(item.finalPrice, 'PHP')}
                        </p>
                        {item.discountPercent > 0 && (
                          <p className="text-xs text-slate-400 line-through">
                            {formatCurrency(item.basePrice, 'PHP')}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={openStaticPreview}
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <Eye className="w-4 h-4 shrink-0" />
                <span>Preview Storefront</span>
              </button>

              <button
                type="button"
                onClick={() => navigate({ name: 'login', mode: 'signup' })}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-slate-400 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <span>Create Store</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
