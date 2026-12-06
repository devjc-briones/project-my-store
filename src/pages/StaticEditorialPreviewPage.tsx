import { ArrowLeft, ArrowRight, Eye, Lock } from 'lucide-react';
import { useState } from 'react';
import {
  STATIC_MAISON_PREVIEW_PRODUCTS,
  STATIC_MAISON_PREVIEW_STORE,
} from '../data/staticMaisonPreviewStore';
import { ClothingEditorialProTemplate } from '../templates/pro/ClothingEditorialProTemplate';
import { StorefrontViewPage } from '../templates/templateTypes';
import { useStore } from '../context/StoreContext';

export function StaticEditorialPreviewPage() {
  const { route, state, navigate, pushToast } = useStore();
  const [hidePreviewBar, setHidePreviewBar] = useState(false);

  const activePage: StorefrontViewPage =
    route.name === 'template-preview' && route.view === 'products' ? 'products' : 'home';

  const notifyPreviewOnly = (actionLabel: string) => {
    pushToast({
      type: 'info',
      title: 'Template Preview Only',
      description: `${actionLabel} is disabled. This is a read-only preview of Maison Editorial.`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex flex-col">
        <ClothingEditorialProTemplate
          store={STATIC_MAISON_PREVIEW_STORE}
          products={STATIC_MAISON_PREVIEW_PRODUCTS}
          currency="PHP"
          cartCount={0}
          showSearchBar
          readOnlyPreview
          activePage={activePage}
          currentBuyer={null}
          onChangePage={(page) => {
            navigate({
              name: 'template-preview',
              view: page === 'products' ? 'products' : 'home',
            });
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenCart={() => notifyPreviewOnly('Cart & checkout')}
          onOpenTrackOrder={() => notifyPreviewOnly('Order tracking')}
          onOpenBuyerAuth={() => notifyPreviewOnly('Customer sign-in')}
          onOpenBuyerAccount={() => notifyPreviewOnly('Customer account')}
          onAddToCart={() => notifyPreviewOnly('Adding items and checkout')}
        />
      </div>

      {/* Read-Only Preview Notice Bar (No edit, manage, or checkout actions) */}
      {!hidePreviewBar ? (
        <div className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-4 z-40 bg-slate-900/95 backdrop-blur-md text-white border border-slate-700/80 rounded-2xl shadow-2xl px-3 sm:px-4 h-12 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="font-semibold text-slate-100 whitespace-nowrap">
              Preview Only
            </span>
            <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-300 truncate hidden sm:inline max-w-[230px]">
              Maison Editorial (Checkout &amp; editing disabled)
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setHidePreviewBar(true)}
              className="hidden md:inline-flex items-center px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
            >
              Hide
            </button>
            <button
              type="button"
              onClick={() =>
                navigate({
                  name: state.currentUser ? 'dashboard' : 'landing',
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>{state.currentUser ? 'Dashboard' : 'Back'}</span>
            </button>
            {!state.currentUser && (
              <button
                type="button"
                onClick={() => navigate({ name: 'login', mode: 'signup' })}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-lg whitespace-nowrap cursor-pointer"
              >
                <span>Create Store</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setHidePreviewBar(false)}
          className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-slate-900/90 hover:bg-slate-900 border border-slate-700 rounded-xl shadow-lg cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          Preview Info
        </button>
      )}
    </div>
  );
}
