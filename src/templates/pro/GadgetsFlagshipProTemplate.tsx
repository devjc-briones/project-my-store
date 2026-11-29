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
  FlagshipSpecMarquee,
} from './flagshipMotionPrimitives';

const FLAGSHIP_SPECS = [
  { chassis: 'CNC 6063 Alloy', io: 'USB-C PD 3.1 + BT 5.3', coverage: '24M Warranty' },
  { chassis: 'Anodized Frame', io: 'Low-Latency Wireless', coverage: '24M Warranty' },
  { chassis: 'GaN III Thermal', io: 'Multi-Port Smart Sync', coverage: '24M Warranty' },
];

const ARCHITECTURE_NODES = [
  {
    id: 'chassis',
    title: 'CNC Chassis',
    sub: '6063 Alloy',
    detail: 'Bead-blasted 6063 aluminum unibody milled to ±0.05mm tolerance with zero-rattle silicone isolation.',
  },
  {
    id: 'core',
    title: 'Precision Core',
    sub: 'QC Tested',
    detail: 'Bench-calibrated switches, high-efficiency GaN power delivery, and low-latency wireless firmware.',
  },
  {
    id: 'warranty',
    title: '24M Swap',
    sub: 'Insured',
    detail: '24-month local direct-replacement warranty with foam-sealed same-day insured courier dispatch.',
  },
] as const;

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
  const [activeArchNode, setActiveArchNode] = useState<'chassis' | 'core' | 'warranty'>('core');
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
    { id: 'home', label: 'Overview' },
    { id: 'products', label: 'Catalog' },
    ...(currentBuyer ? [{ id: 'info-settings' as const, label: 'Info Settings' }] : []),
  ];

  const spotlightColor = theme.isDark
    ? theme.accentTextColor
    : theme.primaryColor;

  const dotPatternBg = theme.isDark
    ? 'radial-gradient(rgba(148,163,184,0.16) 1px, transparent 1px)'
    : 'radial-gradient(rgba(15,23,42,0.09) 1px, transparent 1px)';

  const leadProduct = displayItems[0];
  const activeNodeSpec =
    ARCHITECTURE_NODES.find((node) => node.id === activeArchNode) ?? ARCHITECTURE_NODES[1];

  const useSpotlightLeadCard =
    currentPage === 'home' && !isMobile && (displayedItems.length === 1 || displayedItems.length === 3);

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
        <TemplateAnnouncementBar store={store} theme={theme} />

        {/* Floating Dynamic-Island Command Dock Header */}
        <header
          className={`${
            isPreview ? 'sticky top-0' : 'fixed top-0 inset-x-0'
          } z-40 w-full px-3 sm:px-6 pt-2.5 pb-1.5 pointer-events-none`}
        >
          <div
            className={`pointer-events-auto max-w-5xl mx-auto px-3 sm:px-4 min-h-[56px] py-1.5 flex items-center justify-between gap-2.5 border backdrop-blur-xl ${cardRadiusClass}`}
            style={{
              backgroundColor: theme.isDark
                ? 'rgba(19, 28, 49, 0.88)'
                : 'rgba(255, 255, 255, 0.90)',
              borderColor: theme.borderColor,
              boxShadow: theme.isDark
                ? '0 12px 32px -12px rgba(2, 6, 23, 0.85), 0 1px 0 0 rgba(255,255,255,0.06) inset'
                : '0 12px 30px -14px rgba(15, 23, 42, 0.16), 0 1px 0 0 rgba(255,255,255,0.95) inset',
            }}
          >
            {/* Left: Non-clipping Brand Logo + Wordmark */}
            <button
              type="button"
              onClick={() => navigateStorePage('home')}
              className="flex items-center gap-2.5 min-w-0 py-0.5 focus:outline-none focus-visible:ring-2 group cursor-pointer text-left"
            >
              {store.branding.logoImageUrl ? (
                <div
                  className={`w-9 h-9 p-0.5 border flex items-center justify-center shrink-0 overflow-hidden group-hover:scale-105 transition-transform duration-200 ${theme.chipRadiusClass}`}
                  style={{
                    backgroundColor: theme.subtleBg,
                    borderColor: theme.borderColor,
                  }}
                >
                  <img
                    src={store.branding.logoImageUrl}
                    alt={displayStoreName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div
                  className={`w-9 h-9 flex items-center justify-center shadow-[inset_0_-1.5px_0_rgba(0,0,0,0.24)] group-hover:scale-105 transition-transform duration-200 shrink-0 ${theme.chipRadiusClass}`}
                  style={{
                    backgroundColor: theme.primaryColor,
                    color: theme.onPrimaryText,
                  }}
                >
                  <Cpu className="w-4 h-4" />
                </div>
              )}
              <span
                className="font-extrabold text-[16px] sm:text-[18px] tracking-tight leading-snug py-0.5 truncate"
                style={{ fontFamily: theme.headingFontFamily, color: theme.textPrimary }}
              >
                {primaryWord}
                {accentWord && (
                  <span style={{ color: theme.accentTextColor }}> {accentWord}</span>
                )}
              </span>
            </button>

            {/* Center: Recessed Track Navigation (Cult UI layoutId sliding thumb) */}
            {!isMobile && (
              <nav
                aria-label="Storefront sections"
                className={`hidden md:flex items-center gap-0.5 p-1 border ${theme.buttonRadiusClass}`}
                style={{
                  backgroundColor: theme.subtleBg,
                  borderColor: theme.borderColor,
                }}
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
                          className={`absolute inset-0 z-0 shadow-[inset_0_-1.5px_0_rgba(0,0,0,0.2)] ${innerPillRadiusClass}`}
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

            {/* Right: Track Action + Tactile Bag + Burger Menu */}
            <div className="flex items-center gap-1.5 shrink-0">
              {!isMobile && (
                <button
                  type="button"
                  onClick={onOpenTrackOrder}
                  aria-label="Track Order"
                  className={`hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 border text-xs font-semibold transition-opacity hover:opacity-85 cursor-pointer whitespace-nowrap ${theme.buttonRadiusClass}`}
                  style={{
                    backgroundColor: theme.subtleBg,
                    borderColor: theme.borderColor,
                    color: theme.textPrimary,
                  }}
                >
                  <PackageSearch
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: theme.accentTextColor }}
                  />
                  <span>Track</span>
                </button>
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
                className={`relative z-50 w-9 h-9 flex items-center justify-center border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 ${theme.buttonRadiusClass} ${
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
                <div className="w-[17px] h-[14px] flex flex-col justify-between items-center pointer-events-none">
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
                    className="fixed inset-0 z-30 bg-slate-950/35 backdrop-blur-[2px] pointer-events-auto"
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

        {/* Spacer matching floating dock header height in live storefront */}
        {!isPreview && <div className="h-[72px] shrink-0" aria-hidden="true" />}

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

        {/* Main Content Container */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-3.5 sm:px-6 py-4 space-y-5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentPage}
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
              {currentPage === 'home' && (
                <>
                  {/* ── Industrial Bento Stage Hero (DotPattern + BorderBeam + Dual Bento Column) ── */}
                  <section
                    className={`relative border overflow-hidden ${cardRadiusClass}`}
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.borderColor,
                      backgroundImage: dotPatternBg,
                      backgroundSize: '18px 18px',
                      boxShadow: theme.isDark
                        ? '0 1px 0 0 rgba(255,255,255,0.05) inset, 0 24px 48px -24px rgba(2,6,23,0.85)'
                        : '0 1px 0 0 rgba(255,255,255,0.9) inset, 0 22px 44px -26px rgba(15,23,42,0.18)',
                    }}
                  >
                    <FlagshipBorderBeam
                      size={128}
                      duration={7.5}
                      borderWidth={1.5}
                      borderRadiusPx={heroBorderRadiusPx}
                      colorFrom={theme.primaryColor}
                      colorTo={theme.accentTextColor}
                    />

                    <div
                      className={`grid items-stretch gap-4 p-4 sm:p-6 ${
                        isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
                      }`}
                    >
                      {/* Left Bento Hero Block (7 cols): Editorial Headline + CTAs + Integrated Telemetry Strip */}
                      <div className="lg:col-span-7 flex flex-col justify-between gap-6 py-1 sm:pr-2">
                        <div className="space-y-3.5">
                          <FlagshipBlurFade delay={0} offset={6}>
                            <div
                              className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold tracking-wider uppercase"
                              style={{ color: theme.accentTextColor }}
                            >
                              <Cpu className="w-3.5 h-3.5 shrink-0" />
                              <span>01 &middot; Flagship Hardware Lab</span>
                            </div>
                          </FlagshipBlurFade>

                          <FlagshipBlurFade delay={0.05} offset={8}>
                            <h1
                              className={`font-extrabold tracking-tight leading-[1.08] text-balance ${
                                isMobile
                                  ? 'text-2xl'
                                  : 'text-3xl sm:text-[2.35rem] lg:text-[2.65rem]'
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
                            <FlagshipBlurFade delay={0.1} offset={8}>
                              <p
                                className="text-xs sm:text-sm leading-relaxed max-w-xl"
                                style={{ color: theme.textMuted }}
                              >
                                {heroSubtitle}
                              </p>
                            </FlagshipBlurFade>
                          )}

                          <FlagshipBlurFade delay={0.14} offset={6}>
                            <div className="flex flex-wrap items-center gap-2.5 pt-1">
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
                                All Hardware ({displayItems.length})
                              </motion.button>
                            </div>
                          </FlagshipBlurFade>
                        </div>

                        {/* Integrated Precision Telemetry Strip (replaces old 4-box clutter) */}
                        <FlagshipBlurFade delay={0.18} offset={6}>
                          <div
                            className={`grid grid-cols-3 border divide-x ${innerMediaRadiusClass}`}
                            style={{
                              backgroundColor: theme.isDark
                                ? 'rgba(11, 17, 32, 0.72)'
                                : 'rgba(248, 250, 252, 0.88)',
                              borderColor: theme.borderColor,
                            }}
                          >
                            <div className="p-3 sm:p-3.5" style={{ borderColor: theme.borderColor }}>
                              <p
                                className="text-[10px] font-mono uppercase tracking-wider"
                                style={{ color: theme.textMuted }}
                              >
                                Lineup
                              </p>
                              <p
                                className="font-mono font-bold text-base sm:text-lg mt-0.5 tabular-nums"
                                style={{ color: theme.textPrimary }}
                              >
                                <FlagshipNumberTicker value={displayItems.length} /> Units
                              </p>
                            </div>

                            <div className="p-3 sm:p-3.5" style={{ borderColor: theme.borderColor }}>
                              <p
                                className="text-[10px] font-mono uppercase tracking-wider"
                                style={{ color: theme.textMuted }}
                              >
                                Coverage
                              </p>
                              <p
                                className="font-mono font-bold text-base sm:text-lg mt-0.5 tabular-nums"
                                style={{ color: theme.textPrimary }}
                              >
                                <FlagshipNumberTicker value={24} /> Mo Swap
                              </p>
                            </div>

                            <div className="p-3 sm:p-3.5" style={{ borderColor: theme.borderColor }}>
                              <p
                                className="text-[10px] font-mono uppercase tracking-wider"
                                style={{ color: theme.textMuted }}
                              >
                                Active Bag
                              </p>
                              <button
                                type="button"
                                onClick={onOpenCart}
                                className="font-mono font-bold text-base sm:text-lg mt-0.5 tabular-nums hover:underline cursor-pointer text-left block"
                                style={{ color: theme.accentTextColor }}
                              >
                                <FlagshipNumberTicker value={effectiveCartCount} /> &rarr;
                              </button>
                            </div>
                          </div>
                        </FlagshipBlurFade>
                      </div>

                      {/* Right Bento Showcase Column (5 cols): Machined Studio Visual + Spotlight Release Tile */}
                      <div className="lg:col-span-5 flex flex-col gap-3">
                        {/* Primary Hero Hardware Frame */}
                        <div
                          className={`relative flex-1 overflow-hidden border group ${
                            isMobile ? 'aspect-[16/10]' : 'min-h-[220px] lg:min-h-[240px]'
                          } ${innerMediaRadiusClass}`}
                          style={{
                            backgroundColor: theme.subtleBg,
                            borderColor: theme.borderColor,
                            boxShadow: theme.isDark
                              ? '0 0 0 1px rgba(255,255,255,0.06) inset, 0 14px 28px -14px rgba(0,0,0,0.85)'
                              : '0 0 0 1px rgba(255,255,255,0.92) inset, 0 14px 26px -16px rgba(15,23,42,0.22)',
                          }}
                        >
                          <img
                            src={heroImg || fallbackImg}
                            alt={heroTitle}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent"
                          />
                          <div className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-[11px] font-mono text-white/95">
                            <span className="truncate font-semibold">{displayStoreName}</span>
                            <span className="shrink-0 opacity-85">Anodized · QC</span>
                          </div>
                        </div>

                        {/* Live Bento Unit Quick-Jump (driven directly by #1 product in catalog) */}
                        {leadProduct && (
                          <FlagshipMagicCard
                            spotlightColor={spotlightColor}
                            spotlightOpacity={theme.isDark ? 0.2 : 0.12}
                            isDark={theme.isDark}
                            className={`border p-3 transition-colors ${innerMediaRadiusClass}`}
                            style={{
                              backgroundColor: theme.isDark
                                ? 'rgba(11, 17, 32, 0.85)'
                                : theme.cardBg,
                              borderColor: theme.borderColor,
                            }}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  onSelectProduct?.(
                                    leadProduct.product,
                                    selectedVariants[leadProduct.product.id] ??
                                      leadProduct.product.variants[0]?.label
                                  )
                                }
                                className="flex items-center gap-3 min-w-0 text-left cursor-pointer group"
                              >
                                <img
                                  src={leadProduct.product.imageUrl || fallbackImg}
                                  alt={leadProduct.product.name}
                                  referrerPolicy="no-referrer"
                                  className={`w-12 h-12 object-cover border shrink-0 transition-transform duration-300 group-hover:scale-105 ${theme.chipRadiusClass}`}
                                  style={{ borderColor: theme.borderColor }}
                                />
                                <div className="min-w-0">
                                  <p
                                    className="text-[10px] font-mono uppercase tracking-wide truncate"
                                    style={{ color: theme.accentTextColor }}
                                  >
                                    Featured Unit &middot; {leadProduct.product.sku}
                                  </p>
                                  <p
                                    className="text-xs font-bold truncate group-hover:underline"
                                    style={{ color: theme.textPrimary }}
                                  >
                                    {leadProduct.product.name}
                                  </p>
                                  <p
                                    className="text-xs font-mono font-semibold tabular-nums"
                                    style={{ color: theme.textMuted }}
                                  >
                                    {formatCurrency(leadProduct.product.finalPrice, currency)}
                                  </p>
                                </div>
                              </button>

                              <motion.button
                                type="button"
                                whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                                onClick={() => handleAddDevice(leadProduct)}
                                aria-label={`Quick add ${leadProduct.product.name}`}
                                className={`shrink-0 h-9 px-3 inline-flex items-center gap-1 text-xs font-semibold cursor-pointer shadow-[inset_0_-1.5px_0_rgba(0,0,0,0.2)] ${theme.buttonRadiusClass}`}
                                style={{
                                  backgroundColor: theme.primaryColor,
                                  color: theme.onPrimaryText,
                                }}
                              >
                                {recentlyAddedId === leadProduct.product.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Added</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Add</span>
                                  </>
                                )}
                              </motion.button>
                            </div>
                          </FlagshipMagicCard>
                        )}
                      </div>
                    </div>

                    {/* Magic UI Infinite Spec Marquee Anchoring the Bento Hero */}
                    <FlagshipSpecMarquee
                      items={[
                        'CNC 6063 Anodized Alloy',
                        'USB-C PD 3.1 Architecture',
                        'Zero-Rattle Gasket Mount',
                        '24-Month Local Swap',
                        'Foam-Sealed Same-Day Dispatch',
                      ]}
                      textColor={theme.textMuted}
                      accentColor={theme.accentTextColor}
                      borderColor={theme.borderColor}
                      backgroundColor={theme.subtleBg}
                    />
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

              {/* ── Asymmetric Bento Catalog Showcase ── */}
              <section id="flagship-hardware" className="space-y-3.5">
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

                    {/* Cult UI Direction-Aware Segmented Tabs */}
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

                {/* Section Status Header */}
                <div className="flex items-center justify-between px-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="font-mono text-[11px] font-semibold uppercase tracking-wider"
                      style={{ color: theme.accentTextColor }}
                    >
                      {currentPage === 'products' ? '02 · Full Catalog' : '02 · Hardware Index'}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] tabular-nums" style={{ color: theme.textMuted }}>
                    {displayedItems.length} {displayedItems.length === 1 ? 'unit' : 'units'}
                    {visibleItems.length !== displayedItems.length
                      ? ` of ${visibleItems.length}`
                      : ''}
                  </span>
                </div>

                {displayItems.length === 0 ? (
                  <div
                    className={`border py-12 px-4 text-center space-y-1.5 ${cardRadiusClass}`}
                    style={{ backgroundColor: theme.cardBg, borderColor: theme.borderColor }}
                  >
                    <p className="text-sm font-semibold" style={{ color: theme.textPrimary }}>
                      No hardware listed yet
                    </p>
                    <p className="text-xs" style={{ color: theme.textMuted }}>
                      Devices and desk accessories added to this store will appear here.
                    </p>
                  </div>
                ) : visibleItems.length === 0 ? (
                  <div
                    className={`border py-12 px-4 text-center space-y-2 ${cardRadiusClass}`}
                    style={{ backgroundColor: theme.cardBg, borderColor: theme.borderColor }}
                  >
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
                  <div className="space-y-4 overflow-hidden">
                    <AnimatePresence mode="popLayout" custom={tabDirection} initial={false}>
                      <motion.div
                        key={`${activeCategory}::${pagination.page}::${searchQuery.trim()}`}
                        custom={tabDirection}
                        initial={
                          prefersReduced ? false : { opacity: 0, x: 22 * tabDirection }
                        }
                        animate={{ opacity: 1, x: 0 }}
                        exit={
                          prefersReduced
                            ? undefined
                            : { opacity: 0, x: -22 * tabDirection }
                        }
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className={`grid gap-4 ${
                          isMobile
                            ? 'grid-cols-1'
                            : currentPage === 'products'
                            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                            : 'grid-cols-1 sm:grid-cols-2'
                        }`}
                      >
                        {displayedItems.map((item, idx) => {
                          const { product } = item;
                          const specs = FLAGSHIP_SPECS[idx % FLAGSHIP_SPECS.length];
                          const selectedVar =
                            selectedVariants[product.id] ?? product.variants[0]?.label ?? '';
                          const isJustAdded = recentlyAddedId === product.id;
                          const isHorizontalLead = useSpotlightLeadCard && idx === 0;
                          const ordinal = String(idx + 1).padStart(2, '0');

                          return (
                            <motion.article
                              key={product.id}
                              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.3,
                                delay: Math.min(idx * 0.04, 0.2),
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              whileHover={prefersReduced ? undefined : { y: -2 }}
                              className={isHorizontalLead ? 'sm:col-span-2' : ''}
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
                                <div
                                  className={`h-full flex flex-col ${
                                    isHorizontalLead ? 'md:grid md:grid-cols-12' : 'justify-between'
                                  }`}
                                >
                                  {/* Studio Machined Image Well */}
                                  <div
                                    className={`p-2.5 ${
                                      isHorizontalLead
                                        ? 'md:col-span-6 border-b md:border-b-0 md:border-r flex items-stretch'
                                        : 'border-b'
                                    }`}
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
                                      className={`relative w-full overflow-hidden border block cursor-pointer group ${
                                        isHorizontalLead
                                          ? 'aspect-[16/10] md:aspect-auto md:min-h-[250px]'
                                          : 'aspect-[16/10]'
                                      } ${innerMediaRadiusClass}`}
                                      style={{
                                        backgroundColor: theme.cardBg,
                                        borderColor: theme.borderColor,
                                        boxShadow: theme.isDark
                                          ? '0 0 0 1px rgba(255,255,255,0.05) inset'
                                          : '0 0 0 1px rgba(255,255,255,0.92) inset',
                                      }}
                                    >
                                      <img
                                        src={product.imageUrl || fallbackImg}
                                        alt={product.name}
                                        referrerPolicy="no-referrer"
                                        className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                                      />
                                      <span
                                        className={`absolute bottom-2.5 left-2.5 font-mono text-[10px] font-semibold backdrop-blur-sm px-2 py-0.5 border ${innerPillRadiusClass}`}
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

                                  {/* Spec Sheet, Variant Switchboard & Action Dock */}
                                  <div
                                    className={`flex flex-col justify-between p-4 ${
                                      isHorizontalLead ? 'md:col-span-6 md:p-5' : ''
                                    }`}
                                  >
                                    <div className="space-y-2.5">
                                      {/* Editorial Zero-Pill Index + SKU + Category */}
                                      <div className="flex items-center gap-1.5 text-[11px] min-w-0">
                                        <span
                                          className="font-mono font-bold shrink-0"
                                          style={{ color: theme.accentTextColor }}
                                        >
                                          {ordinal}.
                                        </span>
                                        <span
                                          className="font-mono font-medium truncate"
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
                                          className={`font-bold leading-snug ${
                                            isHorizontalLead
                                              ? 'text-lg sm:text-xl'
                                              : 'text-sm sm:text-base'
                                          }`}
                                          style={{
                                            fontFamily: theme.headingFontFamily,
                                            color: theme.textPrimary,
                                          }}
                                        >
                                          {product.name}
                                        </h3>
                                      </button>

                                      <p
                                        className={`text-xs leading-relaxed ${
                                          isHorizontalLead ? 'line-clamp-3' : 'line-clamp-2'
                                        }`}
                                        style={{ color: theme.textMuted }}
                                      >
                                        {product.description}
                                      </p>

                                      {/* Readiness & I/O Line */}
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

                                    <div className="pt-3.5 space-y-3">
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
                                                className={`px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer shadow-[inset_0_-1px_0_rgba(15,23,42,0.08)] ${theme.chipRadiusClass}`}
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
                                            className={`font-mono font-bold ${
                                              isHorizontalLead
                                                ? 'text-base sm:text-lg'
                                                : 'text-sm sm:text-base'
                                            }`}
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
                                          className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 text-xs font-semibold shadow-[inset_0_-2px_0_rgba(0,0,0,0.22)] transition-colors cursor-pointer whitespace-nowrap ${theme.buttonRadiusClass}`}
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
              </section>

              {/* Interactive Engineering Architecture & Customizable Store Bio */}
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
                          03 &middot; Engineering Standard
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

                      <div className="lg:col-span-7 space-y-2.5">
                        <div
                          ref={beamContainerRef}
                          className={`relative border p-3.5 sm:p-4 flex items-center justify-between gap-2 sm:gap-4 ${innerMediaRadiusClass}`}
                          style={{
                            backgroundColor: theme.subtleBg,
                            borderColor: theme.borderColor,
                          }}
                        >
                          {ARCHITECTURE_NODES.map((node) => {
                            const isSelected = activeArchNode === node.id;
                            const refObj =
                              node.id === 'chassis'
                                ? nodeChassisRef
                                : node.id === 'core'
                                ? nodeCoreRef
                                : nodeWarrantyRef;
                            const IconComp =
                              node.id === 'chassis'
                                ? Zap
                                : node.id === 'core'
                                ? Cpu
                                : ShieldCheck;
                            return (
                              <div
                                key={node.id}
                                ref={refObj}
                                className="relative z-10 flex-1 min-w-0"
                              >
                                <button
                                  type="button"
                                  onClick={() => setActiveArchNode(node.id)}
                                  className={`w-full border px-2 py-2.5 text-center transition-all cursor-pointer ${innerPillRadiusClass}`}
                                  style={
                                    isSelected
                                      ? {
                                          backgroundColor: theme.primaryColor,
                                          borderColor: theme.primaryColor,
                                          color: theme.onPrimaryText,
                                          boxShadow: 'inset 0 -1.5px 0 rgba(0,0,0,0.2)',
                                        }
                                      : {
                                          backgroundColor: theme.cardBg,
                                          borderColor: theme.borderColor,
                                          color: theme.textPrimary,
                                        }
                                  }
                                >
                                  <IconComp
                                    className="w-4 h-4 mx-auto mb-1"
                                    style={{
                                      color: isSelected
                                        ? theme.onPrimaryText
                                        : theme.accentTextColor,
                                    }}
                                  />
                                  <p className="text-[11px] font-semibold truncate">
                                    {node.id === 'core' ? `${primaryWord} Core` : node.title}
                                  </p>
                                  <p
                                    className="text-[10px] font-mono truncate"
                                    style={{
                                      color: isSelected ? theme.onPrimaryText : theme.textMuted,
                                      opacity: isSelected ? 0.85 : 1,
                                    }}
                                  >
                                    {node.sub}
                                  </p>
                                </button>
                              </div>
                            );
                          })}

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

                        <p
                          className={`text-[11px] font-mono px-3 py-2 border ${innerPillRadiusClass}`}
                          style={{
                            backgroundColor: theme.subtleBg,
                            borderColor: theme.borderColor,
                            color: theme.textMuted,
                          }}
                        >
                          <span className="font-semibold" style={{ color: theme.textPrimary }}>
                            {activeNodeSpec.title}:
                          </span>{' '}
                          {activeNodeSpec.detail}
                        </p>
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
              ? 'absolute top-[calc(100%+0.25rem)] left-3 right-3 z-40'
              : 'fixed top-[72px] left-3 right-3 z-40'
          } pointer-events-auto mx-auto max-w-md border shadow-2xl shadow-slate-900/15 p-3 ${cardRadiusClass}`}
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
