import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronRight,
  Eye,
  Globe,
  Layers,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  User,
  X,
} from 'lucide-react';
import { TEMPLATE_SHOWCASE_MEDIA } from '../../data/templateVisuals';
import { formatCurrency } from '../../utils/pricing';
import {
  StorefrontProductPagination,
  TemplateAnnouncementBar,
} from '../TemplateChrome';
import {
  StorefrontTemplateProps,
  StorefrontViewPage,
  getDisplayProductsForTemplate,
  resolveThemeTokens,
  useStorefrontPage,
} from '../templateTypes';
import { Product } from '../../types/schema';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { usePagination } from '../../components/common/TablePagination';

const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface EditorialSurfacePalette {
  canvasBg: string;
  editorialSectionBg: string;
  marqueeBg: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  textPrimary: string;
  textMuted: string;
  footerBg: string;
  footerText: string;
  footerMuted: string;
  footerBorder: string;
}

export function ClothingEditorialProTemplate({
  store,
  products,
  currency = 'PHP',
  viewport = 'desktop',
  isPreview = false,
  readOnlyPreview = false,
  cartCount,
  showSearchBar = false,
  activePage: controlledPage,
  onChangePage,
  currentBuyer,
  hasSavedBuyerInfo = false,
  onOpenCart,
  onOpenTrackOrder,
  onOpenBuyerAuth,
  onOpenBuyerAccount,
  onSelectProduct,
  onAddToCart,
}: StorefrontTemplateProps) {
  const [currentPage, setCurrentPage] = useStorefrontPage(controlledPage, onChangePage);
  const prefersReduced = useReducedMotion();
  const baseTheme = resolveThemeTokens(store.branding, 'clothing-editorial-pro');
  const isMobile = viewport === 'mobile';

  // Enhance editorial-serif pairing with Cormorant Garamond from attached Atelier design
  // while faithfully preserving all other customizable FontPairing options.
  const headingFontFamily =
    store.branding.fontPairing === 'editorial-serif'
      ? "'Cormorant Garamond', 'Playfair Display', Georgia, serif"
      : baseTheme.headingFontFamily;
  const bodyFontFamily = baseTheme.bodyFontFamily;

  const theme = useMemo(
    () => ({
      ...baseTheme,
      headingFontFamily,
      bodyFontFamily,
    }),
    [baseTheme, headingFontFamily, bodyFontFamily]
  );

  const palette: EditorialSurfacePalette = useMemo(() => {
    if (theme.isDark) {
      return {
        canvasBg: '#121211',
        editorialSectionBg: '#1B1A18',
        marqueeBg: '#181715',
        cardBg: '#1A1918',
        subtleBg: '#23211E',
        borderColor: 'rgba(250, 249, 246, 0.12)',
        textPrimary: '#FAF9F6',
        textMuted: '#A8A49B',
        footerBg: '#0B0B0A',
        footerText: '#FAF9F6',
        footerMuted: 'rgba(250, 249, 246, 0.65)',
        footerBorder: 'rgba(250, 249, 246, 0.12)',
      };
    }
    if (theme.mode === 'cream') {
      return {
        canvasBg: '#FAF8F5',
        editorialSectionBg: '#EFECE4',
        marqueeBg: '#F3EFE8',
        cardBg: '#FFFFFF',
        subtleBg: '#F3EFE8',
        borderColor: '#E5DFD3',
        textPrimary: '#1C1917',
        textMuted: '#57534E',
        footerBg: '#1C1917',
        footerText: '#FAF8F5',
        footerMuted: 'rgba(250, 248, 245, 0.68)',
        footerBorder: 'rgba(250, 248, 245, 0.12)',
      };
    }
    return {
      canvasBg: '#FAF9F6',
      editorialSectionBg: '#EFECE4',
      marqueeBg: '#F3F0E8',
      cardBg: '#FFFFFF',
      subtleBg: '#F4F1EA',
      borderColor: 'rgba(20, 20, 19, 0.10)',
      textPrimary: '#141413',
      textMuted: '#57554F',
      footerBg: '#141413',
      footerText: '#FAF9F6',
      footerMuted: 'rgba(250, 249, 246, 0.66)',
      footerBorder: 'rgba(250, 249, 246, 0.12)',
    };
  }, [theme.isDark, theme.mode]);

  const buttonStyle = store.branding.buttonStyle ?? 'rounded';
  const cardRadiusClass =
    buttonStyle === 'sharp'
      ? 'rounded-none'
      : buttonStyle === 'pill'
      ? 'rounded-3xl'
      : 'rounded-2xl';
  const mediaRadiusClass =
    buttonStyle === 'sharp'
      ? 'rounded-none'
      : buttonStyle === 'pill'
      ? 'rounded-2xl'
      : 'rounded-xl';
  const controlRadiusClass = theme.buttonRadiusClass;
  const chipRadiusClass = theme.chipRadiusClass;

  const fallbackImg = TEMPLATE_SHOWCASE_MEDIA['clothing-editorial-pro'].imageUrl;
  const heroImg = store.branding.heroBannerUrl?.trim() || fallbackImg;
  const displayStoreName =
    store.branding.logoText?.trim() || store.name?.trim() || 'Maison Editorial';
  const heroTitle =
    store.branding.heroTitle?.trim() || 'Objects & Silhouettes Shaped by Time';
  const heroSubtitle = store.branding.heroSubtitle?.trim();
  const heroCtaLabel = store.branding.heroCtaLabel?.trim() || 'See All Products';
  const bioCopy =
    store.branding.bio?.trim() ||
    'Every silhouette and fabric is conceived alongside dedicated ateliers, celebrating breathable European flax, organic cottons, and small-batch finishes built to deepen with wear.';
  const domainLabel = store.slug ? store.domainUrl : 'mystore.com/vespera-maison';
  const hasAnnouncement = Boolean(
    store.branding.announcementEnabled && store.branding.announcementText.trim()
  );

  const displayItems = useMemo(
    () => getDisplayProductsForTemplate(store, products),
    [store, products]
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hoveredNavImage, setHoveredNavImage] = useState<string>(heroImg);
  const [heroImageError, setHeroImageError] = useState(false);

  useBodyScrollLock(isMenuOpen && !isPreview);

  useEffect(() => {
    setHeroImageError(false);
    setHoveredNavImage(heroImg);
  }, [heroImg]);

  // Scroll listener works seamlessly in both Live Storefront (window) and Customizer Preview (scroll container)
  useEffect(() => {
    const findScrollParent = (el: HTMLElement | null): HTMLElement | null => {
      let cur = el?.parentElement ?? null;
      while (cur) {
        const style = window.getComputedStyle(cur);
        if (/(auto|scroll)/.test(style.overflowY) && cur.scrollHeight > cur.clientHeight + 8) {
          return cur;
        }
        cur = cur.parentElement;
      }
      return null;
    };

    const scrollParent = isPreview ? findScrollParent(rootRef.current) : null;

    const updateScroll = () => {
      if (scrollParent) {
        const top = scrollParent.scrollTop;
        const max = scrollParent.scrollHeight - scrollParent.clientHeight;
        setIsScrolled(top > 36);
        setScrollProgress(max > 0 ? Math.min(100, Math.max(0, (top / max) * 100)) : 0);
      } else {
        const top = window.scrollY;
        const max = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        setIsScrolled(top > 40);
        setScrollProgress(max > 0 ? Math.min(100, Math.max(0, (top / max) * 100)) : 0);
      }
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    scrollParent?.addEventListener('scroll', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      scrollParent?.removeEventListener('scroll', updateScroll);
    };
  }, [isPreview, currentPage]);

  // Escape key closes drawer or preview quick-view modal cleanly
  const [previewQuickViewProduct, setPreviewQuickViewProduct] = useState<Product | null>(null);
  const [qvVariant, setQvVariant] = useState<string>('');

  useEffect(() => {
    if (!isMenuOpen && !previewQuickViewProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (previewQuickViewProduct) {
          setPreviewQuickViewProduct(null);
        } else if (isMenuOpen) {
          setIsMenuOpen(false);
          menuTriggerRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMenuOpen, previewQuickViewProduct]);

  const categories = useMemo(() => {
    const productCats = Array.from(new Set(displayItems.map((item) => item.product.category)));
    return ['All Capsules', ...productCats.slice(0, 4)];
  }, [displayItems]);

  const [activeCategory, setActiveCategory] = useState('All Capsules');
  const [searchQuery, setSearchQuery] = useState('');
  const [bagCount, setBagCount] = useState(0);
  const [cartBump, setCartBump] = useState(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [selectedSizeById, setSelectedSizeById] = useState<Record<string, string>>({});
  const [dispatchEmail, setDispatchEmail] = useState('');
  const [dispatchSubscribed, setDispatchSubscribed] = useState(false);
  const [dispatchPreviewNotice, setDispatchPreviewNotice] = useState(false);
  const bumpTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (bumpTimerRef.current) clearTimeout(bumpTimerRef.current);
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!categories.includes(activeCategory)) {
      setActiveCategory('All Capsules');
    }
  }, [categories, activeCategory]);

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return displayItems.filter((item) => {
      if (activeCategory !== 'All Capsules' && item.product.category !== activeCategory) {
        return false;
      }
      if (
        q &&
        !item.product.name.toLowerCase().includes(q) &&
        !item.product.description.toLowerCase().includes(q) &&
        !item.product.category.toLowerCase().includes(q) &&
        !item.product.sku.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [displayItems, activeCategory, searchQuery]);

  const pagination = usePagination(
    visibleItems,
    6,
    `${activeCategory}::${searchQuery}::${currentPage}`
  );
  const displayedItems =
    currentPage === 'products' ? pagination.paginatedItems : visibleItems.slice(0, 6);

  const effectiveCartCount = cartCount ?? bagCount;

  const scrollToTop = () => {
    if (isPreview) {
      let cur = rootRef.current?.parentElement ?? null;
      while (cur) {
        const style = window.getComputedStyle(cur);
        if (/(auto|scroll)/.test(style.overflowY) && cur.scrollHeight > cur.clientHeight + 8) {
          cur.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        cur = cur.parentElement;
      }
      rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateStorePage = (page: StorefrontViewPage) => {
    setIsMenuOpen(false);
    setCurrentPage(page);
    scrollToTop();
  };

  const handleAddPiece = (item: (typeof displayItems)[number], explicitVariant?: string) => {
    const chosenVariant =
      explicitVariant ??
      selectedSizeById[item.product.id] ??
      item.product.variants[0]?.label;
    if (readOnlyPreview) {
      onAddToCart?.(item.product, chosenVariant);
      return;
    }
    setBagCount((c) => c + 1);
    setCartBump(true);
    setRecentlyAddedId(item.product.id);
    if (bumpTimerRef.current) clearTimeout(bumpTimerRef.current);
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    bumpTimerRef.current = setTimeout(() => setCartBump(false), 450);
    addedTimerRef.current = setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === item.product.id ? null : prev));
    }, 1150);
    onAddToCart?.(item.product, chosenVariant);
  };

  const handleInspectProduct = (product: Product, chosenVariant?: string) => {
    if (onSelectProduct) {
      onSelectProduct(product, chosenVariant);
      return;
    }
    setQvVariant(chosenVariant || product.variants[0]?.label || '');
    setPreviewQuickViewProduct(product);
  };

  const useSolidNav = isScrolled || currentPage !== 'home';

  const marqueeItems = useMemo(() => {
    const base = [
      store.branding.announcementEnabled && store.branding.announcementText.trim()
        ? store.branding.announcementText.trim()
        : 'Numbered Small-Batch Atelier Editions',
      'Breathable European Flax & Merino',
      store.branding.address?.trim()
        ? `Showroom · ${store.branding.address.trim()}`
        : 'Insured Express Dispatch',
      '14-Day Fit & Exchange Guarantee',
    ];
    return base;
  }, [store.branding.announcementEnabled, store.branding.announcementText, store.branding.address]);

  const drawerEntries = useMemo(() => {
    const rawItems = [
      {
        label: 'Store Home',
        sub: `${displayStoreName} · Featured Capsule`,
        img: heroImg,
        onClick: () => navigateStorePage('home'),
      },
      {
        label: 'See All Products',
        sub: `Complete Archive — ${displayItems.length} ${
          displayItems.length === 1 ? 'Piece' : 'Pieces'
        }`,
        img: displayItems[0]?.product.imageUrl || heroImg,
        onClick: () => navigateStorePage('products'),
      },
      {
        label: 'Atelier Bag',
        sub: `${effectiveCartCount} ${effectiveCartCount === 1 ? 'Piece' : 'Pieces'} Selected`,
        img: displayItems[1]?.product.imageUrl || heroImg,
        onClick: () => {
          setIsMenuOpen(false);
          onOpenCart?.();
        },
      },
      ...(currentBuyer
        ? [
            {
              label: 'Track Order',
              sub: 'Live Dispatch & Studio Fulfilment',
              img: displayItems[2]?.product.imageUrl || heroImg,
              onClick: () => {
                setIsMenuOpen(false);
                onOpenTrackOrder?.();
              },
            },
            {
              label: 'Information Settings',
              sub: hasSavedBuyerInfo
                ? 'Saved Delivery Preferences'
                : 'Configure Default Checkout Details',
              img: heroImg,
              onClick: () => navigateStorePage('info-settings'),
            },
          ]
        : []),
      {
        label: currentBuyer ? `Account (${currentBuyer.name})` : 'Sign in / Sign up',
        sub: currentBuyer ? 'Client Profile & Order History' : 'Client Access & Saved Details',
        img: displayItems[0]?.product.imageUrl || heroImg,
        onClick: () => {
          setIsMenuOpen(false);
          if (currentBuyer) {
            onOpenBuyerAccount?.();
          } else {
            onOpenBuyerAuth?.();
          }
        },
      },
    ];
    return rawItems.map((entry, idx) => ({
      ...entry,
      index: String(idx + 1).padStart(2, '0'),
    }));
  }, [
    displayStoreName,
    heroImg,
    displayItems,
    effectiveCartCount,
    currentBuyer,
    hasSavedBuyerInfo,
    onOpenCart,
    onOpenTrackOrder,
    onOpenBuyerAccount,
    onOpenBuyerAuth,
  ]);

  const footerSocials = useMemo(() => {
    const { socialLinks } = store.branding;
    return [
      socialLinks.instagram?.trim()
        ? { label: 'Instagram', value: socialLinks.instagram.trim() }
        : null,
      socialLinks.facebook?.trim()
        ? { label: 'Facebook', value: socialLinks.facebook.trim() }
        : null,
      socialLinks.tiktok?.trim()
        ? { label: 'TikTok', value: socialLinks.tiktok.trim() }
        : null,
      socialLinks.website?.trim()
        ? { label: 'Website', value: socialLinks.website.trim() }
        : null,
    ].filter(Boolean) as Array<{ label: string; value: string }>;
  }, [store.branding]);

  const drawerOverlayClass = isPreview
    ? 'absolute top-0 inset-x-0 z-50 h-[min(640px,84dvh)]'
    : 'fixed inset-0 z-50';

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className="flex-1 min-h-full flex flex-col relative isolate antialiased overflow-x-clip"
        style={{
          backgroundColor: palette.canvasBg,
          color: palette.textPrimary,
          fontFamily: bodyFontFamily,
        }}
      >
        {/* ================================================================
            1. UNIFIED ANNOUNCEMENT BAR + SCROLL-REACTIVE HEADER STACK
               (Announcement bar sits cleanly ABOVE the header)
           ================================================================ */}
        <div
          className={`${
            isPreview ? 'sticky top-0 z-40 h-0 overflow-visible' : 'fixed top-0 inset-x-0 z-40'
          } w-full`}
        >
          {hasAnnouncement && <TemplateAnnouncementBar store={store} theme={theme} />}

          <header
            className="relative transition-all duration-500 ease-out"
            style={{
              backgroundColor: useSolidNav
                ? theme.isDark
                  ? 'rgba(18, 18, 17, 0.92)'
                  : 'rgba(250, 249, 246, 0.92)'
                : 'transparent',
              backdropFilter: useSolidNav ? 'blur(16px)' : undefined,
              WebkitBackdropFilter: useSolidNav ? 'blur(16px)' : undefined,
              color: useSolidNav ? palette.textPrimary : '#FFFFFF',
              boxShadow: useSolidNav
                ? theme.isDark
                  ? '0 1px 0 rgba(250, 249, 246, 0.10)'
                  : '0 1px 0 rgba(20, 20, 19, 0.08)'
                : 'none',
              backgroundImage: useSolidNav
                ? undefined
                : 'linear-gradient(to bottom, rgba(0,0,0,0.45), rgba(0,0,0,0))',
            }}
          >
            <div
              className={`max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-between gap-2 transition-all duration-500 ${
                useSolidNav ? 'py-2.5 sm:py-3.5' : 'py-3.5 sm:py-5'
              }`}
            >
              {/* Left Zone: Morphing Menu Trigger + Desktop Editorial Links */}
              <div className="flex items-center gap-5 min-w-0">
                <button
                  ref={menuTriggerRef}
                  type="button"
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                  aria-label={isMenuOpen ? 'Close Menu' : 'Open Menu'}
                  aria-expanded={isMenuOpen}
                  className="group inline-flex items-center gap-3 py-2 pr-2 focus:outline-none focus-visible:ring-2 cursor-pointer shrink-0"
                >
                  <span className="relative w-6 h-3.5 flex flex-col justify-between items-start pointer-events-none">
                    <span
                      className={`block h-[1.5px] bg-current transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isMenuOpen ? 'w-6 translate-y-[6px] rotate-45' : 'w-6 group-hover:w-4'
                      }`}
                    />
                    <span
                      className={`block h-[1.5px] bg-current transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isMenuOpen
                          ? 'w-6 -translate-y-[6.5px] -rotate-45'
                          : 'w-4 group-hover:w-6'
                      }`}
                    />
                  </span>
                  {!isMobile && (
                    <span className="hidden sm:inline-block text-[11px] uppercase tracking-[0.22em] font-medium">
                      Menu
                    </span>
                  )}
                </button>

                {!isMobile && (
                  <nav
                    aria-label="Primary Editorial Links"
                    className="hidden xl:flex items-center gap-6 text-[11px] uppercase tracking-[0.2em] font-medium"
                  >
                    <button
                      type="button"
                      onClick={() => navigateStorePage('products')}
                      className={`maison-nav-underline whitespace-nowrap cursor-pointer ${
                        currentPage === 'products' ? 'underline underline-offset-4' : ''
                      }`}
                    >
                      See All Products
                    </button>
                    {currentPage === 'home' && (
                      <a
                        href="#editorial-craft"
                        className="maison-nav-underline whitespace-nowrap"
                      >
                        Tailoring
                      </a>
                    )}
                    {currentBuyer && (
                      <button
                        type="button"
                        onClick={onOpenTrackOrder}
                        className="maison-nav-underline whitespace-nowrap cursor-pointer"
                      >
                        Track Order
                      </button>
                    )}
                  </nav>
                )}
              </div>

              {/* Center Zone: Customizable Brand Logo + Editorial Wordmark */}
              <button
                type="button"
                onClick={() => navigateStorePage('home')}
                className="flex items-center justify-center gap-2.5 min-w-0 py-0.5 cursor-pointer group focus:outline-none focus-visible:ring-2"
              >
                {store.branding.logoImageUrl && (
                  <span
                    className={`w-7 h-7 sm:w-8 sm:h-8 p-0.5 border flex items-center justify-center shrink-0 overflow-hidden transition-transform duration-300 group-hover:scale-105 ${chipRadiusClass}`}
                    style={{
                      backgroundColor: useSolidNav ? palette.subtleBg : 'rgba(255,255,255,0.16)',
                      borderColor: useSolidNav ? palette.borderColor : 'rgba(255,255,255,0.28)',
                    }}
                  >
                    <img
                      src={store.branding.logoImageUrl}
                      alt={`${displayStoreName} logo`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </span>
                )}
                <span
                  className={`uppercase font-medium tracking-[0.2em] sm:tracking-[0.26em] leading-snug py-0.5 truncate transition-all duration-500 ${
                    isMobile
                      ? 'text-sm max-w-[165px]'
                      : useSolidNav
                      ? 'text-lg sm:text-xl max-w-[280px]'
                      : 'text-xl sm:text-2xl max-w-[320px]'
                  }`}
                  style={{ fontFamily: headingFontFamily }}
                >
                  {displayStoreName}
                </span>
              </button>

              {/* Right Zone: Account + Bag Button */}
              <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
                {!isMobile && (
                  <button
                    type="button"
                    onClick={() =>
                      currentBuyer ? onOpenBuyerAccount?.() : onOpenBuyerAuth?.()
                    }
                    className="hidden md:inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] font-medium maison-nav-underline whitespace-nowrap cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 stroke-[1.75] shrink-0" />
                    <span className="max-w-[110px] truncate">
                      {currentBuyer ? currentBuyer.name : 'Sign In'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onOpenCart}
                  aria-label="Open Atelier Bag"
                  className={`inline-flex items-center gap-2 px-3 sm:px-4 min-h-[38px] text-[11px] uppercase tracking-[0.18em] font-medium border transition-all duration-300 whitespace-nowrap cursor-pointer ${controlRadiusClass}`}
                  style={
                    useSolidNav
                      ? {
                          backgroundColor: theme.primaryColor,
                          borderColor: theme.primaryColor,
                          color: theme.onPrimaryText,
                        }
                      : {
                          backgroundColor: 'rgba(255, 255, 255, 0.14)',
                          borderColor: 'rgba(255, 255, 255, 0.30)',
                          color: '#FFFFFF',
                          backdropFilter: 'blur(8px)',
                        }
                  }
                >
                  <ShoppingBag className="w-3.5 h-3.5 stroke-[1.75] shrink-0" />
                  {!isMobile && <span className="hidden sm:inline">Bag</span>}
                  <span
                    className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-semibold tabular-nums rounded-full ${
                      cartBump ? 'maison-badge-bump' : ''
                    }`}
                    style={
                      useSolidNav
                        ? {
                            backgroundColor: theme.onPrimaryText,
                            color: theme.primaryColor,
                          }
                        : {
                            backgroundColor: '#FFFFFF',
                            color: '#141413',
                          }
                    }
                  >
                    {effectiveCartCount}
                  </span>
                </button>
              </div>
            </div>

            {/* Live Scroll Progress Hairline */}
            <div
              aria-hidden="true"
              className={`absolute bottom-0 inset-x-0 h-[1.5px] origin-left transition-opacity duration-300 ${
                useSolidNav ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                backgroundColor: theme.primaryColor,
                transform: `scaleX(${scrollProgress / 100})`,
              }}
            />
          </header>

          {/* ================================================================
              2. STAGGERED FULLSCREEN / PREVIEW-BOUNDED MENU DRAWER
             ================================================================ */}
          <AnimatePresence>
            {isMenuOpen && (
              <motion.aside
                role="dialog"
                aria-modal="true"
                aria-label="Maison Editorial Navigation Menu"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.32, ease: CARD_EASE }}
                className={`${drawerOverlayClass} bg-[#121211] text-[#FAF9F6] flex flex-col overflow-y-auto overscroll-contain`}
              >
                <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-10 py-5 sm:py-6 flex-1 flex flex-col justify-between gap-6">
                  {/* Top Bar: Rotating Icon-Only Close Button + Wordmark + Bag Trigger */}
                  <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        menuTriggerRef.current?.focus();
                      }}
                      aria-label="Close Menu"
                      className={`w-10 h-10 border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:border-white/55 hover:rotate-90 transition-all duration-300 cursor-pointer shrink-0 ${
                        buttonStyle === 'sharp' ? 'rounded-none' : 'rounded-full'
                      }`}
                    >
                      <X className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateStorePage('home')}
                      className="text-base sm:text-xl tracking-[0.22em] uppercase truncate cursor-pointer"
                      style={{ fontFamily: headingFontFamily }}
                    >
                      {displayStoreName}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onOpenCart?.();
                      }}
                      className="text-[11px] uppercase tracking-[0.18em] text-white/75 hover:text-white transition-colors whitespace-nowrap cursor-pointer shrink-0"
                    >
                      Bag ({effectiveCartCount})
                    </button>
                  </div>

                  {/* Staggered Index Links + Hover-Reactive Editorial Preview */}
                  <div
                    className={`grid gap-8 items-center my-auto py-2 ${
                      isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
                    }`}
                  >
                    <nav className="lg:col-span-7 flex flex-col gap-3.5 sm:gap-5">
                      {drawerEntries.map((entry, idx) => (
                        <motion.button
                          key={entry.index}
                          type="button"
                          onMouseEnter={() => setHoveredNavImage(entry.img)}
                          onFocus={() => setHoveredNavImage(entry.img)}
                          onClick={entry.onClick}
                          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            delay: prefersReduced ? 0 : 0.05 + idx * 0.05,
                            duration: 0.42,
                            ease: CARD_EASE,
                          }}
                          className="group flex items-baseline gap-4 text-left py-1 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
                        >
                          <span className="text-xs font-mono text-white/40 group-hover:text-white transition-colors shrink-0">
                            /{entry.index}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`font-light tracking-tight group-hover:italic group-hover:translate-x-1.5 transition-all duration-300 ${
                                  isMobile
                                    ? 'text-2xl'
                                    : 'text-2xl sm:text-4xl lg:text-5xl'
                                }`}
                                style={{ fontFamily: headingFontFamily }}
                              >
                                {entry.label}
                              </span>
                              <ArrowUpRight className="w-5 h-5 opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-white/75 shrink-0" />
                            </div>
                            <p className="text-[11px] uppercase tracking-[0.18em] text-white/45 mt-0.5 truncate">
                              {entry.sub}
                            </p>
                          </div>
                        </motion.button>
                      ))}
                    </nav>

                    {!isMobile && (
                      <div className="hidden lg:block lg:col-span-5">
                        <div
                          className={`relative aspect-[4/5] max-h-[440px] w-full overflow-hidden border border-white/15 bg-white/5 ${mediaRadiusClass}`}
                        >
                          <img
                            src={hoveredNavImage}
                            alt={`${displayStoreName} lookbook preview`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-all duration-700 ease-out scale-[1.03]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                          <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.18em] text-white/85">
                            <span className="truncate">
                              {store.branding.address?.trim() || displayStoreName}
                            </span>
                            <span className="shrink-0">Archive</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Drawer Footer Metadata */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-white/10 pt-4 text-[11px] uppercase tracking-[0.18em] text-white/50 shrink-0">
                    <span className="truncate">
                      {store.branding.address?.trim() || 'Private Atelier & Insured Courier'}
                    </span>
                    <span className="font-mono truncate">{domainLabel}</span>
                  </div>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* ================================================================
              PREVIEW-ONLY QUICK VIEW MODAL FALLBACK
              (Anchored inside top sticky stack so opening adds zero scroll height)
             ================================================================ */}
          <AnimatePresence>
            {previewQuickViewProduct && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setPreviewQuickViewProduct(null)}
                className={`${drawerOverlayClass} bg-black/60 backdrop-blur-sm flex items-center justify-center p-4`}
              >
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.25, ease: CARD_EASE }}
                  onClick={(e) => e.stopPropagation()}
                  className={`relative w-full max-w-3xl border shadow-2xl grid grid-cols-1 md:grid-cols-2 max-h-[82vh] overflow-y-auto ${cardRadiusClass}`}
                  style={{
                    backgroundColor: palette.cardBg,
                    borderColor: palette.borderColor,
                    color: palette.textPrimary,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setPreviewQuickViewProduct(null)}
                    aria-label="Close product preview"
                    className={`absolute top-3.5 right-3.5 z-20 w-9 h-9 border flex items-center justify-center transition-all cursor-pointer ${
                      buttonStyle === 'sharp' ? 'rounded-none' : 'rounded-full'
                    }`}
                    style={{
                      backgroundColor: palette.cardBg,
                      borderColor: palette.borderColor,
                      color: palette.textPrimary,
                    }}
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div
                    className="aspect-[4/5] md:aspect-auto overflow-hidden"
                    style={{ backgroundColor: palette.subtleBg }}
                  >
                    <img
                      src={previewQuickViewProduct.imageUrl || fallbackImg}
                      alt={previewQuickViewProduct.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
                    <div className="space-y-3">
                      <span
                        className="text-[11px] uppercase tracking-[0.2em]"
                        style={{ color: palette.textMuted }}
                      >
                        {previewQuickViewProduct.category}
                      </span>
                      <h3
                        className="text-2xl sm:text-3xl font-normal"
                        style={{ fontFamily: headingFontFamily }}
                      >
                        {previewQuickViewProduct.name}
                      </h3>
                      <p className="text-lg font-medium tabular-nums">
                        {formatCurrency(previewQuickViewProduct.finalPrice, currency)}
                      </p>
                      <p
                        className="text-sm font-light leading-relaxed"
                        style={{ color: palette.textMuted }}
                      >
                        {previewQuickViewProduct.description}
                      </p>

                      {previewQuickViewProduct.variants.length > 0 && (
                        <div className="pt-2">
                          <span
                            className="text-[11px] uppercase tracking-[0.18em] block mb-2"
                            style={{ color: palette.textMuted }}
                          >
                            Select Option
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {previewQuickViewProduct.variants.map((v) => {
                              const active = qvVariant === v.label;
                              return (
                                <button
                                  key={v.id}
                                  type="button"
                                  onClick={() => setQvVariant(v.label)}
                                  className={`px-3.5 py-2 text-xs font-medium border cursor-pointer transition-colors ${chipRadiusClass}`}
                                  style={
                                    active
                                      ? {
                                          backgroundColor: theme.primaryColor,
                                          borderColor: theme.primaryColor,
                                          color: theme.onPrimaryText,
                                        }
                                      : {
                                          backgroundColor: palette.subtleBg,
                                          borderColor: palette.borderColor,
                                          color: palette.textPrimary,
                                        }
                                  }
                                >
                                  {v.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (readOnlyPreview) {
                          onOpenCart?.();
                          return;
                        }
                        const matchedItem = displayItems.find(
                          (i) => i.product.id === previewQuickViewProduct.id
                        );
                        if (matchedItem) {
                          handleAddPiece(matchedItem, qvVariant);
                        }
                        setPreviewQuickViewProduct(null);
                      }}
                      className={`w-full py-3.5 px-6 text-xs uppercase tracking-[0.2em] font-semibold cursor-pointer transition-opacity ${
                        readOnlyPreview ? 'opacity-65 hover:opacity-80' : 'hover:opacity-90'
                      } ${controlRadiusClass}`}
                      style={{
                        backgroundColor: theme.primaryColor,
                        color: theme.onPrimaryText,
                      }}
                    >
                      {readOnlyPreview ? (
                        'Checkout Disabled · Preview Only'
                      ) : (
                        <>
                          Add to Bag &mdash;{' '}
                          {formatCurrency(previewQuickViewProduct.finalPrice, currency)}
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ================================================================
            VIEW A: DEDICATED "SEE ALL PRODUCTS" ARCHIVE PAGE
           ================================================================ */}
        {currentPage === 'products' && (
          <motion.main
            key="maison-products-view"
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, ease: CARD_EASE }}
            className={`flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pb-20 ${
              hasAnnouncement
                ? 'pt-[112px] sm:pt-[124px]'
                : 'pt-[80px] sm:pt-[92px]'
            }`}
          >
            {/* Top Breadcrumb & Back Home */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b"
              style={{ borderColor: palette.borderColor }}
            >
              <button
                type="button"
                onClick={() => navigateStorePage('home')}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-medium hover:opacity-75 transition-opacity cursor-pointer"
                style={{ color: theme.accentTextColor }}
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Back to {displayStoreName}</span>
              </button>

              <p
                className="text-[11px] uppercase tracking-[0.2em]"
                style={{ color: palette.textMuted }}
              >
                Home / Archive /{' '}
                <span className="font-semibold" style={{ color: palette.textPrimary }}>
                  All Products
                </span>
              </p>
            </div>

            {/* Catalog Hero Heading */}
            <div className="py-8 sm:py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <p
                  className="text-[11px] uppercase tracking-[0.26em] font-medium mb-2.5"
                  style={{ color: theme.accentTextColor }}
                >
                  Complete Season Archive
                </p>
                <h1
                  className={`font-light leading-[0.98] tracking-tight text-balance ${
                    isMobile ? 'text-4xl' : 'text-4xl sm:text-6xl'
                  }`}
                  style={{ fontFamily: headingFontFamily, color: palette.textPrimary }}
                >
                  All <span className="italic font-normal">Pieces</span>
                </h1>
              </div>

              <p
                className="max-w-md text-sm font-light leading-relaxed"
                style={{ color: palette.textMuted }}
              >
                {bioCopy}
              </p>
            </div>

            {/* Search Input + Category Filter Row */}
            {displayItems.length > 0 && (
              <div
                className="space-y-4 pb-6 mb-8 border-b"
                style={{ borderColor: palette.borderColor }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                  <div className="relative flex-1 max-w-xl">
                    <Search
                      className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                      style={{ color: palette.textMuted }}
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search pieces, materials, or categories..."
                      aria-label="Search products"
                      className={`w-full min-h-[44px] pl-11 pr-10 py-2.5 text-sm border focus:outline-none focus:ring-2 transition-colors ${controlRadiusClass}`}
                      style={{
                        backgroundColor: palette.subtleBg,
                        borderColor: palette.borderColor,
                        color: palette.textPrimary,
                      }}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center hover:opacity-75 cursor-pointer"
                        style={{ color: palette.textMuted }}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <p
                    className="text-[11px] uppercase tracking-[0.18em] tabular-nums shrink-0"
                    style={{ color: palette.textMuted }}
                  >
                    {visibleItems.length}{' '}
                    {visibleItems.length === 1 ? 'piece available' : 'pieces available'}
                  </p>
                </div>

                {/* Interactive Category Filter Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  {categories.map((cat) => {
                    const active = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setActiveCategory(cat)}
                        className={`px-4 py-2 text-[11px] uppercase tracking-[0.16em] font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-all ${controlRadiusClass}`}
                        style={
                          active
                            ? {
                                backgroundColor: theme.primaryColor,
                                borderColor: theme.primaryColor,
                                color: theme.onPrimaryText,
                              }
                            : {
                                backgroundColor: palette.cardBg,
                                borderColor: palette.borderColor,
                                color: palette.textMuted,
                              }
                        }
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Products Archive Grid */}
            {renderEditorialProductGrid({
              displayItemsCount: displayItems.length,
              visibleItems,
              displayedItems,
              isMobile,
              currency,
              fallbackImg,
              palette,
              theme,
              headingFontFamily,
              cardRadiusClass,
              mediaRadiusClass,
              controlRadiusClass,
              chipRadiusClass,
              prefersReduced: Boolean(prefersReduced),
              selectedSizeById,
              recentlyAddedId,
              onSelectSize: (productId, size) =>
                setSelectedSizeById((prev) => ({ ...prev, [productId]: size })),
              onResetFilters: () => {
                setActiveCategory('All Capsules');
                setSearchQuery('');
              },
              onInspectProduct: handleInspectProduct,
              onAddPiece: handleAddPiece,
            })}

            {visibleItems.length > 0 && (
              <div className="mt-10">
                <StorefrontProductPagination
                  theme={theme}
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  totalItems={pagination.totalItems}
                  startItem={pagination.startItem}
                  endItem={pagination.endItem}
                  canPrev={pagination.canPrev}
                  canNext={pagination.canNext}
                  onPrev={() => {
                    pagination.goPrev();
                    scrollToTop();
                  }}
                  onNext={() => {
                    pagination.goNext();
                    scrollToTop();
                  }}
                />
              </div>
            )}
          </motion.main>
        )}

        {/* ================================================================
            VIEW B: EDITORIAL HOMEPAGE
           ================================================================ */}
        {currentPage === 'home' && (
          <main className="flex-1 flex flex-col">
            {/* 3. FULL-BLEED EDITORIAL HERO SECTION */}
            <section
              className={`relative w-full overflow-hidden bg-[#181715] text-white flex flex-col justify-end ${
                isPreview
                  ? isMobile
                    ? 'min-h-[540px]'
                    : 'min-h-[580px]'
                  : 'min-h-[580px] h-[100svh] max-h-[880px]'
              }`}
            >
              {!heroImageError ? (
                <img
                  src={heroImg}
                  alt={heroTitle}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImageError(true)}
                  className="absolute inset-0 w-full h-full object-cover opacity-85 maison-hero-zoom"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at 30% 25%, #3f3d38 0%, #1d1c19 55%, #121211 100%)',
                  }}
                />
              )}

              {/* Measured Multi-Stop Scrim for Guaranteed WCAG AA Legibility */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-black/80"
              />

              <div
                className={`relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-10 pb-10 sm:pb-16 ${
                  hasAnnouncement ? 'pt-32 sm:pt-36' : 'pt-24 sm:pt-32'
                }`}
              >
                <div className="max-w-3xl">
                  <div className="maison-text-rise-1 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-white/85 mb-4 sm:mb-5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {store.name?.trim() || displayStoreName} &middot; Curated Capsule
                    </span>
                  </div>

                  <h1
                    className={`maison-text-rise-2 font-light leading-[0.96] tracking-tight text-balance ${
                      isMobile ? 'text-[2.35rem]' : 'text-4xl sm:text-6xl lg:text-7xl'
                    }`}
                    style={{ fontFamily: headingFontFamily }}
                  >
                    {heroTitle}
                  </h1>

                  {heroSubtitle && (
                    <p className="maison-text-rise-3 mt-4 sm:mt-6 max-w-xl text-sm sm:text-base text-white/82 font-light leading-relaxed">
                      {heroSubtitle}
                    </p>
                  )}

                  <div className="maison-text-rise-3 mt-7 sm:mt-9 flex flex-wrap items-center gap-3.5">
                    <a
                      href="#editorial-lookbook"
                      className={`group inline-flex items-center gap-2.5 min-h-[44px] px-6 sm:px-7 py-3 text-xs uppercase tracking-[0.2em] font-semibold transition-all duration-300 whitespace-nowrap ${controlRadiusClass}`}
                      style={{
                        backgroundColor: theme.primaryColor,
                        color: theme.onPrimaryText,
                      }}
                    >
                      <span>{heroCtaLabel}</span>
                      <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => navigateStorePage('products')}
                      className={`inline-flex items-center gap-2 min-h-[44px] px-6 py-3 border border-white/35 bg-white/10 backdrop-blur-sm text-white text-xs uppercase tracking-[0.2em] font-medium hover:bg-white/20 transition-all duration-300 cursor-pointer whitespace-nowrap ${controlRadiusClass}`}
                    >
                      <span>See All {displayItems.length} Pieces</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 4. INFINITE SEAMLESS CRAFT TICKER */}
            <div
              className="border-y py-3.5 overflow-hidden select-none"
              style={{
                backgroundColor: palette.marqueeBg,
                borderColor: palette.borderColor,
                color: palette.textMuted,
              }}
            >
              <div className="maison-marquee-track flex items-center gap-10 text-[11px] uppercase tracking-[0.24em] font-medium">
                {[0, 1].map((loopIdx) => (
                  <div
                    key={loopIdx}
                    aria-hidden={loopIdx > 0 ? true : undefined}
                    className="flex items-center gap-10 shrink-0 pr-10"
                  >
                    {marqueeItems.map((itemText, itemIdx) => (
                      <React.Fragment key={`${loopIdx}-${itemIdx}`}>
                        <span className="whitespace-nowrap">{itemText}</span>
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: theme.accentTextColor, opacity: 0.45 }}
                        />
                      </React.Fragment>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* 5. CURATED FEATURED OBJECTS / GARMENTS GRID */}
            <section
              id="editorial-lookbook"
              className="max-w-[1440px] w-full mx-auto px-4 sm:px-10 py-14 sm:py-24"
            >
              <div
                className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b"
                style={{ borderColor: palette.borderColor }}
              >
                <div>
                  <span
                    className="text-[11px] uppercase tracking-[0.26em] font-medium block mb-2.5"
                    style={{ color: theme.accentTextColor }}
                  >
                    Curated Archive
                  </span>
                  <h2
                    className={`font-light tracking-tight ${
                      isMobile ? 'text-3xl' : 'text-3xl sm:text-5xl'
                    }`}
                    style={{ fontFamily: headingFontFamily, color: palette.textPrimary }}
                  >
                    Featured Pieces
                  </h2>
                </div>

                {displayItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => navigateStorePage('products')}
                    className="group self-start sm:self-end inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-medium maison-nav-underline cursor-pointer"
                    style={{ color: palette.textPrimary }}
                  >
                    <span>See All {displayItems.length} Products</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                )}
              </div>

              {/* Category Filter Bar + Optional Live Search */}
              {displayItems.length > 0 && (
                <div
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-5 mb-8 border-b"
                  style={{ borderColor: palette.borderColor }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {categories.map((cat) => {
                      const active = activeCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setActiveCategory(cat)}
                          className={`relative px-4 py-2 text-[11px] uppercase tracking-[0.16em] font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${controlRadiusClass}`}
                          style={
                            active
                              ? {
                                  backgroundColor: theme.primaryColor,
                                  borderColor: theme.primaryColor,
                                  color: theme.onPrimaryText,
                                }
                              : {
                                  backgroundColor: palette.cardBg,
                                  borderColor: palette.borderColor,
                                  color: palette.textMuted,
                                }
                          }
                        >
                          {active && !prefersReduced && (
                            <motion.span
                              layoutId="maison-home-cat-bg"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className={`absolute inset-0 z-0 ${controlRadiusClass}`}
                              style={{ backgroundColor: theme.primaryColor }}
                            />
                          )}
                          <span className="relative z-10">{cat}</span>
                        </button>
                      );
                    })}
                  </div>

                  {showSearchBar && (
                    <div className="relative w-full sm:w-64 shrink-0">
                      <Search
                        className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: palette.textMuted }}
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search garments, fabrics..."
                        aria-label="Search garments"
                        className={`w-full min-h-[40px] pl-9 pr-3 py-1.5 text-xs border focus:outline-none focus:ring-2 ${controlRadiusClass}`}
                        style={{
                          backgroundColor: palette.cardBg,
                          borderColor: palette.borderColor,
                          color: palette.textPrimary,
                        }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Product Cards */}
              {renderEditorialProductGrid({
                displayItemsCount: displayItems.length,
                visibleItems,
                displayedItems,
                isMobile,
                currency,
                fallbackImg,
                palette,
                theme,
                headingFontFamily,
                cardRadiusClass,
                mediaRadiusClass,
                controlRadiusClass,
                chipRadiusClass,
                prefersReduced: Boolean(prefersReduced),
                selectedSizeById,
                recentlyAddedId,
                onSelectSize: (productId, size) =>
                  setSelectedSizeById((prev) => ({ ...prev, [productId]: size })),
                onResetFilters: () => {
                  setActiveCategory('All Capsules');
                  setSearchQuery('');
                },
                onInspectProduct: handleInspectProduct,
                onAddPiece: handleAddPiece,
              })}

              {displayItems.length > 0 && (
                <div className="mt-12 text-center">
                  <button
                    type="button"
                    onClick={() => navigateStorePage('products')}
                    className={`group inline-flex items-center gap-3 min-h-[46px] px-8 py-3.5 border text-xs uppercase tracking-[0.2em] font-semibold transition-all duration-300 cursor-pointer ${controlRadiusClass}`}
                    style={{
                      borderColor: theme.isDark ? palette.borderColor : theme.primaryColor,
                      color: palette.textPrimary,
                      backgroundColor: 'transparent',
                    }}
                  >
                    <span>See All Products ({displayItems.length})</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              )}
            </section>

            {/* 6. ASYMMETRIC EDITORIAL STORYTELLING SECTION (CUSTOMIZABLE BIO) */}
            <section
              id="editorial-craft"
              className="py-16 sm:py-28 border-y"
              style={{
                backgroundColor: palette.editorialSectionBg,
                borderColor: palette.borderColor,
              }}
            >
              <div
                className={`max-w-[1440px] mx-auto px-4 sm:px-10 grid gap-10 lg:gap-16 items-center ${
                  isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
                }`}
              >
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.7, ease: CARD_EASE }}
                  className="lg:col-span-6"
                >
                  <div
                    className={`relative aspect-[4/5] overflow-hidden border shadow-xl ${mediaRadiusClass}`}
                    style={{
                      backgroundColor: palette.subtleBg,
                      borderColor: palette.borderColor,
                    }}
                  >
                    {!heroImageError ? (
                      <img
                        src={heroImg}
                        alt={`${displayStoreName} atelier lookbook`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-8">
                        <Layers className="w-10 h-10 opacity-40" />
                      </div>
                    )}
                    <div
                      className={`absolute bottom-4 left-4 right-4 sm:right-auto max-w-xs px-4 py-2 backdrop-blur-md text-[11px] uppercase tracking-[0.18em] font-medium truncate ${chipRadiusClass}`}
                      style={{
                        backgroundColor: theme.isDark
                          ? 'rgba(18, 18, 17, 0.86)'
                          : 'rgba(250, 249, 246, 0.92)',
                        color: palette.textPrimary,
                      }}
                    >
                      {store.branding.address?.trim() || `${displayStoreName} Studio`}
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.7, delay: 0.08, ease: CARD_EASE }}
                  className="lg:col-span-6 space-y-6"
                >
                  <span
                    className="text-[11px] uppercase tracking-[0.26em] font-medium block"
                    style={{ color: theme.accentTextColor }}
                  >
                    Material Philosophy
                  </span>

                  <h2
                    className={`font-light leading-[1.04] text-balance ${
                      isMobile ? 'text-3xl' : 'text-3xl sm:text-5xl'
                    }`}
                    style={{ fontFamily: headingFontFamily, color: palette.textPrimary }}
                  >
                    Honest Materials That{' '}
                    <span className="italic font-normal">Acquire Soul</span> With Age
                  </h2>

                  <p
                    className="text-sm sm:text-base leading-relaxed font-light max-w-xl"
                    style={{ color: palette.textMuted }}
                  >
                    {bioCopy}
                  </p>

                  <div
                    className="grid grid-cols-3 gap-4 sm:gap-6 pt-5 border-t max-w-lg tabular-nums"
                    style={{ borderColor: palette.borderColor }}
                  >
                    <div>
                      <p
                        className="text-2xl sm:text-4xl font-normal"
                        style={{ fontFamily: headingFontFamily, color: palette.textPrimary }}
                      >
                        100%
                      </p>
                      <p
                        className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] mt-1"
                        style={{ color: palette.textMuted }}
                      >
                        Natural Fibers
                      </p>
                    </div>
                    <div>
                      <p
                        className="text-2xl sm:text-4xl font-normal"
                        style={{ fontFamily: headingFontFamily, color: palette.textPrimary }}
                      >
                        {displayItems.length}
                      </p>
                      <p
                        className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] mt-1"
                        style={{ color: palette.textMuted }}
                      >
                        Archive Pieces
                      </p>
                    </div>
                    <div>
                      <p
                        className="text-2xl sm:text-4xl font-normal"
                        style={{ fontFamily: headingFontFamily, color: palette.textPrimary }}
                      >
                        14d
                      </p>
                      <p
                        className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] mt-1"
                        style={{ color: palette.textMuted }}
                      >
                        Fit Exchange
                      </p>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => navigateStorePage('products')}
                      className={`group inline-flex items-center gap-3 min-h-[46px] px-7 py-3.5 text-xs uppercase tracking-[0.2em] font-semibold transition-all cursor-pointer ${controlRadiusClass}`}
                      style={{
                        backgroundColor: theme.primaryColor,
                        color: theme.onPrimaryText,
                      }}
                    >
                      <span>Explore Complete Archive</span>
                      <ChevronRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* 7. ATELIER CRAFT & COMMITMENTS STRIP */}
            <section className="max-w-[1440px] w-full mx-auto px-4 sm:px-10 py-14 sm:py-20">
              <div
                className={`grid gap-6 ${
                  isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
                }`}
              >
                {[
                  {
                    icon: Globe,
                    title: 'Carbon-Neutral Courier',
                    desc: 'Plastic-free archival packaging delivered via insured local and express dispatch.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Provenance & Craft',
                    desc: 'Numbered seasonal batches produced with traceable natural flax, stone, and merino.',
                  },
                  {
                    icon: Truck,
                    title: '14-Day Fit Guarantee',
                    desc: 'Experience silhouettes in your own light with complimentary size exchanges.',
                  },
                ].map((pillar, idx) => {
                  const IconComp = pillar.icon;
                  return (
                    <motion.div
                      key={pillar.title}
                      initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.55,
                        delay: prefersReduced ? 0 : idx * 0.08,
                        ease: CARD_EASE,
                      }}
                      className={`p-6 sm:p-8 border ${cardRadiusClass}`}
                      style={{
                        backgroundColor: palette.subtleBg,
                        borderColor: palette.borderColor,
                      }}
                    >
                      <IconComp
                        className="w-6 h-6 stroke-[1.5] mb-4"
                        style={{ color: theme.accentTextColor }}
                      />
                      <h3
                        className="text-xl sm:text-2xl font-medium mb-2"
                        style={{ fontFamily: headingFontFamily, color: palette.textPrimary }}
                      >
                        {pillar.title}
                      </h3>
                      <p
                        className="text-xs sm:text-sm leading-relaxed font-light"
                        style={{ color: palette.textMuted }}
                      >
                        {pillar.desc}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          </main>
        )}

        {/* ================================================================
            8. ARCHITECTURAL EDITORIAL FOOTER (100% CUSTOMIZABLE DETAILS)
           ================================================================ */}
        <footer
          className="pt-16 pb-10 px-4 sm:px-10 mt-auto border-t"
          style={{
            backgroundColor: palette.footerBg,
            color: palette.footerText,
            borderColor: palette.footerBorder,
          }}
        >
          <div className="max-w-[1440px] mx-auto">
            <div
              className={`grid gap-10 pb-12 border-b ${
                isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
              }`}
              style={{ borderColor: palette.footerBorder }}
            >
              {/* Brand Column + Studio Dispatch Form */}
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center gap-3">
                  {store.branding.logoImageUrl && (
                    <img
                      src={store.branding.logoImageUrl}
                      alt={`${displayStoreName} logo`}
                      referrerPolicy="no-referrer"
                      className={`w-9 h-9 object-contain p-0.5 bg-white/10 border border-white/15 shrink-0 ${chipRadiusClass}`}
                    />
                  )}
                  <span
                    className="text-2xl sm:text-3xl tracking-[0.22em] uppercase"
                    style={{ fontFamily: headingFontFamily }}
                  >
                    {displayStoreName}
                  </span>
                </div>

                <p
                  className="text-xs sm:text-sm font-light max-w-sm leading-relaxed"
                  style={{ color: palette.footerMuted }}
                >
                  {bioCopy}
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (readOnlyPreview) {
                      setDispatchPreviewNotice(true);
                      return;
                    }
                    if (!dispatchEmail.trim()) return;
                    setDispatchSubscribed(true);
                    setDispatchEmail('');
                  }}
                  className="flex items-center max-w-md border-b border-white/30 pb-2 focus-within:border-white transition-colors"
                >
                  <input
                    type="email"
                    required={!readOnlyPreview}
                    value={dispatchEmail}
                    onChange={(e) => {
                      setDispatchEmail(e.target.value);
                      if (dispatchSubscribed) setDispatchSubscribed(false);
                      if (dispatchPreviewNotice) setDispatchPreviewNotice(false);
                    }}
                    placeholder={
                      readOnlyPreview
                        ? 'Preview only — forms disabled'
                        : 'Private capsule dispatch email'
                    }
                    aria-label="Private capsule dispatch email"
                    className="w-full bg-transparent text-sm text-white placeholder:text-white/45 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="text-xs uppercase tracking-[0.2em] font-medium text-white hover:opacity-75 transition-opacity pl-4 shrink-0 cursor-pointer"
                  >
                    Join
                  </button>
                </form>

                {dispatchPreviewNotice && (
                  <p className="text-xs text-amber-300">
                    Template preview only — form submissions and checkout are disabled.
                  </p>
                )}

                {dispatchSubscribed && (
                  <p className="text-xs text-emerald-300 flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>Subscribed to {displayStoreName} seasonal releases.</span>
                  </p>
                )}
              </div>

              {/* Navigation, Contact & Social Columns */}
              <div
                className={`lg:col-span-7 grid gap-8 text-xs ${
                  isMobile ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'
                }`}
              >
                <div className="space-y-3">
                  <p className="uppercase tracking-[0.22em] text-white/45 font-semibold">
                    Navigation
                  </p>
                  <ul className="space-y-2.5" style={{ color: palette.footerMuted }}>
                    <li>
                      <button
                        type="button"
                        onClick={() => navigateStorePage('products')}
                        className="hover:text-white transition-colors cursor-pointer"
                      >
                        See All Products
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={onOpenCart}
                        className="hover:text-white transition-colors cursor-pointer"
                      >
                        Atelier Bag ({effectiveCartCount})
                      </button>
                    </li>
                    {currentBuyer && (
                      <li>
                        <button
                          type="button"
                          onClick={onOpenTrackOrder}
                          className="hover:text-white transition-colors cursor-pointer"
                        >
                          Track Order
                        </button>
                      </li>
                    )}
                    <li>
                      <button
                        type="button"
                        onClick={() =>
                          currentBuyer ? onOpenBuyerAccount?.() : onOpenBuyerAuth?.()
                        }
                        className="hover:text-white transition-colors cursor-pointer"
                      >
                        {currentBuyer ? `Account (${currentBuyer.name})` : 'Sign in / Sign up'}
                      </button>
                    </li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <p className="uppercase tracking-[0.22em] text-white/45 font-semibold">
                    Visit &amp; Contact
                  </p>
                  <div className="space-y-2.5" style={{ color: palette.footerMuted }}>
                    {store.branding.address?.trim() ? (
                      <p className="flex items-start gap-2 leading-relaxed">
                        <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <span>{store.branding.address.trim()}</span>
                      </p>
                    ) : (
                      <p>Studio address configurable in Store Customizer.</p>
                    )}
                    {store.branding.contactNumber?.trim() && (
                      <p className="flex items-center gap-2 tabular-nums">
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        <span>{store.branding.contactNumber.trim()}</span>
                      </p>
                    )}
                    <p className="font-mono text-[11px] opacity-75 truncate">{domainLabel}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="uppercase tracking-[0.22em] text-white/45 font-semibold">
                    Follow Maison
                  </p>
                  {footerSocials.length > 0 ? (
                    <ul className="space-y-2" style={{ color: palette.footerMuted }}>
                      {footerSocials.map((soc) => (
                        <li key={soc.label} className="flex items-center gap-2">
                          <span className="font-medium text-white">{soc.label}:</span>
                          <span className="truncate">{soc.value}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ color: palette.footerMuted }}>
                      Add social links inside Contact &amp; Links.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div
              className="pt-7 flex flex-wrap items-center justify-between gap-4 text-[11px] uppercase tracking-[0.18em]"
              style={{ color: palette.footerMuted }}
            >
              <p>
                &copy; {new Date().getFullYear()} {displayStoreName}. Powered by mystore
              </p>
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <span>Back to Top</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </footer>

      </div>
    </MotionConfig>
  );
}

interface RenderProductGridArgs {
  displayItemsCount: number;
  visibleItems: ReturnType<typeof getDisplayProductsForTemplate>;
  displayedItems: ReturnType<typeof getDisplayProductsForTemplate>;
  isMobile: boolean;
  currency: StorefrontTemplateProps['currency'];
  fallbackImg: string;
  palette: EditorialSurfacePalette;
  theme: ReturnType<typeof resolveThemeTokens>;
  headingFontFamily: string;
  cardRadiusClass: string;
  mediaRadiusClass: string;
  controlRadiusClass: string;
  chipRadiusClass: string;
  prefersReduced: boolean;
  selectedSizeById: Record<string, string>;
  recentlyAddedId: string | null;
  onSelectSize: (productId: string, size: string) => void;
  onResetFilters: () => void;
  onInspectProduct: (product: Product, chosenVariant?: string) => void;
  onAddPiece: (item: ReturnType<typeof getDisplayProductsForTemplate>[number]) => void;
}

function renderEditorialProductGrid({
  displayItemsCount,
  visibleItems,
  displayedItems,
  isMobile,
  currency = 'PHP',
  fallbackImg,
  palette,
  theme,
  headingFontFamily,
  cardRadiusClass,
  mediaRadiusClass,
  controlRadiusClass,
  chipRadiusClass,
  prefersReduced,
  selectedSizeById,
  recentlyAddedId,
  onSelectSize,
  onResetFilters,
  onInspectProduct,
  onAddPiece,
}: RenderProductGridArgs) {
  if (displayItemsCount === 0) {
    return (
      <div
        className={`border p-10 text-center space-y-2 ${cardRadiusClass}`}
        style={{ backgroundColor: palette.cardBg, borderColor: palette.borderColor }}
      >
        <p className="text-base font-medium" style={{ fontFamily: headingFontFamily }}>
          No pieces published yet.
        </p>
        <p className="text-xs" style={{ color: palette.textMuted }}>
          Products added to this storefront will appear in your editorial archive.
        </p>
      </div>
    );
  }

  if (visibleItems.length === 0) {
    return (
      <div
        className={`border p-12 text-center space-y-3 ${cardRadiusClass}`}
        style={{ backgroundColor: palette.cardBg, borderColor: palette.borderColor }}
      >
        <p className="text-xl font-normal" style={{ fontFamily: headingFontFamily }}>
          No pieces match your current filter.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className={`px-6 py-2.5 text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer ${controlRadiusClass}`}
          style={{
            backgroundColor: theme.primaryColor,
            color: theme.onPrimaryText,
          }}
        >
          Reset Capsule Filter
        </button>
      </div>
    );
  }

  return (
    <div
      className={`grid gap-x-6 gap-y-10 sm:gap-y-12 ${
        isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      }`}
    >
      {displayedItems.map((item, idx) => {
        const { product } = item;
        const sizeChoices =
          product.variants.length > 0
            ? product.variants.map((v) => v.label).slice(0, 4)
            : [];
        const chosenSize =
          selectedSizeById[product.id] ?? sizeChoices[0] ?? undefined;
        const isJustAdded = recentlyAddedId === product.id;

        return (
          <motion.article
            key={product.id}
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{
              duration: 0.55,
              delay: prefersReduced ? 0 : (idx % 3) * 0.06,
              ease: CARD_EASE,
            }}
            className="group flex flex-col justify-between"
          >
            <div>
              {/* Tall 3:4 Editorial Media Frame */}
              <div
                className={`relative aspect-[3/4] w-full overflow-hidden border ${mediaRadiusClass}`}
                style={{
                  backgroundColor: palette.subtleBg,
                  borderColor: palette.borderColor,
                }}
              >
                <button
                  type="button"
                  onClick={() => onInspectProduct(product, chosenSize)}
                  className="w-full h-full block cursor-pointer"
                >
                  <img
                    src={product.imageUrl || fallbackImg}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />
                </button>

                {/* Single Restrained Editorial Tag (Discount or Featured) */}
                {product.discountPercent > 0 ? (
                  <span
                    className={`absolute top-3 left-3 px-3 py-1 backdrop-blur-md text-[10px] uppercase tracking-[0.18em] font-semibold ${chipRadiusClass}`}
                    style={{
                      backgroundColor: theme.isDark
                        ? 'rgba(18, 18, 17, 0.85)'
                        : 'rgba(250, 249, 246, 0.92)',
                      color: theme.accentTextColor,
                    }}
                  >
                    -{product.discountPercent}% Archive
                  </span>
                ) : product.isFeatured ? (
                  <span
                    className={`absolute top-3 left-3 px-3 py-1 backdrop-blur-md text-[10px] uppercase tracking-[0.18em] font-medium ${chipRadiusClass}`}
                    style={{
                      backgroundColor: theme.isDark
                        ? 'rgba(18, 18, 17, 0.85)'
                        : 'rgba(250, 249, 246, 0.92)',
                      color: palette.textPrimary,
                    }}
                  >
                    Featured
                  </span>
                ) : null}

                {/* Desktop Hover Quick Actions Bar */}
                {!isMobile && (
                  <div className="hidden sm:flex items-center gap-2 absolute inset-x-3 bottom-3 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 transition-all duration-300 ease-out">
                    <button
                      type="button"
                      onClick={() => onAddPiece(item)}
                      className={`flex-1 py-2.5 px-3 text-[11px] uppercase tracking-[0.16em] font-semibold backdrop-blur-md cursor-pointer transition-opacity hover:opacity-90 ${controlRadiusClass}`}
                      style={{
                        backgroundColor: theme.primaryColor,
                        color: theme.onPrimaryText,
                      }}
                    >
                      {isJustAdded ? 'Added ✓' : 'Quick Add +'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onInspectProduct(product, chosenSize)}
                      className={`py-2.5 px-3.5 text-[11px] uppercase tracking-[0.16em] font-medium backdrop-blur-md border cursor-pointer transition-colors inline-flex items-center gap-1 ${controlRadiusClass}`}
                      style={{
                        backgroundColor: theme.isDark
                          ? 'rgba(18, 18, 17, 0.90)'
                          : 'rgba(250, 249, 246, 0.94)',
                        borderColor: palette.borderColor,
                        color: palette.textPrimary,
                      }}
                    >
                      <Eye className="w-3 h-3 shrink-0" />
                      <span>View</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Clean Editorial Metadata + Heading */}
              <div className="pt-4 space-y-1.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p
                      className="text-[10px] uppercase tracking-[0.2em] font-medium truncate"
                      style={{ color: theme.accentTextColor }}
                    >
                      {product.category}
                    </p>
                    <button
                      type="button"
                      onClick={() => onInspectProduct(product, chosenSize)}
                      className="text-left cursor-pointer hover:opacity-75 transition-opacity block w-full"
                    >
                      <h3
                        className="text-xl sm:text-[22px] font-medium leading-snug mt-0.5 truncate"
                        style={{ fontFamily: headingFontFamily, color: palette.textPrimary }}
                      >
                        {product.name}
                      </h3>
                    </button>
                  </div>

                  <div className="text-right tabular-nums shrink-0 pt-3">
                    <span
                      className="text-sm font-semibold block"
                      style={{ color: palette.textPrimary }}
                    >
                      {formatCurrency(product.finalPrice, currency)}
                    </span>
                    {product.discountPercent > 0 && (
                      <span
                        className="text-[11px] line-through block"
                        style={{ color: palette.textMuted }}
                      >
                        {formatCurrency(product.basePrice, currency)}
                      </span>
                    )}
                  </div>
                </div>

                <p
                  className="text-xs leading-relaxed line-clamp-2 font-light"
                  style={{ color: palette.textMuted }}
                >
                  {product.description}
                </p>
              </div>
            </div>

            {/* Mobile-Friendly Variant Selector + Always-Reachable Add to Bag */}
            <div className="pt-3.5 space-y-3">
              {sizeChoices.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {sizeChoices.map((size) => {
                    const active = chosenSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => onSelectSize(product.id, size)}
                        className={`min-w-[38px] min-h-[34px] px-2.5 text-[11px] font-medium border cursor-pointer transition-all ${chipRadiusClass}`}
                        style={
                          active
                            ? {
                                backgroundColor: theme.primaryColor,
                                borderColor: theme.primaryColor,
                                color: theme.onPrimaryText,
                              }
                            : {
                                backgroundColor: palette.subtleBg,
                                borderColor: palette.borderColor,
                                color: palette.textMuted,
                              }
                        }
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => onAddPiece(item)}
                className={`w-full min-h-[42px] px-4 py-2 text-[11px] uppercase tracking-[0.18em] font-semibold border transition-all duration-200 cursor-pointer inline-flex items-center justify-center gap-2 ${controlRadiusClass}`}
                style={
                  isJustAdded
                    ? {
                        backgroundColor: theme.primaryColor,
                        borderColor: theme.primaryColor,
                        color: theme.onPrimaryText,
                      }
                    : {
                        backgroundColor: palette.cardBg,
                        borderColor: palette.borderColor,
                        color: palette.textPrimary,
                      }
                }
              >
                {isJustAdded ? (
                  <>
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                    <span>Add to Bag{chosenSize ? ` · ${chosenSize}` : ''}</span>
                  </>
                )}
              </button>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
