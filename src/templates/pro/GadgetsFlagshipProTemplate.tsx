import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Cpu,
  Home,
  LayoutGrid,
  PackageSearch,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  User,
  X,
  Zap,
} from 'lucide-react';
import { TEMPLATE_SHOWCASE_MEDIA } from '../../data/templateVisuals';
import { formatCurrency } from '../../utils/pricing';
import {
  StorefrontAllProductsHeader,
  StorefrontProductPagination,
  TemplateAnnouncementBar,
  TemplateFooter,
  ViewAllProductsCta,
} from '../TemplateChrome';
import {
  ResolvedThemeTokens,
  StorefrontTemplateProps,
  getDisplayProductsForTemplate,
  resolveThemeTokens,
  useStorefrontPage,
} from '../templateTypes';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { usePagination } from '../../components/common/TablePagination';
import {
  FlagshipAnimatedBeam,
  FlagshipBlurFade,
  FlagshipBorderBeam,
  FlagshipMagicCard,
  FlagshipNumberTicker,
  FlagshipShimmerCta,
} from './flagshipMotionPrimitives';

const FLAGSHIP_SPECS = [
  { chassis: 'CNC 6063 Alloy', io: 'USB-C PD 3.1 + BT 5.3', coverage: '24M Warranty' },
  { chassis: 'Anodized Frame', io: 'Low-Latency Wireless', coverage: '24M Warranty' },
  { chassis: 'GaN III Thermal', io: 'Multi-Port Smart Sync', coverage: '24M Warranty' },
];

export function GadgetsFlagshipProTemplate({
  store,
  products,
  currency = 'PHP',
  viewport = 'desktop',
  isPreview = false,
  cartCount,
  showSearchBar: _showSearchBar = false,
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
  const theme = resolveThemeTokens(store.branding, 'gadgets-flagship-pro');
  const isMobile = viewport === 'mobile';
  const fallbackImg = TEMPLATE_SHOWCASE_MEDIA['gadgets-flagship-pro'].imageUrl;
  const heroImg = store.branding.heroBannerUrl?.trim();
  const displayStoreName =
    store.branding.logoText?.trim() || store.name?.trim() || 'Monolith Labs';
  const heroTitle = store.branding.heroTitle?.trim() || displayStoreName;
  const heroSubtitle = store.branding.heroSubtitle?.trim();
  const bioCopy =
    store.branding.bio?.trim() ||
    'Precision desk architecture and reference personal hardware engineered for zero rattle and multi-year daily durability.';
  const domainLabel = store.slug ? store.domainUrl : 'mystore.com/monolith-labs';
  const displayItems = useMemo(
    () => getDisplayProductsForTemplate(store, products),
    [store, products]
  );

  // Canvas honors Light / Soft Cream / Dark customizer selection while keeping light mode crisp slate
  const outerCanvasBg = theme.mode === 'light' ? '#F8FAFC' : theme.canvasBg;
  const buttonStyle = store.branding.buttonStyle ?? 'rounded';
  const cardRadiusClass =
    buttonStyle === 'sharp'
      ? 'rounded-none'
      : buttonStyle === 'pill'
      ? 'rounded-3xl'
      : 'rounded-2xl';
  const innerMediaRadiusClass =
    buttonStyle === 'sharp'
      ? 'rounded-none'
      : buttonStyle === 'pill'
      ? 'rounded-2xl'
      : 'rounded-xl';
  const innerPillRadiusClass =
    buttonStyle === 'sharp'
      ? 'rounded-none'
      : buttonStyle === 'pill'
      ? 'rounded-full'
      : 'rounded-lg';
  const heroBorderRadiusPx =
    buttonStyle === 'sharp' ? 0 : buttonStyle === 'pill' ? 24 : 16;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const burgerToggleRef = useRef<HTMLButtonElement>(null);
  useBodyScrollLock(mobileMenuOpen && !isPreview);

  const categories = useMemo(() => {
    const productCats = Array.from(new Set(displayItems.map((item) => item.product.category)));
    return ['All', ...productCats.slice(0, 4)];
  }, [displayItems]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: displayItems.length };
    for (const item of displayItems) {
      counts[item.product.category] = (counts[item.product.category] ?? 0) + 1;
    }
    return counts;
  }, [displayItems]);

  const [activeCategory, setActiveCategory] = useState('All');
  const [tabDirection, setTabDirection] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [bagCount, setBagCount] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Refs for Magic UI AnimatedBeam architecture diagram
  const beamContainerRef = useRef<HTMLDivElement>(null);
  const nodeChassisRef = useRef<HTMLDivElement>(null);
  const nodeCoreRef = useRef<HTMLDivElement>(null);
  const nodeWarrantyRef = useRef<HTMLDivElement>(null);

  const effectiveCartCount = cartCount ?? bagCount;

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    };
  }, []);

  // Reset active category if catalog categories changed
  useEffect(() => {
    if (!categories.includes(activeCategory)) {
      setActiveCategory('All');
    }
  }, [categories, activeCategory]);

  // Preline-style Escape key dismissal + focus restoration for floating drawer
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileMenuOpen(false);
        burgerToggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return displayItems.filter((item) => {
      if (activeCategory !== 'All' && item.product.category !== activeCategory) {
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
    currentPage === 'products' ? pagination.paginatedItems : visibleItems.slice(0, 3);

  const handleSelectCategory = (nextCat: string) => {
    if (nextCat === activeCategory) return;
    const currentIndex = categories.indexOf(activeCategory);
    const nextIndex = categories.indexOf(nextCat);
    setTabDirection(nextIndex >= currentIndex ? 1 : -1);
    setActiveCategory(nextCat);
  };

  const handleCategoryKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const delta = e.key === 'ArrowRight' ? 1 : -1;
      const nextIdx = (idx + delta + categories.length) % categories.length;
      handleSelectCategory(categories[nextIdx]);
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleSelectCategory(categories[0]);
    } else if (e.key === 'End') {
      e.preventDefault();
      handleSelectCategory(categories[categories.length - 1]);
    }
  };

  const handleAddDevice = (item: (typeof displayItems)[number]) => {
    const chosen = selectedVariants[item.product.id] ?? item.product.variants[0]?.label;
    setBagCount((c) => c + 1);
    setRecentlyAddedId(item.product.id);
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    addedTimerRef.current = setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === item.product.id ? null : prev));
    }, 1150);
    onAddToCart?.(item.product, chosen);
  };

  const navigateStorePage = (page: 'home' | 'products' | 'info-settings') => {
    setMobileMenuOpen(false);
    setCurrentPage(page);
    if (!isPreview) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const nameWords = displayStoreName.trim().split(/\s+/);
  const primaryWord = nameWords[0] ?? displayStoreName;
  const accentWord = nameWords.slice(1).join(' ');

  const headerNavItems: Array<{ id: 'home' | 'products' | 'info-settings'; label: string }> = [
    { id: 'home', label: 'Home' },
    { id: 'products', label: 'Catalog' },
    ...(currentBuyer ? [{ id: 'info-settings' as const, label: 'Info Settings' }] : []),
  ];

  const spotlightColor = theme.isDark
    ? theme.accentTextColor
    : theme.primaryColor;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="flex-1 min-h-full flex flex-col relative isolate antialiased"
        style={{
          backgroundColor: outerCanvasBg,
          color: theme.textPrimary,
          fontFamily: theme.bodyFontFamily,
        }}
      >
        {/* Fixed Top Navigation Bar */}
        <header
          className={`${
            isPreview ? 'relative' : 'fixed top-0 inset-x-0'
          } z-40 w-full backdrop-blur-md border-b`}
          style={{
            backgroundColor: theme.isDark
              ? 'rgba(19, 28, 49, 0.92)'
              : 'rgba(255, 255, 255, 0.94)',
            borderColor: theme.borderColor,
          }}
        >
          <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
            {/* Left: Brand Emblem + Wordmark */}
            <button
              type="button"
              onClick={() => navigateStorePage('home')}
              className="flex items-center gap-2.5 min-w-0 focus:outline-none focus-visible:ring-2 group cursor-pointer text-left"
            >
              {store.branding.logoImageUrl ? (
                <img
                  src={store.branding.logoImageUrl}
                  alt={displayStoreName}
                  referrerPolicy="no-referrer"
                  className={`w-8 h-8 object-cover border shrink-0 group-hover:scale-105 transition-transform duration-200 ${theme.chipRadiusClass}`}
                  style={{ borderColor: theme.borderColor }}
                />
              ) : (
                <div
                  className={`w-8 h-8 flex items-center justify-center shadow-[inset_0_-1.5px_0_rgba(0,0,0,0.22)] group-hover:scale-105 transition-transform duration-200 shrink-0 ${theme.chipRadiusClass}`}
                  style={{
                    backgroundColor: theme.primaryColor,
                    color: theme.onPrimaryText,
                  }}
                >
                  <Cpu className="w-4 h-4" />
                </div>
              )}
              <span
                className="font-extrabold text-[17px] sm:text-[18px] tracking-tight leading-none truncate"
                style={{ fontFamily: theme.headingFontFamily, color: theme.textPrimary }}
              >
                {primaryWord}
                {accentWord && (
                  <span style={{ color: theme.accentTextColor }}> {accentWord}</span>
                )}
              </span>
            </button>

            {/* Right: Shared layoutId Nav Tabs + Tactile Bag + Morphing Burger */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {!isMobile && (
                <nav
                  aria-label="Storefront sections"
                  className="hidden md:flex items-center gap-1 mr-1"
                >
                  {headerNavItems.map((navItem) => {
                    const isActive = currentPage === navItem.id;
                    return (
                      <button
                        key={navItem.id}
                        type="button"
                        onClick={() => navigateStorePage(navItem.id)}
                        className={`relative px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${innerPillRadiusClass}`}
                        style={{
                          color: isActive ? theme.onPrimaryText : theme.textMuted,
                        }}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="flagship-header-nav-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className={`absolute inset-0 -z-0 shadow-[inset_0_-1.5px_0_rgba(0,0,0,0.2)] ${innerPillRadiusClass}`}
                            style={{ backgroundColor: theme.primaryColor }}
                          />
                        )}
                        <motion.span layout="position" className="relative z-10">
                          {navItem.label}
                        </motion.span>
                      </button>
                    );
                  })}
                </nav>
              )}

              <motion.button
                type="button"
                onClick={onOpenCart}
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                aria-label="Open hardware bag"
                className={`inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 border text-xs font-semibold transition-colors cursor-pointer shrink-0 shadow-[inset_0_-1.5px_0_rgba(15,23,42,0.06)] ${theme.buttonRadiusClass}`}
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.borderColor,
                  color: theme.textPrimary,
                }}
              >
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" style={{ color: theme.textMuted }} />
                {!isMobile && <span className="hidden sm:inline">Bag</span>}
                <motion.span
                  key={effectiveCartCount}
                  initial={prefersReduced ? false : { scale: 0.82 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className={`px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums leading-none ${innerPillRadiusClass}`}
                  style={{
                    backgroundColor: theme.primaryColor,
                    color: theme.onPrimaryText,
                  }}
                >
                  {effectiveCartCount}
                </motion.span>
              </motion.button>

              <button
                ref={burgerToggleRef}
                type="button"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className={`relative z-50 w-10 h-10 -mr-1 flex items-center justify-center border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 ${theme.buttonRadiusClass} ${
                  mobileMenuOpen ? 'menu-open' : ''
                }`}
                style={{
                  backgroundColor: theme.subtleBg,
                  borderColor: theme.borderColor,
                  color: theme.textPrimary,
                }}
              >
                <span className="sr-only">
                  {mobileMenuOpen ? 'Close menu' : 'Open menu'}
                </span>
                <div className="w-[19px] h-[16px] flex flex-col justify-between items-center pointer-events-none">
                  <span
                    className="burger-line line-1 block w-full h-[2px] rounded-full"
                    style={{ backgroundColor: theme.textPrimary }}
                  />
                  <span
                    className="burger-line line-2 block w-full h-[2px] rounded-full"
                    style={{ backgroundColor: theme.textPrimary }}
                  />
                  <span
                    className="burger-line line-3 block w-full h-[2px] rounded-full"
                    style={{ backgroundColor: theme.textPrimary }}
                  />
                </div>
              </button>
            </div>
          </div>

          {/* Preview-scoped floating backdrop & Motion drawer */}
          {isPreview && (
            <>
              <AnimatePresence>
                {mobileMenuOpen && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    onClick={() => setMobileMenuOpen(false)}
                    className="fixed inset-0 z-30 bg-slate-950/35 backdrop-blur-[2px]"
                  />
                )}
              </AnimatePresence>
              <FlagshipFloatingDrawer
                isPreview
                isOpen={mobileMenuOpen}
                theme={theme}
                cardRadiusClass={cardRadiusClass}
                displayStoreName={displayStoreName}
                domainLabel={domainLabel}
                activePage={currentPage}
                displayItemsCount={displayItems.length}
                effectiveCartCount={effectiveCartCount}
                currentBuyer={currentBuyer}
                hasSavedBuyerInfo={hasSavedBuyerInfo}
                onNavigate={navigateStorePage}
                onClose={() => {
                  setMobileMenuOpen(false);
                  burgerToggleRef.current?.focus();
                }}
                onOpenTrackOrder={onOpenTrackOrder}
                onOpenCart={onOpenCart}
                onOpenBuyerAuth={onOpenBuyerAuth}
                onOpenBuyerAccount={onOpenBuyerAccount}
              />
            </>
          )}
        </header>

        {/* Spacer matching fixed header height in live storefront */}
        {!isPreview && <div className="h-14 shrink-0" aria-hidden="true" />}

        {/* Live Storefront Backdrop & Floating Drawer */}
        {!isPreview && (
          <>
            <AnimatePresence>
              {mobileMenuOpen && (
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  onClick={() => setMobileMenuOpen(false)}
                  className="fixed inset-0 z-30 bg-slate-950/35 backdrop-blur-[2px]"
                />
              )}
            </AnimatePresence>
            <FlagshipFloatingDrawer
              isPreview={false}
              isOpen={mobileMenuOpen}
              theme={theme}
              cardRadiusClass={cardRadiusClass}
              displayStoreName={displayStoreName}
              domainLabel={domainLabel}
              activePage={currentPage}
              displayItemsCount={displayItems.length}
              effectiveCartCount={effectiveCartCount}
              currentBuyer={currentBuyer}
              hasSavedBuyerInfo={hasSavedBuyerInfo}
              onNavigate={navigateStorePage}
              onClose={() => {
                setMobileMenuOpen(false);
                burgerToggleRef.current?.focus();
              }}
              onOpenTrackOrder={onOpenTrackOrder}
              onOpenCart={onOpenCart}
              onOpenBuyerAuth={onOpenBuyerAuth}
              onOpenBuyerAccount={onOpenBuyerAccount}
            />
          </>
        )}

        <TemplateAnnouncementBar store={store} theme={theme} />

        {/* Main Content Container */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-3.5 sm:px-6 py-4 space-y-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentPage}
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4"
            >
              {currentPage === 'home' && (
                <>
                  {/* Flagship Hero Stage with BorderBeam + Machined Media Bezel */}
                  <section
                    className={`relative border overflow-hidden ${cardRadiusClass}`}
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.borderColor,
                      boxShadow: theme.isDark
                        ? '0 1px 0 0 rgba(255,255,255,0.05) inset, 0 20px 44px -22px rgba(2,6,23,0.75)'
                        : '0 1px 0 0 rgba(255,255,255,0.9) inset, 0 18px 36px -24px rgba(15,23,42,0.16)',
                    }}
                  >
                    <FlagshipBorderBeam
                      size={112}
                      duration={8}
                      borderWidth={1.5}
                      borderRadiusPx={heroBorderRadiusPx}
                      colorFrom={theme.primaryColor}
                      colorTo={theme.accentTextColor}
                    />

                    <div
                      className={`grid items-stretch ${
                        isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
                      }`}
                    >
                      <div className="lg:col-span-6 p-5 sm:p-7 flex flex-col justify-between gap-5">
                        <div className="space-y-3">
                          {/* Clean unboxed typographic series kicker */}
                          <FlagshipBlurFade delay={0} offset={6}>
                            <div
                              className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold tracking-wider uppercase"
                              style={{ color: theme.accentTextColor }}
                            >
                              <Cpu className="w-3.5 h-3.5 shrink-0" />
                              <span>Flagship Hardware Series</span>
                            </div>
                          </FlagshipBlurFade>

                          <FlagshipBlurFade delay={0.06} offset={8}>
                            <h1
                              className={`font-extrabold tracking-tight leading-[1.1] text-balance ${
                                isMobile ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl lg:text-[2.15rem]'
                              }`}
                              style={{
                                fontFamily: theme.headingFontFamily,
                                color: theme.textPrimary,
                              }}
                            >
                              {heroTitle}
                            </h1>
                          </FlagshipBlurFade>

                          {heroSubtitle && (
                            <FlagshipBlurFade delay={0.12} offset={8}>
                              <p
                                className="text-xs sm:text-sm leading-relaxed max-w-md"
                                style={{ color: theme.textMuted }}
                              >
                                {heroSubtitle}
                              </p>
                            </FlagshipBlurFade>
                          )}
                        </div>

                        <FlagshipBlurFade delay={0.16} offset={6}>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <FlagshipShimmerCta
                              href="#flagship-hardware"
                              label={store.branding.heroCtaLabel?.trim() || 'Inspect Hardware'}
                              backgroundColor={theme.primaryColor}
                              textColor={theme.onPrimaryText}
                              shimmerColor={
                                theme.onPrimaryText === '#FFFFFF'
                                  ? 'rgba(255,255,255,0.72)'
                                  : 'rgba(15,23,42,0.35)'
                              }
                              radiusClass={theme.buttonRadiusClass}
                              icon={<ArrowRight className="w-3.5 h-3.5 shrink-0" />}
                            />

                            <motion.button
                              type="button"
                              whileHover={prefersReduced ? undefined : { y: -1 }}
                              whileTap={prefersReduced ? undefined : { scale: 0.975 }}
                              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                              onClick={() => navigateStorePage('products')}
                              className={`inline-flex items-center justify-center min-h-[42px] px-4 py-2 border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-[inset_0_-1.5px_0_rgba(15,23,42,0.06)] hover:opacity-90 ${theme.buttonRadiusClass}`}
                              style={{
                                backgroundColor: theme.subtleBg,
                                borderColor: theme.borderColor,
                                color: theme.textPrimary,
                              }}
                            >
                              Full Catalog ({displayItems.length})
                            </motion.button>
                          </div>
                        </FlagshipBlurFade>
                      </div>

                      {/* Machined Concentric Media Frame (Cult UI MinimalCardImage / TextureCard discipline) */}
                      <div
                        className={`lg:col-span-6 p-2.5 sm:p-3.5 border-t lg:border-t-0 lg:border-l flex items-stretch ${
                          isMobile ? 'aspect-[16/10]' : 'min-h-[250px] lg:min-h-[310px]'
                        }`}
                        style={{
                          backgroundColor: theme.subtleBg,
                          borderColor: theme.borderColor,
                        }}
                      >
                        <div
                          className={`relative w-full h-full overflow-hidden border group ${innerMediaRadiusClass}`}
                          style={{
                            borderColor: theme.borderColor,
                            boxShadow: theme.isDark
                              ? '0 0 0 1px rgba(255,255,255,0.06) inset, 0 12px 28px -14px rgba(0,0,0,0.8)'
                              : '0 0 0 1px rgba(255,255,255,0.9) inset, 0 10px 24px -14px rgba(15,23,42,0.22)',
                          }}
                        >
                          <img
                            src={heroImg || fallbackImg}
                            alt={heroTitle}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent"
                          />
                          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-[11px] font-mono text-white/90">
                            <span className="truncate">{displayStoreName}</span>
                            <span className="shrink-0 opacity-85">CNC · QC Verified</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* 4-Column Hardware Telemetry Strip (MagicCard + NumberTicker) */}
                  <section
                    id="flagship-specs"
                    className={`grid gap-2.5 sm:gap-3.5 ${
                      isMobile ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'
                    }`}
                  >
                    <FlagshipMagicCard
                      spotlightColor={spotlightColor}
                      spotlightOpacity={theme.isDark ? 0.2 : 0.11}
                      isDark={theme.isDark}
                      className={`border p-3.5 transition-colors ${cardRadiusClass}`}
                      style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.borderColor,
                      }}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <h2
                          className="text-[12px] sm:text-[13px] font-medium leading-snug"
                          style={{ color: theme.textMuted }}
                        >
                          Hardware Units
                        </h2>
                        <span
                          className={`w-6 h-6 border flex items-center justify-center shrink-0 ${innerPillRadiusClass}`}
                          style={{
                            backgroundColor: theme.subtleBg,
                            borderColor: theme.borderColor,
                            color: theme.accentTextColor,
                          }}
                        >
                          <LayoutGrid className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <div className="mt-2.5">
                        <div
                          className="font-mono font-bold text-xl sm:text-2xl tracking-tight"
                          style={{ color: theme.textPrimary }}
                        >
                          <FlagshipNumberTicker value={displayItems.length} />
                        </div>
                        <p
                          className="text-[11px] leading-tight mt-1"
                          style={{ color: theme.textMuted }}
                        >
                          {Math.max(1, categories.length - 1)} system lines active
                        </p>
                      </div>
                    </FlagshipMagicCard>

                    <FlagshipMagicCard
                      spotlightColor={spotlightColor}
                      spotlightOpacity={theme.isDark ? 0.2 : 0.11}
                      isDark={theme.isDark}
                      className={`border p-3.5 transition-colors ${cardRadiusClass}`}
                      style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.borderColor,
                      }}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <h2
                          className="text-[12px] sm:text-[13px] font-medium leading-snug"
                          style={{ color: theme.textMuted }}
                        >
                          Local Warranty
                        </h2>
                        <span
                          className={`w-6 h-6 border flex items-center justify-center shrink-0 ${innerPillRadiusClass}`}
                          style={{
                            backgroundColor: theme.subtleBg,
                            borderColor: theme.borderColor,
                            color: theme.accentTextColor,
                          }}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <div className="mt-2.5">
                        <div
                          className="font-mono font-bold text-xl sm:text-2xl tracking-tight tabular-nums"
                          style={{ color: theme.textPrimary }}
                        >
                          <FlagshipNumberTicker value={24} /> Mo
                        </div>
                        <p
                          className="text-[11px] leading-tight mt-1"
                          style={{ color: theme.textMuted }}
                        >
                          Direct swap unit coverage
                        </p>
                      </div>
                    </FlagshipMagicCard>

                    <FlagshipMagicCard
                      spotlightColor={spotlightColor}
                      spotlightOpacity={theme.isDark ? 0.2 : 0.11}
                      isDark={theme.isDark}
                      className={`border p-3.5 transition-colors ${cardRadiusClass}`}
                      style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.borderColor,
                      }}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <h2
                          className="text-[12px] sm:text-[13px] font-medium leading-snug"
                          style={{ color: theme.textMuted }}
                        >
                          Dispatch SLA
                        </h2>
                        <span
                          className={`w-6 h-6 border flex items-center justify-center shrink-0 ${innerPillRadiusClass}`}
                          style={{
                            backgroundColor: theme.subtleBg,
                            borderColor: theme.borderColor,
                            color: theme.accentTextColor,
                          }}
                        >
                          <Zap className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <div className="mt-2.5">
                        <div
                          className="font-mono font-bold text-xl sm:text-2xl tracking-tight tabular-nums"
                          style={{ color: theme.textPrimary }}
                        >
                          Same-Day
                        </div>
                        <p
                          className="text-[11px] leading-tight mt-1"
                          style={{ color: theme.textMuted }}
                        >
                          Foam-sealed insured courier
                        </p>
                      </div>
                    </FlagshipMagicCard>

                    <FlagshipMagicCard
                      spotlightColor={spotlightColor}
                      spotlightOpacity={theme.isDark ? 0.2 : 0.11}
                      isDark={theme.isDark}
                      className={`border p-3.5 transition-colors ${cardRadiusClass}`}
                      style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.borderColor,
                      }}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <h2
                          className="text-[12px] sm:text-[13px] font-medium leading-snug"
                          style={{ color: theme.textMuted }}
                        >
                          Hardware Bag
                        </h2>
                        <span
                          className={`w-6 h-6 border flex items-center justify-center shrink-0 ${innerPillRadiusClass}`}
                          style={{
                            backgroundColor: theme.subtleBg,
                            borderColor: theme.borderColor,
                            color: theme.accentTextColor,
                          }}
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <div className="mt-2.5">
                        <div
                          className="font-mono font-bold text-xl sm:text-2xl tracking-tight"
                          style={{ color: theme.textPrimary }}
                        >
                          <FlagshipNumberTicker value={effectiveCartCount} />
                        </div>
                        <p className="text-[11px] leading-tight mt-1">
                          <button
                            type="button"
                            onClick={onOpenCart}
                            className="font-semibold hover:underline cursor-pointer"
                            style={{ color: theme.accentTextColor }}
                          >
                            Open checkout &rarr;
                          </button>
                        </p>
                      </div>
                    </FlagshipMagicCard>
                  </section>
                </>
              )}

              {currentPage === 'products' && (
                <StorefrontAllProductsHeader
                  storeName={displayStoreName}
                  totalCount={displayItems.length}
                  theme={theme}
                  onBackHome={() => navigateStorePage('home')}
                />
              )}

              {/* Search & Direction-Aware Category Tabs */}
              <section id="flagship-hardware" className="space-y-3">
                {displayItems.length > 0 && (
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                    {/* Search Bar */}
                    <div className="relative flex-1">
                      <Search
                        className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: theme.textMuted }}
                      />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search hardware, SKU, specs..."
                        aria-label="Search hardware catalog"
                        className={`w-full h-10 pl-10 pr-8 border text-xs sm:text-sm focus:outline-none focus:ring-2 transition ${theme.buttonRadiusClass}`}
                        style={{
                          backgroundColor: theme.cardBg,
                          borderColor: theme.borderColor,
                          color: theme.textPrimary,
                        }}
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label="Clear search"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-xs cursor-pointer"
                          style={{
                            backgroundColor: theme.subtleBg,
                            color: theme.textMuted,
                          }}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    {/* Cult UI Direction-Aware Segmented Tabs with Shared layoutId Bubble */}
                    <div
                      className={`inline-flex items-center self-start p-1 border overflow-x-auto max-w-full ${theme.buttonRadiusClass}`}
                      style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.borderColor,
                      }}
                      role="tablist"
                      aria-label="Filter hardware by category"
                    >
                      {categories.map((cat, idx) => {
                        const active = activeCategory === cat;
                        const count = categoryCounts[cat] ?? 0;
                        return (
                          <button
                            key={cat}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => handleSelectCategory(cat)}
                            onKeyDown={(e) => handleCategoryKeyDown(e, idx)}
                            className={`relative px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${innerPillRadiusClass} ${
                              active ? 'font-semibold' : 'font-medium hover:opacity-85'
                            }`}
                            style={{
                              color: active ? theme.onPrimaryText : theme.textMuted,
                            }}
                          >
                            {active && (
                              <motion.span
                                layoutId="flagship-category-bubble"
                                transition={{ type: 'spring', bounce: 0.19, duration: 0.4 }}
                                className={`absolute inset-0 z-0 shadow-[inset_0_-1.5px_0_rgba(0,0,0,0.2)] ${innerPillRadiusClass}`}
                                style={{ backgroundColor: theme.primaryColor }}
                              />
                            )}
                            <motion.span layout="position" className="relative z-10">
                              {cat}{' '}
                              <span
                                className="ml-0.5 text-[10px] font-mono tabular-nums"
                                style={{ opacity: active ? 0.82 : 0.72 }}
                              >
                                {count}
                              </span>
                            </motion.span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Catalog Panel */}
                <div
                  className={`border shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden ${cardRadiusClass}`}
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.borderColor,
                  }}
                >
                  <div
                    className="px-3.5 sm:px-4 py-2.5 border-b flex items-center justify-between text-[11px] font-semibold"
                    style={{
                      backgroundColor: theme.subtleBg,
                      borderColor: theme.borderColor,
                      color: theme.textMuted,
                    }}
                  >
                    <span>
                      {currentPage === 'products'
                        ? 'Full Hardware Catalog'
                        : 'Featured Hardware'}
                    </span>
                    <span className="font-mono tabular-nums" style={{ color: theme.textMuted }}>
                      {displayedItems.length}{' '}
                      {displayedItems.length === 1 ? 'unit' : 'units'}
                      {visibleItems.length !== displayedItems.length
                        ? ` of ${visibleItems.length}`
                        : ''}
                    </span>
                  </div>

                  {displayItems.length === 0 ? (
                    <div className="py-10 px-4 text-center space-y-1.5">
                      <p className="text-sm font-semibold" style={{ color: theme.textPrimary }}>
                        No hardware listed yet
                      </p>
                      <p className="text-xs" style={{ color: theme.textMuted }}>
                        Devices and desk accessories added to this store will appear here.
                      </p>
                    </div>
                  ) : visibleItems.length === 0 ? (
                    <div className="py-10 px-4 text-center space-y-2">
                      <div
                        className="w-10 h-10 rounded-full mx-auto flex items-center justify-center border"
                        style={{
                          backgroundColor: theme.subtleBg,
                          borderColor: theme.borderColor,
                          color: theme.textMuted,
                        }}
                      >
                        <Search className="w-4 h-4" />
                      </div>
                      <p className="text-sm font-semibold" style={{ color: theme.textPrimary }}>
                        No matching hardware units
                      </p>
                      <p className="text-xs" style={{ color: theme.textMuted }}>
                        Try clearing your search or switching the category filter.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCategory('All');
                          setSearchQuery('');
                        }}
                        className={`mt-1 inline-flex items-center px-3 py-1.5 border text-xs font-semibold hover:opacity-85 cursor-pointer ${theme.buttonRadiusClass}`}
                        style={{
                          backgroundColor: theme.subtleBg,
                          borderColor: theme.borderColor,
                          color: theme.textPrimary,
                        }}
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : (
                    <div className="p-3.5 sm:p-4 space-y-4 overflow-hidden">
                      <AnimatePresence mode="popLayout" custom={tabDirection} initial={false}>
                        <motion.div
                          key={`${activeCategory}::${pagination.page}::${searchQuery.trim()}`}
                          custom={tabDirection}
                          initial={
                            prefersReduced
                              ? false
                              : { opacity: 0, x: 22 * tabDirection }
                          }
                          animate={{ opacity: 1, x: 0 }}
                          exit={
                            prefersReduced
                              ? undefined
                              : { opacity: 0, x: -22 * tabDirection }
                          }
                          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                          className={`grid gap-3.5 ${
                            isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                          }`}
                        >
                          {displayedItems.map((item, idx) => {
                            const { product } = item;
                            const specs = FLAGSHIP_SPECS[idx % FLAGSHIP_SPECS.length];
                            const selectedVar =
                              selectedVariants[product.id] ?? product.variants[0]?.label ?? '';
                            const isJustAdded = recentlyAddedId === product.id;

                            return (
                              <motion.article
                                key={product.id}
                                initial={
                                  prefersReduced
                                    ? false
                                    : { opacity: 0, y: 10 }
                                }
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  duration: 0.3,
                                  delay: Math.min(idx * 0.04, 0.2),
                                  ease: [0.16, 1, 0.3, 1],
                                }}
                                whileHover={prefersReduced ? undefined : { y: -2 }}
                              >
                                <FlagshipMagicCard
                                  spotlightColor={spotlightColor}
                                  spotlightOpacity={theme.isDark ? 0.18 : 0.1}
                                  isDark={theme.isDark}
                                  className={`h-full border transition-colors ${cardRadiusClass}`}
                                  style={{
                                    backgroundColor: theme.cardBg,
                                    borderColor: theme.borderColor,
                                  }}
                                >
                                  <div>
                                    {/* Machined Media Frame */}
                                    <div
                                      className="p-2 border-b"
                                      style={{
                                        backgroundColor: theme.subtleBg,
                                        borderColor: theme.borderColor,
                                      }}
                                    >
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onSelectProduct?.(product, selectedVar || undefined)
                                        }
                                        className={`relative aspect-[16/10] w-full overflow-hidden border block cursor-pointer group ${innerMediaRadiusClass}`}
                                        style={{
                                          backgroundColor: theme.cardBg,
                                          borderColor: theme.borderColor,
                                          boxShadow: theme.isDark
                                            ? '0 0 0 1px rgba(255,255,255,0.05) inset'
                                            : '0 0 0 1px rgba(255,255,255,0.9) inset',
                                        }}
                                      >
                                        <img
                                          src={product.imageUrl || fallbackImg}
                                          alt={product.name}
                                          referrerPolicy="no-referrer"
                                          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                                        />
                                        <span
                                          className={`absolute bottom-2 left-2 font-mono text-[10px] font-semibold backdrop-blur-sm px-2 py-0.5 border ${innerPillRadiusClass}`}
                                          style={{
                                            backgroundColor: theme.isDark
                                              ? 'rgba(15, 23, 42, 0.86)'
                                              : 'rgba(255, 255, 255, 0.92)',
                                            borderColor: theme.borderColor,
                                            color: theme.textPrimary,
                                          }}
                                        >
                                          {specs.chassis}
                                        </span>
                                      </button>
                                    </div>

                                    <div className="p-3.5 space-y-2">
                                      {/* Zero-Pill Unboxed Typographic Metadata Row */}
                                      <div className="flex items-center gap-1.5 text-[11px] min-w-0">
                                        <span
                                          className="font-mono font-semibold truncate"
                                          style={{ color: theme.textMuted }}
                                        >
                                          {product.sku}
                                        </span>
                                        <span aria-hidden="true" style={{ color: theme.textMuted }}>
                                          &middot;
                                        </span>
                                        <span
                                          className="font-semibold uppercase tracking-wide truncate"
                                          style={{ color: theme.accentTextColor }}
                                        >
                                          {product.category}
                                        </span>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          onSelectProduct?.(product, selectedVar || undefined)
                                        }
                                        className="text-left cursor-pointer hover:underline block w-full"
                                      >
                                        <h3
                                          className="text-sm sm:text-base font-bold leading-snug"
                                          style={{
                                            fontFamily: theme.headingFontFamily,
                                            color: theme.textPrimary,
                                          }}
                                        >
                                          {product.name}
                                        </h3>
                                      </button>

                                      <p
                                        className="text-xs leading-relaxed line-clamp-2"
                                        style={{ color: theme.textMuted }}
                                      >
                                        {product.description}
                                      </p>

                                      {/* Status & Spec Row */}
                                      <div
                                        className="pt-2 border-t flex items-center justify-between gap-2 text-[11px]"
                                        style={{ borderColor: theme.borderColor }}
                                      >
                                        <span
                                          className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                                            theme.isDark ? 'text-emerald-400' : 'text-emerald-700'
                                          }`}
                                        >
                                          <CheckCircle2
                                            className={`w-3.5 h-3.5 shrink-0 ${
                                              theme.isDark ? 'text-emerald-400' : 'text-emerald-600'
                                            }`}
                                          />
                                          <span>Ready</span>
                                        </span>
                                        <span
                                          className="font-mono truncate"
                                          style={{ color: theme.textMuted }}
                                        >
                                          {specs.io}
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="px-3.5 pb-3.5 space-y-2.5">
                                    {product.variants.length > 0 && (
                                      <div className="flex flex-wrap gap-1.5">
                                        {product.variants.slice(0, 3).map((variant) => {
                                          const active = selectedVar === variant.label;
                                          return (
                                            <motion.button
                                              key={variant.id}
                                              type="button"
                                              whileTap={prefersReduced ? undefined : { scale: 0.95 }}
                                              onClick={() =>
                                                setSelectedVariants((prev) => ({
                                                  ...prev,
                                                  [product.id]: variant.label,
                                                }))
                                              }
                                              className={`px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${theme.chipRadiusClass}`}
                                              style={
                                                active
                                                  ? {
                                                      backgroundColor: theme.primaryColor,
                                                      borderColor: theme.primaryColor,
                                                      color: theme.onPrimaryText,
                                                    }
                                                  : {
                                                      backgroundColor: theme.subtleBg,
                                                      borderColor: theme.borderColor,
                                                      color: theme.textMuted,
                                                    }
                                              }
                                            >
                                              {variant.label}
                                            </motion.button>
                                          );
                                        })}
                                      </div>
                                    )}

                                    <div
                                      className="pt-2.5 border-t flex items-center justify-between gap-2"
                                      style={{ borderColor: theme.borderColor }}
                                    >
                                      <div className="flex items-baseline gap-1.5 tabular-nums">
                                        <span
                                          className="font-mono text-sm sm:text-base font-bold"
                                          style={{ color: theme.textPrimary }}
                                        >
                                          {formatCurrency(product.finalPrice, currency)}
                                        </span>
                                        {product.discountPercent > 0 && (
                                          <span
                                            className="font-mono text-[11px] line-through"
                                            style={{ color: theme.textMuted }}
                                          >
                                            {formatCurrency(product.basePrice, currency)}
                                          </span>
                                        )}
                                      </div>

                                      <motion.button
                                        type="button"
                                        whileHover={prefersReduced ? undefined : { scale: 1.02 }}
                                        whileTap={prefersReduced ? undefined : { scale: 0.95 }}
                                        transition={{ type: 'spring', stiffness: 450, damping: 16 }}
                                        onClick={() => handleAddDevice(item)}
                                        className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-semibold shadow-[inset_0_-1.5px_0_rgba(0,0,0,0.22)] transition-colors cursor-pointer whitespace-nowrap ${theme.buttonRadiusClass}`}
                                        style={{
                                          backgroundColor: theme.primaryColor,
                                          color: theme.onPrimaryText,
                                        }}
                                      >
                                        {isJustAdded ? (
                                          <>
                                            <Check className="w-3.5 h-3.5 shrink-0" />
                                            <span>Added</span>
                                          </>
                                        ) : (
                                          <>
                                            <Plus className="w-3.5 h-3.5 shrink-0" />
                                            <span>Add Hardware</span>
                                          </>
                                        )}
                                      </motion.button>
                                    </div>
                                  </div>
                                </FlagshipMagicCard>
                              </motion.article>
                            );
                          })}
                        </motion.div>
                      </AnimatePresence>

                      {currentPage === 'home' && displayItems.length > 0 && (
                        <ViewAllProductsCta
                          theme={theme}
                          totalCount={displayItems.length}
                          onClick={() => navigateStorePage('products')}
                        />
                      )}

                      {currentPage === 'products' && (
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
                            if (!isPreview) window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          onNext={() => {
                            pagination.goNext();
                            if (!isPreview) window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        />
                      )}
                    </div>
                  )}
                </div>
              </section>

              {/* Engineering Architecture & Store Bio Band (Magic UI AnimatedBeam + Customizable Bio) */}
              {currentPage === 'home' && (
                <FlagshipBlurFade delay={0.08} offset={10}>
                  <section
                    className={`border p-4 sm:p-6 overflow-hidden ${cardRadiusClass}`}
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.borderColor,
                    }}
                  >
                    <div
                      className={`grid gap-5 items-center ${
                        isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
                      }`}
                    >
                      <div className="lg:col-span-5 space-y-2">
                        <p
                          className="text-[11px] font-mono font-semibold uppercase tracking-wider"
                          style={{ color: theme.accentTextColor }}
                        >
                          Engineering Standard
                        </p>
                        <h2
                          className="text-base sm:text-lg font-bold tracking-tight"
                          style={{
                            fontFamily: theme.headingFontFamily,
                            color: theme.textPrimary,
                          }}
                        >
                          Built by {displayStoreName}
                        </h2>
                        <p
                          className="text-xs sm:text-sm leading-relaxed"
                          style={{ color: theme.textMuted }}
                        >
                          {bioCopy}
                        </p>
                      </div>

                      {/* Live SVG AnimatedBeam Architecture Flow */}
                      <div
                        ref={beamContainerRef}
                        className={`lg:col-span-7 relative border p-4 sm:p-5 flex items-center justify-between gap-2 sm:gap-4 ${innerMediaRadiusClass}`}
                        style={{
                          backgroundColor: theme.subtleBg,
                          borderColor: theme.borderColor,
                        }}
                      >
                        <div
                          ref={nodeChassisRef}
                          className={`relative z-10 flex-1 min-w-0 border px-2.5 py-2.5 text-center ${innerPillRadiusClass}`}
                          style={{
                            backgroundColor: theme.cardBg,
                            borderColor: theme.borderColor,
                          }}
                        >
                          <Zap
                            className="w-4 h-4 mx-auto mb-1"
                            style={{ color: theme.accentTextColor }}
                          />
                          <p
                            className="text-[11px] font-semibold truncate"
                            style={{ color: theme.textPrimary }}
                          >
                            CNC Chassis
                          </p>
                          <p
                            className="text-[10px] font-mono truncate"
                            style={{ color: theme.textMuted }}
                          >
                            6063 Alloy
                          </p>
                        </div>

                        <div
                          ref={nodeCoreRef}
                          className={`relative z-10 flex-1 min-w-0 border px-2.5 py-2.5 text-center shadow-xs ${innerPillRadiusClass}`}
                          style={{
                            backgroundColor: theme.primaryColor,
                            borderColor: theme.primaryColor,
                            color: theme.onPrimaryText,
                          }}
                        >
                          <Cpu className="w-4 h-4 mx-auto mb-1" />
                          <p className="text-[11px] font-bold truncate">
                            {primaryWord} Core
                          </p>
                          <p className="text-[10px] font-mono opacity-80 truncate">
                            QC Tested
                          </p>
                        </div>

                        <div
                          ref={nodeWarrantyRef}
                          className={`relative z-10 flex-1 min-w-0 border px-2.5 py-2.5 text-center ${innerPillRadiusClass}`}
                          style={{
                            backgroundColor: theme.cardBg,
                            borderColor: theme.borderColor,
                          }}
                        >
                          <ShieldCheck
                            className="w-4 h-4 mx-auto mb-1"
                            style={{ color: theme.accentTextColor }}
                          />
                          <p
                            className="text-[11px] font-semibold truncate"
                            style={{ color: theme.textPrimary }}
                          >
                            24M Swap
                          </p>
                          <p
                            className="text-[10px] font-mono truncate"
                            style={{ color: theme.textMuted }}
                          >
                            Insured
                          </p>
                        </div>

                        <FlagshipAnimatedBeam
                          containerRef={beamContainerRef}
                          fromRef={nodeChassisRef}
                          toRef={nodeCoreRef}
                          pathColor={theme.borderColor}
                          gradientStartColor={theme.primaryColor}
                          gradientStopColor={theme.accentTextColor}
                          curvature={-14}
                          duration={3.4}
                        />
                        <FlagshipAnimatedBeam
                          containerRef={beamContainerRef}
                          fromRef={nodeCoreRef}
                          toRef={nodeWarrantyRef}
                          pathColor={theme.borderColor}
                          gradientStartColor={theme.accentTextColor}
                          gradientStopColor={theme.primaryColor}
                          curvature={14}
                          duration={3.4}
                          delay={0.6}
                        />
                      </div>
                    </div>
                  </section>
                </FlagshipBlurFade>
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <TemplateFooter store={store} theme={theme} isMobileLayout={isMobile} />
      </div>
    </MotionConfig>
  );
}

interface FlagshipFloatingDrawerProps {
  isPreview: boolean;
  isOpen: boolean;
  theme: ResolvedThemeTokens;
  cardRadiusClass: string;
  displayStoreName: string;
  domainLabel: string;
  activePage: 'home' | 'products' | 'info-settings';
  displayItemsCount: number;
  effectiveCartCount: number;
  currentBuyer?: StorefrontTemplateProps['currentBuyer'];
  hasSavedBuyerInfo: boolean;
  onNavigate: (page: 'home' | 'products' | 'info-settings') => void;
  onClose: () => void;
  onOpenTrackOrder?: () => void;
  onOpenCart?: () => void;
  onOpenBuyerAuth?: () => void;
  onOpenBuyerAccount?: () => void;
}

function FlagshipFloatingDrawer({
  isPreview,
  isOpen,
  theme,
  cardRadiusClass,
  displayStoreName,
  domainLabel,
  activePage,
  displayItemsCount,
  effectiveCartCount,
  currentBuyer,
  hasSavedBuyerInfo,
  onNavigate,
  onClose,
  onOpenTrackOrder,
  onOpenCart,
  onOpenBuyerAuth,
  onOpenBuyerAccount,
}: FlagshipFloatingDrawerProps) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          role="dialog"
          aria-modal="true"
          aria-label="Store Navigation Menu"
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -10, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          className={`${
            isPreview
              ? 'absolute top-[calc(100%+0.5rem)] left-3 right-3 z-40'
              : 'fixed top-[62px] left-3 right-3 z-40'
          } mx-auto max-w-md border shadow-2xl shadow-slate-900/15 p-3 ${cardRadiusClass}`}
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.borderColor,
            color: theme.textPrimary,
          }}
        >
          <div className="px-2.5 pt-1 pb-2 flex items-center justify-between gap-2">
            <span
              className="text-[11px] font-semibold uppercase tracking-wider truncate"
              style={{ color: theme.textMuted }}
            >
              {displayStoreName} Navigation
            </span>
            <span
              className="text-[11px] font-mono truncate max-w-[160px]"
              style={{ color: theme.textMuted }}
            >
              {domainLabel}
            </span>
          </div>

          <nav className="flex flex-col gap-1">
            <motion.button
              type="button"
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.03, duration: 0.22 }}
              onClick={() => onNavigate('home')}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-sm text-left cursor-pointer ${theme.buttonRadiusClass} ${
                activePage === 'home' ? 'font-semibold' : 'font-medium hover:opacity-80'
              }`}
              style={
                activePage === 'home'
                  ? { backgroundColor: theme.primaryColor, color: theme.onPrimaryText }
                  : { color: theme.textPrimary }
              }
            >
              <span className="flex items-center gap-3">
                <Home
                  className="w-4 h-4 shrink-0"
                  style={{
                    color: activePage === 'home' ? theme.onPrimaryText : theme.textMuted,
                  }}
                />
                <span>Store Home</span>
              </span>
            </motion.button>

            <motion.button
              type="button"
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06, duration: 0.22 }}
              onClick={() => onNavigate('products')}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-sm text-left cursor-pointer ${theme.buttonRadiusClass} ${
                activePage === 'products' ? 'font-semibold' : 'font-medium hover:opacity-80'
              }`}
              style={
                activePage === 'products'
                  ? { backgroundColor: theme.primaryColor, color: theme.onPrimaryText }
                  : { color: theme.textPrimary }
              }
            >
              <span className="flex items-center gap-3">
                <LayoutGrid
                  className="w-4 h-4 shrink-0"
                  style={{
                    color: activePage === 'products' ? theme.onPrimaryText : theme.textMuted,
                  }}
                />
                <span>View all products</span>
              </span>
              <span
                className="text-xs font-mono tabular-nums"
                style={{
                  color: activePage === 'products' ? theme.onPrimaryText : theme.textMuted,
                  opacity: activePage === 'products' ? 0.8 : 1,
                }}
              >
                {displayItemsCount}
              </span>
            </motion.button>

            {Boolean(currentBuyer) && (
              <motion.button
                type="button"
                initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.09, duration: 0.22 }}
                onClick={() => onNavigate('info-settings')}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm text-left cursor-pointer ${theme.buttonRadiusClass} ${
                  activePage === 'info-settings'
                    ? 'font-semibold'
                    : 'font-medium hover:opacity-80'
                }`}
                style={
                  activePage === 'info-settings'
                    ? { backgroundColor: theme.primaryColor, color: theme.onPrimaryText }
                    : { color: theme.textPrimary }
                }
              >
                <span className="flex items-center gap-3">
                  <SlidersHorizontal
                    className="w-4 h-4 shrink-0"
                    style={{
                      color:
                        activePage === 'info-settings' ? theme.onPrimaryText : theme.textMuted,
                    }}
                  />
                  <span>Information Settings</span>
                </span>
                <span
                  className={`text-[11px] font-medium px-1.5 py-0.5 ${theme.chipRadiusClass}`}
                  style={{
                    backgroundColor:
                      activePage === 'info-settings'
                        ? 'rgba(255,255,255,0.18)'
                        : theme.subtleBg,
                    color:
                      activePage === 'info-settings'
                        ? theme.onPrimaryText
                        : hasSavedBuyerInfo
                        ? theme.accentTextColor
                        : theme.textMuted,
                  }}
                >
                  {hasSavedBuyerInfo ? 'Saved' : 'Setup'}
                </span>
              </motion.button>
            )}

            <motion.button
              type="button"
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.22 }}
              onClick={() => {
                onClose();
                onOpenTrackOrder?.();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 font-medium text-sm text-left hover:opacity-80 cursor-pointer ${theme.buttonRadiusClass}`}
              style={{ color: theme.textPrimary }}
            >
              <span className="flex items-center gap-3">
                <PackageSearch className="w-4 h-4 shrink-0" style={{ color: theme.textMuted }} />
                <span>Track Order</span>
              </span>
            </motion.button>

            <motion.button
              type="button"
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.22 }}
              onClick={() => {
                onClose();
                onOpenCart?.();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 font-medium text-sm text-left hover:opacity-80 cursor-pointer ${theme.buttonRadiusClass}`}
              style={{ color: theme.textPrimary }}
            >
              <span className="flex items-center gap-3">
                <ShoppingBag className="w-4 h-4 shrink-0" style={{ color: theme.textMuted }} />
                <span>Hardware Bag</span>
              </span>
              <span className="text-xs font-mono tabular-nums" style={{ color: theme.textMuted }}>
                {effectiveCartCount}
              </span>
            </motion.button>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18, duration: 0.22 }}
              className="pt-2 mt-1.5 border-t"
              style={{ borderColor: theme.borderColor }}
            >
              <motion.button
                type="button"
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                onClick={() => {
                  onClose();
                  if (currentBuyer) {
                    onOpenBuyerAccount?.();
                  } else {
                    onOpenBuyerAuth?.();
                  }
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 font-semibold text-sm transition-all cursor-pointer shadow-[inset_0_-1.5px_0_rgba(0,0,0,0.2)] ${theme.buttonRadiusClass}`}
                style={{
                  backgroundColor: theme.primaryColor,
                  color: theme.onPrimaryText,
                }}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <User className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    {currentBuyer ? currentBuyer.name : 'Sign In / Sign Up'}
                  </span>
                </span>
                <span className="text-[11px] font-normal opacity-80 shrink-0 ml-2">
                  {currentBuyer ? 'Account' : 'Sign In'}
                </span>
              </motion.button>
            </motion.div>
          </nav>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
