import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Check,
  Cpu,
  Globe,
  Layers,
  MapPin,
  Phone,
  Radio,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Truck,
  User,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { TEMPLATE_IMAGE_ASSETS } from '../../data/templateAssets';
import { TEMPLATE_SHOWCASE_MEDIA } from '../../data/templateVisuals';
import { formatCurrency } from '../../utils/pricing';
import {
  StorefrontProductPagination,
  TemplateAnnouncementBar,
} from '../TemplateChrome';
import {
  ResolvedThemeTokens,
  StorefrontTemplateProps,
  StorefrontViewPage,
  getDisplayProductsForTemplate,
  resolveThemeTokens,
  useStorefrontPage,
} from '../templateTypes';
import { Product } from '../../types/schema';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { usePagination } from '../../components/common/TablePagination';
import {
  FlagshipBlurFade,
  FlagshipBorderBeam,
  FlagshipNumberTicker,
  FlagshipShimmerCta,
  FlagshipSpecMarquee,
} from './flagshipMotionPrimitives';

const HARDWARE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const UNIT_SPECS_PRESETS = [
  { architecture: 'CNC 6061-T6 Alloy · 8kHz', io: 'USB-C PD 3.1 + BT 5.3', chassis: '6061-T6 Billet' },
  { architecture: '90mm Planar · 5Hz–55kHz', io: 'Balanced 4.4mm / USB-C', chassis: 'Anodized Yoke' },
  { architecture: 'GaN IV Thermal · 240W', io: 'Dual PD 3.1 Smart Sync', chassis: 'Finned Heat Sink' },
] as const;

interface LabSurfacePalette {
  canvasBg: string;
  sectionBg: string;
  cardBg: string;
  subtleBg: string;
  innerWellBg: string;
  borderColor: string;
  strongBorderColor: string;
  textPrimary: string;
  textMuted: string;
  textDim: string;
  gridLine: string;
  dockBg: string;
  dockHeroBg: string;
  footerBg: string;
  footerBorder: string;
}

export function GadgetsFlagshipProTemplate({
  store,
  products,
  currency = 'PHP',
  viewport = 'desktop',
  isPreview = false,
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
  const theme = resolveThemeTokens(store.branding, 'gadgets-flagship-pro');
  const isMobile = viewport === 'mobile';

  const palette: LabSurfacePalette = useMemo(() => {
    if (theme.isDark) {
      return {
        canvasBg: '#08080A',
        sectionBg: '#0D0D11',
        cardBg: '#111115',
        subtleBg: '#1A1A22',
        innerWellBg: '#0B0B0E',
        borderColor: '#23232A',
        strongBorderColor: '#2E2E38',
        textPrimary: '#F4F4F6',
        textMuted: '#9CA3AF',
        textDim: '#71717A',
        gridLine: 'rgba(255, 255, 255, 0.032)',
        dockBg: 'rgba(17, 17, 21, 0.92)',
        dockHeroBg: 'rgba(17, 17, 21, 0.70)',
        footerBg: '#060608',
        footerBorder: '#1D1D24',
      };
    }
    if (theme.mode === 'cream') {
      return {
        canvasBg: '#FAF8F5',
        sectionBg: '#EFECE4',
        cardBg: '#FFFFFF',
        subtleBg: '#F3EFE8',
        innerWellBg: '#FBF9F6',
        borderColor: '#E5DFD3',
        strongBorderColor: '#D6CEC0',
        textPrimary: '#1C1917',
        textMuted: '#57534E',
        textDim: '#78716C',
        gridLine: 'rgba(28, 25, 23, 0.04)',
        dockBg: 'rgba(255, 255, 255, 0.92)',
        dockHeroBg: 'rgba(250, 248, 245, 0.80)',
        footerBg: '#111115',
        footerBorder: '#23232A',
      };
    }
    return {
      canvasBg: '#F8FAFC',
      sectionBg: '#F1F5F9',
      cardBg: '#FFFFFF',
      subtleBg: '#F1F5F9',
      innerWellBg: '#F8FAFC',
      borderColor: '#E2E8F0',
      strongBorderColor: '#CBD5E1',
      textPrimary: '#0F172A',
      textMuted: '#475569',
      textDim: '#64748B',
      gridLine: 'rgba(15, 23, 42, 0.04)',
      dockBg: 'rgba(255, 255, 255, 0.92)',
      dockHeroBg: 'rgba(255, 255, 255, 0.78)',
      footerBg: '#08080A',
      footerBorder: '#1D1D24',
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
  const chipRadiusClass = theme.chipRadiusClass;
  const controlRadiusClass = theme.buttonRadiusClass;
  const heroBorderRadiusPx =
    buttonStyle === 'sharp' ? 0 : buttonStyle === 'pill' ? 24 : 16;

  const fallbackImg = TEMPLATE_SHOWCASE_MEDIA['gadgets-flagship-pro'].imageUrl;
  const altFallbackImg = TEMPLATE_IMAGE_ASSETS['gadgets-accessories'];
  const heroImg = store.branding.heroBannerUrl?.trim() || fallbackImg;
  const displayStoreName =
    store.branding.logoText?.trim() || store.name?.trim() || 'Kobo Lab';
  const heroTitle =
    store.branding.heroTitle?.trim() || 'Precision Objects Machined From Silence.';
  const heroSubtitle = store.branding.heroSubtitle?.trim();
  const heroCtaLabel = store.branding.heroCtaLabel?.trim() || 'Inspect Hardware';
  const bioCopy =
    store.branding.bio?.trim() ||
    'An independent industrial design laboratory engineering planar-magnetic acoustics, Hall-Effect mechanical decks, and GaN power matrices.';
  const domainLabel = store.slug ? store.domainUrl : 'mystore.com/kobo-lab';
  const hasAnnouncement = Boolean(
    store.branding.announcementEnabled && store.branding.announcementText.trim()
  );

  const nameWords = displayStoreName.trim().split(/\s+/);
  const primaryWord = nameWords[0] ?? displayStoreName;
  const accentWord = nameWords.slice(1).join(' ');

  const displayItems = useMemo(
    () => getDisplayProductsForTemplate(store, products),
    [store, products]
  );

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

  const rootRef = useRef<HTMLDivElement>(null);
  const burgerTriggerRef = useRef<HTMLButtonElement>(null);

  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hoveredMenuIdx, setHoveredMenuIdx] = useState(0);

  const [activeCategory, setActiveCategory] = useState('All');
  const [tabDirection, setTabDirection] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLabTab, setActiveLabTab] = useState<'acoustic' | 'tactile' | 'power'>('acoustic');

  const [bagCount, setBagCount] = useState(0);
  const [cartPulse, setCartPulse] = useState(false);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [heroImageError, setHeroImageError] = useState(false);

  const [previewQuickViewProduct, setPreviewQuickViewProduct] = useState<Product | null>(null);
  const [qvVariant, setQvVariant] = useState<string>('');

  const [dispatchEmail, setDispatchEmail] = useState('');
  const [dispatchSubscribed, setDispatchSubscribed] = useState(false);

  const pulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useBodyScrollLock((isMenuOpen || Boolean(previewQuickViewProduct)) && !isPreview);

  useEffect(() => {
    setHeroImageError(false);
  }, [heroImg]);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    };
  }, []);

  // Scroll listener works smoothly across both Live Window and Customizer Preview scroll container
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
        setIsScrolled(top > 28);
        setScrollProgress(max > 0 ? Math.min(100, Math.max(0, (top / max) * 100)) : 0);
      } else {
        const top = window.scrollY;
        const max = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        setIsScrolled(top > 32);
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

  useEffect(() => {
    if (!categories.includes(activeCategory)) {
      setActiveCategory('All');
    }
  }, [categories, activeCategory]);

  useEffect(() => {
    if (!isMenuOpen && !previewQuickViewProduct) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (previewQuickViewProduct) {
          setPreviewQuickViewProduct(null);
        } else if (isMenuOpen) {
          setIsMenuOpen(false);
          burgerTriggerRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen, previewQuickViewProduct]);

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
    currentPage === 'products' ? pagination.paginatedItems : visibleItems.slice(0, 6);

  const effectiveCartCount = cartCount ?? bagCount;
  const accentColor = theme.accentTextColor;
  const footerAccentColor = theme.isDark
    ? theme.accentTextColor
    : theme.onPrimaryText === '#FFFFFF'
    ? '#E4E4E7'
    : theme.primaryColor;
  const badgeOverlayStyle: React.CSSProperties = {
    backgroundColor: theme.isDark
      ? 'rgba(8, 8, 10, 0.82)'
      : 'rgba(255, 255, 255, 0.92)',
    borderColor: theme.isDark ? 'rgba(255,255,255,0.14)' : palette.borderColor,
    color: accentColor,
  };

  const scrollToTop = useCallback(() => {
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
  }, [isPreview]);

  const navigateStorePage = useCallback(
    (page: StorefrontViewPage) => {
      setIsMenuOpen(false);
      setCurrentPage(page);
      scrollToTop();
    },
    [setCurrentPage, scrollToTop]
  );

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

  const handleAddDevice = (
    item: (typeof displayItems)[number],
    explicitVariant?: string
  ) => {
    const chosen =
      explicitVariant ??
      selectedVariants[item.product.id] ??
      item.product.variants[0]?.label;
    setBagCount((c) => c + 1);
    setCartPulse(true);
    setRecentlyAddedId(item.product.id);
    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    pulseTimerRef.current = setTimeout(() => setCartPulse(false), 450);
    addedTimerRef.current = setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === item.product.id ? null : prev));
    }, 1150);
    onAddToCart?.(item.product, chosen);
  };

  const handleInspectProduct = (product: Product, preselectedVariant?: string) => {
    if (onSelectProduct) {
      onSelectProduct(product, preselectedVariant);
      return;
    }
    setQvVariant(preselectedVariant || product.variants[0]?.label || '');
    setPreviewQuickViewProduct(product);
  };

  const leadProduct = displayItems[0];

  const menuDestinations = useMemo(() => {
    const raw = [
      {
        label: 'Store Home',
        meta: `${displayStoreName.toUpperCase()} · OVERVIEW`,
        image: heroImg,
        action: () => navigateStorePage('home'),
      },
      {
        label: 'See All Products',
        meta: `${displayItems.length} ${displayItems.length === 1 ? 'PRECISION UNIT' : 'PRECISION UNITS'}`,
        image: displayItems[0]?.product.imageUrl || heroImg,
        action: () => navigateStorePage('products'),
      },
      {
        label: 'Hardware Bag',
        meta: `${effectiveCartCount} ${effectiveCartCount === 1 ? 'UNIT SELECTED' : 'UNITS SELECTED'}`,
        image: displayItems[1]?.product.imageUrl || altFallbackImg,
        action: () => {
          setIsMenuOpen(false);
          onOpenCart?.();
        },
      },
      ...(currentBuyer
        ? [
            {
              label: 'Track Order',
              meta: 'LIVE DISPATCH TELEMETRY',
              image: displayItems[2]?.product.imageUrl || heroImg,
              action: () => {
                setIsMenuOpen(false);
                onOpenTrackOrder?.();
              },
            },
            {
              label: 'Information Settings',
              meta: hasSavedBuyerInfo ? 'SAVED DELIVERY PROFILE' : 'CHECKOUT COORDINATES',
              image: heroImg,
              action: () => navigateStorePage('info-settings'),
            },
          ]
        : []),
      {
        label: currentBuyer ? currentBuyer.name : 'Sign in / Sign up',
        meta: currentBuyer ? 'LAB MEMBER PORTAL' : 'CLIENT ACCESS',
        image: displayItems[0]?.product.imageUrl || altFallbackImg,
        action: () => {
          setIsMenuOpen(false);
          if (currentBuyer) {
            onOpenBuyerAccount?.();
          } else {
            onOpenBuyerAuth?.();
          }
        },
      },
    ];
    return raw.map((item, idx) => ({
      ...item,
      index: String(idx + 1).padStart(2, '0'),
    }));
  }, [
    displayStoreName,
    heroImg,
    displayItems,
    effectiveCartCount,
    altFallbackImg,
    currentBuyer,
    hasSavedBuyerInfo,
    navigateStorePage,
    onOpenCart,
    onOpenTrackOrder,
    onOpenBuyerAccount,
    onOpenBuyerAuth,
  ]);

  const labBenchData = useMemo(
    () => ({
      acoustic: {
        code: 'SYS // ACOUSTIC-01',
        title: `Acoustic Reference Architecture · ${primaryWord}`,
        summary: bioCopy,
        metrics: [
          { label: 'THD Distortion', value: '< 0.002%' },
          { label: 'Frequency Span', value: '5Hz – 55kHz' },
          { label: 'Catalog Units', value: `${displayItems.length} Active` },
        ],
        image: displayItems[0]?.product.imageUrl || heroImg,
      },
      tactile: {
        code: 'SYS // TACTILE-02',
        title: 'CNC 6061-T6 Billet & Gasket Precision',
        summary:
          'Five-axis CNC machining tolerances within ±0.01mm eliminate chassis ping while gasket isolation delivers pure mechanical feedback.',
        metrics: [
          { label: 'CNC Tolerance', value: '±0.01 mm' },
          { label: 'Polling Rate', value: '8,000 Hz' },
          { label: 'Alloy Grade', value: '6061-T6' },
        ],
        image: displayItems[1]?.product.imageUrl || altFallbackImg,
      },
      power: {
        code: 'SYS // POWER-03',
        title: 'Gallium Nitride IV & Thermal Dissipation',
        summary:
          'High-density GaN switching stages paired with micro-finned anodized heat sinks sustain peak output with local 24-month swap protection.',
        metrics: [
          { label: 'Peak Output', value: '240W PD 3.1' },
          { label: 'Efficiency', value: '96.4%' },
          { label: 'Warranty', value: '24 Months' },
        ],
        image: displayItems[2]?.product.imageUrl || heroImg,
      },
    }),
    [primaryWord, bioCopy, displayItems, heroImg, altFallbackImg]
  );

  const marqueeItems = useMemo(() => {
    const items = [
      store.branding.announcementEnabled && store.branding.announcementText.trim()
        ? store.branding.announcementText.trim()
        : 'Insured Express Air Courier Dispatch',
      'CNC 6061-T6 Anodized Billet Aluminum',
      'Hall-Effect 8000Hz Zero-Debounce Precision',
      store.branding.address?.trim()
        ? `Lab Hub · ${store.branding.address.trim()}`
        : '24-Month Lab Calibration Warranty',
      '30-Day Studio Audition Guarantee',
    ];
    return items;
  }, [
    store.branding.announcementEnabled,
    store.branding.announcementText,
    store.branding.address,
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

  const modalOverlayClass = isPreview
    ? 'absolute top-0 inset-x-0 z-50 h-[min(640px,86dvh)]'
    : 'fixed inset-0 z-50';

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className="flex-1 min-h-full flex flex-col relative isolate antialiased overflow-x-clip"
        style={
          {
            backgroundColor: palette.canvasBg,
            color: palette.textPrimary,
            fontFamily: theme.bodyFontFamily,
            '--lab-grid-line': palette.gridLine,
          } as React.CSSProperties
        }
      >
        {/* ================================================================
            1. UNIFIED ANNOUNCEMENT BAR + FLOATING DOCK NAVBAR STACK
               (Announcement Bar remains strictly ABOVE Floating Dock)
           ================================================================ */}
        <div
          className={`${
            isPreview ? 'sticky top-0 z-40 h-0 overflow-visible' : 'fixed top-0 inset-x-0 z-40'
          } w-full pointer-events-none`}
        >
          {hasAnnouncement && (
            <div className="pointer-events-auto">
              <TemplateAnnouncementBar store={store} theme={theme} />
            </div>
          )}

          <header className="relative px-3 sm:px-6 pt-2.5 pb-1.5 pointer-events-none">
            <div
              className={`pointer-events-auto max-w-[1440px] mx-auto relative overflow-hidden border transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] backdrop-blur-xl ${cardRadiusClass} ${
                isScrolled || currentPage !== 'home'
                  ? 'py-2 px-3 sm:py-2.5 sm:px-5'
                  : 'py-2.5 px-3.5 sm:py-3 sm:px-6'
              }`}
              style={{
                backgroundColor:
                  isScrolled || currentPage !== 'home' ? palette.dockBg : palette.dockHeroBg,
                borderColor:
                  isScrolled || currentPage !== 'home'
                    ? palette.strongBorderColor
                    : palette.borderColor,
                boxShadow: theme.isDark
                  ? '0 14px 36px -12px rgba(0, 0, 0, 0.78)'
                  : '0 12px 30px -14px rgba(15, 23, 42, 0.14)',
              }}
            >
              <div className="flex items-center justify-between gap-2 sm:gap-4">
                {/* Left Zone: Morphing Menu Trigger + Desktop Quick Nav */}
                <div className="flex items-center gap-4 min-w-0">
                  <button
                    ref={burgerTriggerRef}
                    type="button"
                    onClick={() => setIsMenuOpen((prev) => !prev)}
                    aria-label={isMenuOpen ? 'Close Lab Menu' : 'Open Lab Menu'}
                    aria-expanded={isMenuOpen}
                    className="group flex items-center gap-2.5 min-h-[40px] pr-1 focus:outline-none focus-visible:ring-2 cursor-pointer shrink-0"
                  >
                    <span
                      className={`w-9 h-9 border flex flex-col items-center justify-center gap-1.5 transition-colors ${chipRadiusClass}`}
                      style={{
                        backgroundColor: palette.subtleBg,
                        borderColor: isMenuOpen ? theme.primaryColor : palette.strongBorderColor,
                      }}
                    >
                      <span
                        className={`block h-[1.5px] transition-all duration-300 ${
                          isMenuOpen ? 'w-4 translate-y-[3.75px] rotate-45' : 'w-4'
                        }`}
                        style={{
                          backgroundColor: isMenuOpen ? accentColor : palette.textPrimary,
                        }}
                      />
                      <span
                        className={`block h-[1.5px] transition-all duration-300 ${
                          isMenuOpen
                            ? 'w-4 -translate-y-[3.75px] -rotate-45'
                            : 'w-2.5 group-hover:w-4'
                        }`}
                        style={{
                          backgroundColor: isMenuOpen ? accentColor : palette.textPrimary,
                        }}
                      />
                    </span>
                    {!isMobile && (
                      <span
                        className="hidden sm:inline font-mono text-[11px] uppercase tracking-[0.18em]"
                        style={{ color: palette.textMuted }}
                      >
                        Menu
                      </span>
                    )}
                  </button>

                  {!isMobile && (
                    <nav
                      aria-label="Primary Hardware Navigation"
                      className="hidden xl:flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.16em]"
                    >
                      <button
                        type="button"
                        onClick={() => navigateStorePage('products')}
                        className="transition-colors whitespace-nowrap cursor-pointer"
                        style={{
                          color: currentPage === 'products' ? accentColor : palette.textMuted,
                        }}
                      >
                        See All Products
                      </button>
                      {currentBuyer && (
                        <button
                          type="button"
                          onClick={onOpenTrackOrder}
                          className="transition-colors whitespace-nowrap cursor-pointer hover:opacity-80"
                          style={{ color: palette.textMuted }}
                        >
                          Track Order
                        </button>
                      )}
                    </nav>
                  )}
                </div>

                {/* Center Zone: Non-clipping Brand Logo + Wordmark */}
                <button
                  type="button"
                  onClick={() => navigateStorePage('home')}
                  className="flex items-center justify-center gap-2.5 min-w-0 py-0.5 cursor-pointer group focus:outline-none focus-visible:ring-2"
                >
                  {store.branding.logoImageUrl ? (
                    <span
                      className={`w-8 h-8 p-0.5 border flex items-center justify-center shrink-0 overflow-hidden transition-transform duration-200 group-hover:scale-105 ${chipRadiusClass}`}
                      style={{
                        backgroundColor: palette.subtleBg,
                        borderColor: palette.borderColor,
                      }}
                    >
                      <img
                        src={store.branding.logoImageUrl}
                        alt={`${displayStoreName} logo`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </span>
                  ) : (
                    <span
                      className={`w-7 h-7 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${chipRadiusClass}`}
                      style={{
                        backgroundColor: theme.primaryColor,
                        color: theme.onPrimaryText,
                      }}
                    >
                      <Cpu className="w-3.5 h-3.5" />
                    </span>
                  )}
                  <span
                    className={`font-bold uppercase tracking-[0.16em] sm:tracking-[0.22em] leading-snug py-0.5 truncate ${
                      isMobile ? 'text-xs max-w-[140px]' : 'text-sm sm:text-lg max-w-[260px]'
                    }`}
                    style={{
                      fontFamily: theme.headingFontFamily,
                      color: palette.textPrimary,
                    }}
                  >
                    {primaryWord}
                    {accentWord && (
                      <>
                        {' '}
                        <span
                          className="font-mono font-normal opacity-80"
                          style={{ color: accentColor }}
                        >
                          //
                        </span>{' '}
                        {accentWord}
                      </>
                    )}
                  </span>
                </button>

                {/* Right Zone: Buyer Portal + Tactile Bag */}
                <div className="flex items-center gap-2 shrink-0">
                  {!isMobile && (
                    <button
                      type="button"
                      onClick={() =>
                        currentBuyer ? onOpenBuyerAccount?.() : onOpenBuyerAuth?.()
                      }
                      className={`hidden md:inline-flex items-center gap-2 h-9 px-3 border font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap ${controlRadiusClass}`}
                      style={{
                        backgroundColor: palette.subtleBg,
                        borderColor: palette.borderColor,
                        color: palette.textPrimary,
                      }}
                    >
                      <User className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
                      <span className="max-w-[100px] truncate">
                        {currentBuyer ? currentBuyer.name : 'Sign in'}
                      </span>
                    </button>
                  )}

                  <motion.button
                    type="button"
                    whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                    onClick={onOpenCart}
                    aria-label="Open Hardware Bag"
                    className={`flex items-center gap-2 h-9 px-2.5 sm:px-3.5 font-mono text-[11px] uppercase tracking-[0.14em] font-semibold transition-all cursor-pointer shrink-0 ${controlRadiusClass}`}
                    style={{
                      backgroundColor: theme.primaryColor,
                      color: theme.onPrimaryText,
                    }}
                  >
                    <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                    {!isMobile && <span className="hidden sm:inline">Bag</span>}
                    <motion.span
                      key={effectiveCartCount}
                      initial={prefersReduced ? false : { scale: cartPulse ? 1.25 : 0.9 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 460, damping: 20 }}
                      className={`inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 text-[10px] font-bold tabular-nums leading-none ${chipRadiusClass}`}
                      style={{
                        backgroundColor: palette.innerWellBg,
                        color: palette.textPrimary,
                      }}
                    >
                      {effectiveCartCount}
                    </motion.span>
                  </motion.button>
                </div>
              </div>

              {/* Scroll Progress Telemetry Line */}
              <div
                aria-hidden="true"
                className="absolute bottom-0 inset-x-0 h-[2px] opacity-25"
                style={{ backgroundColor: palette.borderColor }}
              />
              <div
                aria-hidden="true"
                className="absolute bottom-0 inset-x-0 h-[2px] origin-left transition-transform duration-150"
                style={{
                  backgroundColor: theme.primaryColor,
                  transform: `scaleX(${scrollProgress / 100})`,
                }}
              />
            </div>
          </header>

          {/* ================================================================
              2. COMPACT FLOATING MENU DRAWER (ICON-ONLY DISMISS + IMAGE PREVIEW)
             ================================================================ */}
          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={`${displayStoreName} Lab Navigation`}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24, ease: HARDWARE_EASE }}
                className={`${modalOverlayClass} pointer-events-auto flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto overscroll-contain`}
              >
                <div
                  onClick={() => setIsMenuOpen(false)}
                  className="absolute inset-0 bg-black/75 backdrop-blur-lg"
                />

                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: -14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.97 }}
                  transition={{ duration: 0.28, ease: HARDWARE_EASE }}
                  className={`relative z-10 w-full max-w-2xl border p-4 sm:p-6 shadow-2xl ${cardRadiusClass}`}
                  style={{
                    backgroundColor: palette.cardBg,
                    borderColor: palette.strongBorderColor,
                    color: palette.textPrimary,
                  }}
                >
                  <div
                    className="flex items-center justify-between border-b pb-3.5 mb-3.5"
                    style={{ borderColor: palette.borderColor }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        burgerTriggerRef.current?.focus();
                      }}
                      aria-label="Dismiss Menu"
                      className={`w-10 h-10 border flex items-center justify-center hover:rotate-90 transition-all duration-300 cursor-pointer ${chipRadiusClass}`}
                      style={{
                        backgroundColor: palette.subtleBg,
                        borderColor: palette.strongBorderColor,
                        color: palette.textPrimary,
                      }}
                    >
                      <X className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateStorePage('home')}
                      className="font-bold tracking-[0.18em] text-sm sm:text-base uppercase truncate px-2 cursor-pointer"
                      style={{ fontFamily: theme.headingFontFamily }}
                    >
                      {primaryWord}
                      {accentWord && (
                        <>
                          {' '}
                          <span className="font-mono font-normal" style={{ color: accentColor }}>
                            //
                          </span>{' '}
                          {accentWord}
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        onOpenCart?.();
                      }}
                      className="font-mono text-[11px] uppercase tracking-[0.14em] min-h-[38px] px-2 transition-opacity hover:opacity-80 cursor-pointer whitespace-nowrap"
                      style={{ color: palette.textMuted }}
                    >
                      Bag [{effectiveCartCount}]
                    </button>
                  </div>

                  <div
                    className={`grid gap-4 items-center ${
                      isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-12'
                    }`}
                  >
                    <nav className="sm:col-span-7 flex flex-col gap-1.5">
                      {menuDestinations.map((item, idx) => {
                        const isHovered = hoveredMenuIdx === idx;
                        return (
                          <motion.button
                            key={item.index}
                            type="button"
                            onMouseEnter={() => setHoveredMenuIdx(idx)}
                            onFocus={() => setHoveredMenuIdx(idx)}
                            onClick={item.action}
                            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              delay: prefersReduced ? 0 : 0.04 + idx * 0.04,
                              duration: 0.28,
                              ease: HARDWARE_EASE,
                            }}
                            className={`group flex items-center justify-between gap-3 px-3.5 py-2.5 border text-left transition-colors cursor-pointer ${controlRadiusClass}`}
                            style={{
                              backgroundColor: isHovered ? palette.subtleBg : 'transparent',
                              borderColor: isHovered ? theme.primaryColor : 'transparent',
                            }}
                          >
                            <div className="flex items-baseline gap-3 min-w-0">
                              <span
                                className="font-mono text-[11px] font-semibold shrink-0"
                                style={{ color: accentColor }}
                              >
                                /{item.index}
                              </span>
                              <div className="min-w-0">
                                <span
                                  className="text-base sm:text-lg font-semibold tracking-tight block truncate"
                                  style={{
                                    fontFamily: theme.headingFontFamily,
                                    color: palette.textPrimary,
                                  }}
                                >
                                  {item.label}
                                </span>
                                <span
                                  className="font-mono text-[10px] tracking-[0.14em] block truncate"
                                  style={{ color: palette.textDim }}
                                >
                                  {item.meta}
                                </span>
                              </div>
                            </div>
                            <ArrowUpRight
                              className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              style={{ color: accentColor }}
                            />
                          </motion.button>
                        );
                      })}
                    </nav>

                    {!isMobile && (
                      <div className="hidden sm:block sm:col-span-5">
                        <div
                          className={`relative aspect-[4/4.4] overflow-hidden border ${mediaRadiusClass}`}
                          style={{
                            backgroundColor: palette.innerWellBg,
                            borderColor: palette.strongBorderColor,
                          }}
                        >
                          <img
                            src={
                              menuDestinations[
                                Math.min(hoveredMenuIdx, menuDestinations.length - 1)
                              ]?.image || heroImg
                            }
                            alt={displayStoreName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-all duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />
                          <div className="absolute bottom-3 inset-x-3 flex items-center justify-between font-mono text-[10px] text-white/90">
                            <span className="truncate pr-2">
                              {
                                menuDestinations[
                                  Math.min(hoveredMenuIdx, menuDestinations.length - 1)
                                ]?.label
                              }
                            </span>
                            <span className="shrink-0 font-bold" style={{ color: accentColor }}>
                              /
                              {
                                menuDestinations[
                                  Math.min(hoveredMenuIdx, menuDestinations.length - 1)
                                ]?.index
                              }
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div
                    className="mt-4 pt-3 border-t flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] gap-2"
                    style={{ borderColor: palette.borderColor, color: palette.textDim }}
                  >
                    <span className="truncate">
                      {store.branding.address?.trim() || 'CNC Hardware Laboratory'}
                    </span>
                    <span className="shrink-0 truncate max-w-[160px]">{domainLabel}</span>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ================================================================
              PREVIEW-ONLY BOTTOM-SHEET SPECIFICATION QUICK-VIEW FALLBACK
              (Anchored inside top sticky stack so opening adds zero scroll height)
             ================================================================ */}
          <AnimatePresence>
            {previewQuickViewProduct && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setPreviewQuickViewProduct(null)}
                className={`${modalOverlayClass} pointer-events-auto bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-6`}
              >
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.98 }}
                  transition={{ duration: 0.25, ease: HARDWARE_EASE }}
                  onClick={(e) => e.stopPropagation()}
                  className={`relative w-full max-w-4xl border shadow-2xl grid grid-cols-1 md:grid-cols-2 max-h-[84vh] overflow-y-auto ${cardRadiusClass}`}
                  style={{
                    backgroundColor: palette.cardBg,
                    borderColor: palette.strongBorderColor,
                    color: palette.textPrimary,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setPreviewQuickViewProduct(null)}
                    aria-label="Close Specification Modal"
                    className={`absolute top-3.5 right-3.5 z-20 w-10 h-10 border flex items-center justify-center hover:rotate-90 transition-all duration-300 cursor-pointer ${chipRadiusClass}`}
                    style={{
                      backgroundColor: palette.subtleBg,
                      borderColor: palette.strongBorderColor,
                      color: palette.textPrimary,
                    }}
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div
                    className="relative aspect-[16/10] md:aspect-auto overflow-hidden"
                    style={{ backgroundColor: palette.innerWellBg }}
                  >
                    <img
                      src={previewQuickViewProduct.imageUrl || fallbackImg}
                      alt={previewQuickViewProduct.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-3.5 left-3.5 px-2.5 py-1 border font-mono text-[10px] tracking-[0.16em] font-semibold backdrop-blur-md ${chipRadiusClass}`}
                      style={badgeOverlayStyle}
                    >
                      {previewQuickViewProduct.sku}
                    </span>
                  </div>

                  <div className="p-5 sm:p-8 flex flex-col justify-between gap-5">
                    <div>
                      <span
                        className="font-mono text-[10px] uppercase tracking-[0.18em] font-semibold"
                        style={{ color: accentColor }}
                      >
                        {previewQuickViewProduct.category}
                      </span>
                      <h2
                        className="text-xl sm:text-3xl font-bold mt-1"
                        style={{ fontFamily: theme.headingFontFamily }}
                      >
                        {previewQuickViewProduct.name}
                      </h2>
                      <p className="font-mono text-lg sm:text-xl font-bold mt-1.5 tabular-nums">
                        {formatCurrency(previewQuickViewProduct.finalPrice, currency)}
                      </p>
                      <p
                        className="text-xs sm:text-sm leading-relaxed mt-3"
                        style={{ color: palette.textMuted }}
                      >
                        {previewQuickViewProduct.description}
                      </p>

                      {previewQuickViewProduct.variants.length > 0 && (
                        <div className="mt-5">
                          <span
                            className="font-mono text-[10px] uppercase tracking-[0.16em] block mb-2"
                            style={{ color: palette.textDim }}
                          >
                            Configuration:{' '}
                            <strong style={{ color: palette.textPrimary }}>{qvVariant}</strong>
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {previewQuickViewProduct.variants.map((v) => {
                              const active = qvVariant === v.label;
                              return (
                                <button
                                  key={v.id}
                                  type="button"
                                  onClick={() => setQvVariant(v.label)}
                                  className={`min-h-[38px] px-3 py-1.5 border font-mono text-xs transition-all cursor-pointer ${chipRadiusClass}`}
                                  style={
                                    active
                                      ? {
                                          backgroundColor: theme.primaryColor,
                                          borderColor: theme.primaryColor,
                                          color: theme.onPrimaryText,
                                          fontWeight: 700,
                                        }
                                      : {
                                          backgroundColor: palette.innerWellBg,
                                          borderColor: palette.borderColor,
                                          color: palette.textMuted,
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

                      <div
                        className="mt-5 pt-4 border-t space-y-2 font-mono text-[11px]"
                        style={{ borderColor: palette.borderColor }}
                      >
                        <div className="flex justify-between gap-3">
                          <span style={{ color: palette.textDim }}>SKU</span>
                          <span>{previewQuickViewProduct.sku}</span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span style={{ color: palette.textDim }}>CHASSIS</span>
                          <span>CNC Anodized 6061-T6</span>
                        </div>
                        <div className="flex justify-between gap-3">
                          <span style={{ color: palette.textDim }}>WARRANTY</span>
                          <span>24-Month Lab Swap</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const matched = displayItems.find(
                          (i) => i.product.id === previewQuickViewProduct.id
                        );
                        if (matched) {
                          handleAddDevice(matched, qvVariant);
                        }
                        setPreviewQuickViewProduct(null);
                      }}
                      className={`w-full min-h-[46px] py-3.5 px-6 font-mono text-xs uppercase tracking-[0.18em] font-bold transition-opacity hover:opacity-90 cursor-pointer ${controlRadiusClass}`}
                      style={{
                        backgroundColor: theme.primaryColor,
                        color: theme.onPrimaryText,
                      }}
                    >
                      Add Unit to Bag &mdash;{' '}
                      {formatCurrency(previewQuickViewProduct.finalPrice, currency)}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ================================================================
            VIEW A: DEDICATED "SEE ALL PRODUCTS" CATALOG ARCHIVE
           ================================================================ */}
        {currentPage === 'products' && (
          <motion.main
            key="flagship-products-view"
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: HARDWARE_EASE }}
            className={`flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pb-20 ${
              hasAnnouncement ? 'pt-32 sm:pt-36' : 'pt-24 sm:pt-28'
            }`}
          >
            <div
              className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b"
              style={{ borderColor: palette.borderColor }}
            >
              <button
                type="button"
                onClick={() => navigateStorePage('home')}
                className="inline-flex items-center gap-2 min-h-[42px] font-mono text-xs uppercase tracking-[0.16em] hover:opacity-80 transition-opacity cursor-pointer"
                style={{ color: accentColor }}
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Back to {displayStoreName}</span>
              </button>

              <p
                className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em]"
                style={{ color: palette.textDim }}
              >
                ARCHIVE /{' '}
                <span className="font-semibold" style={{ color: accentColor }}>
                  ALL PRODUCTS
                </span>
              </p>
            </div>

            <div className="py-7 sm:py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <span
                  className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] mb-2"
                  style={{ color: accentColor }}
                >
                  <Cpu className="w-3.5 h-3.5 shrink-0" />
                  <span>Hardware Inventory</span>
                </span>
                <h1
                  className={`font-bold tracking-tight text-balance ${
                    isMobile ? 'text-3xl' : 'text-3xl sm:text-5xl lg:text-6xl'
                  }`}
                  style={{ fontFamily: theme.headingFontFamily }}
                >
                  See All Products
                </h1>
              </div>

              <p
                className="max-w-md text-xs sm:text-sm leading-relaxed"
                style={{ color: palette.textMuted }}
              >
                {bioCopy}
              </p>
            </div>

            {displayItems.length > 0 && (
              <div
                className="space-y-4 pb-7 mb-7 border-b"
                style={{ borderColor: palette.borderColor }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-xl">
                    <Search
                      className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      style={{ color: palette.textDim }}
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search hardware, SKU, or category..."
                      aria-label="Search hardware catalog"
                      className={`w-full min-h-[44px] pl-10 pr-10 py-2.5 border text-sm focus:outline-none focus:ring-2 transition-colors ${controlRadiusClass}`}
                      style={{
                        backgroundColor: palette.cardBg,
                        borderColor: palette.borderColor,
                        color: palette.textPrimary,
                      }}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className={`absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center cursor-pointer ${chipRadiusClass}`}
                        style={{
                          backgroundColor: palette.subtleBg,
                          color: palette.textMuted,
                        }}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <p
                    className="font-mono text-[11px] uppercase tracking-[0.16em] tabular-nums shrink-0"
                    style={{ color: palette.textMuted }}
                  >
                    {visibleItems.length === 0
                      ? '0 UNITS MATCHED'
                      : `SHOWING ${pagination.startItem}–${pagination.endItem} OF ${visibleItems.length} UNITS`}
                  </p>
                </div>

                {/* Wrap-friendly Category Filter Bar (Zero horizontal scroll) */}
                <div
                  className="flex flex-wrap items-center gap-2"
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
                        className={`px-3.5 py-2 border font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap ${controlRadiusClass}`}
                        style={
                          active
                            ? {
                                backgroundColor: theme.primaryColor,
                                borderColor: theme.primaryColor,
                                color: theme.onPrimaryText,
                                fontWeight: 700,
                              }
                            : {
                                backgroundColor: palette.cardBg,
                                borderColor: palette.borderColor,
                                color: palette.textMuted,
                              }
                        }
                      >
                        {cat}{' '}
                        <span className="tabular-nums opacity-75">({count})</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {renderHardwareCatalogGrid({
              displayItemsCount: displayItems.length,
              visibleItemsCount: visibleItems.length,
              displayedItems,
              isMobile,
              prefersReduced: Boolean(prefersReduced),
              tabDirection,
              animationKey: `${activeCategory}::${pagination.page}::${searchQuery.trim()}`,
              currency,
              fallbackImg,
              palette,
              theme,
              accentColor,
              cardRadiusClass,
              mediaRadiusClass,
              controlRadiusClass,
              chipRadiusClass,
              selectedVariants,
              recentlyAddedId,
              onSelectVariant: (productId, label) =>
                setSelectedVariants((prev) => ({ ...prev, [productId]: label })),
              onResetFilters: () => {
                setActiveCategory('All');
                setSearchQuery('');
              },
              onInspectProduct: handleInspectProduct,
              onAddDevice: handleAddDevice,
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
            VIEW B: NEO-INDUSTRIAL HARDWARE ATELIER HOMEPAGE
           ================================================================ */}
        {currentPage === 'home' && (
          <main className="flex-1 flex flex-col">
            {/* 3. HERO STAGE (ARCHITECTURAL GRID + SPLIT BENTO SHOWCASE) */}
            <section
              className={`relative flagship-lab-grid flex flex-col justify-between overflow-hidden px-4 sm:px-8 pb-12 sm:pb-16 ${
                hasAnnouncement ? 'pt-32 sm:pt-36' : 'pt-24 sm:pt-32'
              } ${isPreview ? 'min-h-[560px]' : 'min-h-[84svh] lg:min-h-[88svh]'}`}
            >
              {/* Subtle Ambient Radial Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 right-0 w-[340px] sm:w-[600px] h-[340px] sm:h-[600px] rounded-full blur-[120px] sm:blur-[140px]"
                style={{
                  backgroundColor: theme.primaryColor,
                  opacity: theme.isDark ? 0.14 : 0.1,
                }}
              />

              <div
                className={`relative z-10 max-w-[1440px] mx-auto w-full grid gap-8 lg:gap-12 items-center my-auto ${
                  isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
                }`}
              >
                {/* Right / Top Showcase Column (Floating Hardware Stage Card) */}
                <div className={`${isMobile ? 'order-1' : 'order-1 lg:order-2 lg:col-span-5'}`}>
                  <div
                    className={`${
                      !isMobile && !prefersReduced ? 'sm:flagship-levitate' : ''
                    } relative border p-3 sm:p-4 shadow-2xl ${cardRadiusClass}`}
                    style={{
                      backgroundColor: palette.cardBg,
                      borderColor: palette.strongBorderColor,
                    }}
                  >
                    <FlagshipBorderBeam
                      size={128}
                      duration={7}
                      borderWidth={1.5}
                      borderRadiusPx={heroBorderRadiusPx}
                      colorFrom={accentColor}
                      colorTo={theme.primaryColor}
                    />

                    <div
                      className={`relative aspect-[16/11] sm:aspect-[4/4.2] overflow-hidden ${mediaRadiusClass}`}
                      style={{ backgroundColor: palette.innerWellBg }}
                    >
                      {!heroImageError ? (
                        <img
                          src={heroImg}
                          alt={heroTitle}
                          referrerPolicy="no-referrer"
                          onError={() => setHeroImageError(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="w-full h-full flex flex-col items-center justify-center p-6 text-center"
                          style={{
                            background:
                              'radial-gradient(circle at 30% 25%, #1f2937 0%, #111115 60%, #08080a 100%)',
                          }}
                        >
                          <Cpu className="w-10 h-10 mb-2 opacity-60" style={{ color: accentColor }} />
                          <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/70">
                            {displayStoreName}
                          </span>
                        </div>
                      )}

                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/30"
                      />

                      {/* Top Equalizer Telemetry Strip */}
                      <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                        <div className="px-2.5 py-1 rounded-lg bg-black/75 backdrop-blur-md border border-white/10 flex items-center gap-2">
                          <div className="flex items-end gap-[2px] h-2.5" aria-hidden="true">
                            <span
                              className="w-[2px] h-full flagship-eq-bar-1"
                              style={{ backgroundColor: accentColor }}
                            />
                            <span
                              className="w-[2px] h-full flagship-eq-bar-2"
                              style={{ backgroundColor: accentColor }}
                            />
                            <span
                              className="w-[2px] h-full flagship-eq-bar-3"
                              style={{ backgroundColor: accentColor }}
                            />
                            <span
                              className="w-[2px] h-full flagship-eq-bar-4"
                              style={{ backgroundColor: accentColor }}
                            />
                          </div>
                          <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.14em] text-white/90 truncate max-w-[140px]">
                            {leadProduct ? `${leadProduct.product.sku} // QC` : 'LAB // SERIES 04'}
                          </span>
                        </div>

                        {leadProduct && (
                          <span
                            className={`px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.12em] tabular-nums ${chipRadiusClass}`}
                            style={{
                              backgroundColor: theme.primaryColor,
                              color: theme.onPrimaryText,
                            }}
                          >
                            {formatCurrency(leadProduct.product.finalPrice, currency)}
                          </span>
                        )}
                      </div>

                      {/* Bottom Floating Spotlight Control */}
                      {leadProduct && (
                        <div
                          className={`absolute bottom-3 inset-x-3 p-3 sm:p-3.5 backdrop-blur-xl border border-white/15 flex items-center justify-between gap-3 ${mediaRadiusClass}`}
                          style={{ backgroundColor: 'rgba(17, 17, 21, 0.90)' }}
                        >
                          <div className="min-w-0">
                            <span
                              className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider block truncate"
                              style={{ color: accentColor }}
                            >
                              Flagship Unit &middot; {leadProduct.product.category}
                            </span>
                            <p
                              className="font-semibold text-xs sm:text-sm text-white truncate"
                              style={{ fontFamily: theme.headingFontFamily }}
                            >
                              {leadProduct.product.name}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleInspectProduct(
                                leadProduct.product,
                                selectedVariants[leadProduct.product.id] ??
                                  leadProduct.product.variants[0]?.label
                              )
                            }
                            className={`min-h-[38px] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] font-bold shrink-0 cursor-pointer transition-opacity hover:opacity-90 ${chipRadiusClass}`}
                            style={{
                              backgroundColor: theme.primaryColor,
                              color: theme.onPrimaryText,
                            }}
                          >
                            Inspect
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Left / Bottom Editorial Headline + CTAs + Metrics Strip */}
                <div
                  className={`${
                    isMobile ? 'order-2' : 'order-2 lg:order-1 lg:col-span-7'
                  } space-y-5 sm:space-y-6`}
                >
                  <FlagshipBlurFade delay={0} offset={6}>
                    <div
                      className={`inline-flex items-center gap-2 px-3 py-1.5 border font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] ${chipRadiusClass}`}
                      style={{
                        backgroundColor: palette.cardBg,
                        borderColor: palette.strongBorderColor,
                        color: accentColor,
                      }}
                    >
                      <Cpu className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {displayStoreName} &middot; Industrial Hardware Lab
                      </span>
                    </div>
                  </FlagshipBlurFade>

                  <FlagshipBlurFade delay={0.05} offset={8}>
                    <h1
                      className={`font-bold leading-[1.04] tracking-tight text-balance ${
                        isMobile
                          ? 'text-[1.95rem]'
                          : 'text-3xl sm:text-5xl lg:text-6xl xl:text-[4rem]'
                      }`}
                      style={{
                        fontFamily: theme.headingFontFamily,
                        color: palette.textPrimary,
                      }}
                    >
                      {heroTitle}
                    </h1>
                  </FlagshipBlurFade>

                  {heroSubtitle && (
                    <FlagshipBlurFade delay={0.1} offset={8}>
                      <p
                        className="max-w-xl text-xs sm:text-base leading-relaxed"
                        style={{ color: palette.textMuted }}
                      >
                        {heroSubtitle}
                      </p>
                    </FlagshipBlurFade>
                  )}

                  <FlagshipBlurFade delay={0.14} offset={6}>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <FlagshipShimmerCta
                        href="#flagship-hardware"
                        label={heroCtaLabel}
                        backgroundColor={theme.primaryColor}
                        textColor={theme.onPrimaryText}
                        shimmerColor={
                          theme.onPrimaryText === '#FFFFFF'
                            ? 'rgba(255,255,255,0.68)'
                            : 'rgba(8,8,10,0.32)'
                        }
                        radiusClass={controlRadiusClass}
                        icon={<ArrowUpRight className="w-4 h-4 shrink-0" />}
                      />

                      <a
                        href="#lab-architecture"
                        className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2.5 border font-mono text-xs uppercase tracking-[0.16em] transition-colors hover:opacity-85 ${controlRadiusClass}`}
                        style={{
                          backgroundColor: palette.cardBg,
                          borderColor: palette.strongBorderColor,
                          color: palette.textPrimary,
                        }}
                      >
                        <SlidersHorizontal
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: accentColor }}
                        />
                        <span>Inspect Engineering</span>
                      </a>
                    </div>
                  </FlagshipBlurFade>

                  {/* 3-Column Tabular Telemetry Strip */}
                  <FlagshipBlurFade delay={0.18} offset={6}>
                    <div
                      className="pt-4 grid grid-cols-3 gap-3 max-w-lg border-t tabular-nums"
                      style={{ borderColor: palette.borderColor }}
                    >
                      <div>
                        <span
                          className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.14em] block"
                          style={{ color: palette.textDim }}
                        >
                          TOLERANCE
                        </span>
                        <span
                          className="font-bold text-lg sm:text-2xl mt-0.5 block"
                          style={{ fontFamily: theme.headingFontFamily }}
                        >
                          &plusmn;0.01
                          <span
                            className="text-[11px] font-mono ml-0.5"
                            style={{ color: accentColor }}
                          >
                            mm
                          </span>
                        </span>
                      </div>

                      <div>
                        <span
                          className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.14em] block"
                          style={{ color: palette.textDim }}
                        >
                          ARCHIVE
                        </span>
                        <span
                          className="font-bold text-lg sm:text-2xl mt-0.5 block"
                          style={{ fontFamily: theme.headingFontFamily }}
                        >
                          <FlagshipNumberTicker value={displayItems.length} />
                          <span
                            className="text-[11px] font-mono ml-1"
                            style={{ color: accentColor }}
                          >
                            {displayItems.length === 1 ? 'Unit' : 'Units'}
                          </span>
                        </span>
                      </div>

                      <div>
                        <span
                          className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.14em] block"
                          style={{ color: palette.textDim }}
                        >
                          ACTIVE BAG
                        </span>
                        <button
                          type="button"
                          onClick={onOpenCart}
                          className="font-bold text-lg sm:text-2xl mt-0.5 block hover:underline cursor-pointer text-left"
                          style={{
                            fontFamily: theme.headingFontFamily,
                            color: accentColor,
                          }}
                        >
                          <FlagshipNumberTicker value={effectiveCartCount} /> &rarr;
                        </button>
                      </div>
                    </div>
                  </FlagshipBlurFade>
                </div>
              </div>
            </section>

            {/* 4. SEAMLESS SPECIFICATION MARQUEE */}
            <FlagshipSpecMarquee
              items={marqueeItems}
              textColor={palette.textMuted}
              accentColor={accentColor}
              borderColor={palette.borderColor}
              backgroundColor={palette.sectionBg}
            />

            {/* 5. CURATED HARDWARE ARCHIVE GRID */}
            <section
              id="flagship-hardware"
              className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-14 sm:py-24"
            >
              <div
                className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-7 border-b"
                style={{ borderColor: palette.borderColor }}
              >
                <div>
                  <span
                    className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] mb-2"
                    style={{ color: accentColor }}
                  >
                    <Layers className="w-3.5 h-3.5 shrink-0" />
                    <span>Curated Hardware Archive</span>
                  </span>
                  <h2
                    className={`font-bold tracking-tight ${
                      isMobile ? 'text-2xl' : 'text-3xl sm:text-5xl'
                    }`}
                    style={{ fontFamily: theme.headingFontFamily }}
                  >
                    Featured Instruments
                  </h2>
                </div>

                {displayItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => navigateStorePage('products')}
                    className="group self-start sm:self-end inline-flex items-center gap-2 min-h-[40px] font-mono text-xs uppercase tracking-[0.16em] hover:opacity-80 transition-opacity cursor-pointer"
                    style={{ color: accentColor }}
                  >
                    <span>
                      See All {displayItems.length}{' '}
                      {displayItems.length === 1 ? 'Unit' : 'Units'}
                    </span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                )}
              </div>

              {/* Filter Tabs (No Horizontal Scrollbar) + Optional Search */}
              {displayItems.length > 0 && (
                <div
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-5 mb-7 border-b"
                  style={{ borderColor: palette.borderColor }}
                >
                  <div
                    className="flex flex-wrap items-center gap-1.5"
                    role="tablist"
                    aria-label="Filter instruments by series"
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
                          className={`relative px-3.5 py-2 border font-mono text-[11px] uppercase tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer ${controlRadiusClass}`}
                          style={
                            active
                              ? {
                                  backgroundColor: theme.primaryColor,
                                  borderColor: theme.primaryColor,
                                  color: theme.onPrimaryText,
                                  fontWeight: 700,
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
                              layoutId="flagship-category-bubble"
                              transition={{ type: 'spring', bounce: 0.18, duration: 0.38 }}
                              className={`absolute inset-0 z-0 ${controlRadiusClass}`}
                              style={{ backgroundColor: theme.primaryColor }}
                            />
                          )}
                          <span className="relative z-10">
                            {cat} <span className="tabular-nums opacity-75">{count}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {showSearchBar && (
                    <div className="relative w-full sm:w-64 shrink-0">
                      <Search
                        className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: palette.textDim }}
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search SKU, hardware..."
                        aria-label="Search instruments"
                        className={`w-full min-h-[40px] pl-9 pr-3 py-1.5 border text-xs focus:outline-none focus:ring-2 ${controlRadiusClass}`}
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

              {renderHardwareCatalogGrid({
                displayItemsCount: displayItems.length,
                visibleItemsCount: visibleItems.length,
                displayedItems,
                isMobile,
                prefersReduced: Boolean(prefersReduced),
                tabDirection,
                animationKey: `${activeCategory}::${searchQuery.trim()}`,
                currency,
                fallbackImg,
                palette,
                theme,
                accentColor,
                cardRadiusClass,
                mediaRadiusClass,
                controlRadiusClass,
                chipRadiusClass,
                selectedVariants,
                recentlyAddedId,
                onSelectVariant: (productId, label) =>
                  setSelectedVariants((prev) => ({ ...prev, [productId]: label })),
                onResetFilters: () => {
                  setActiveCategory('All');
                  setSearchQuery('');
                },
                onInspectProduct: handleInspectProduct,
                onAddDevice: handleAddDevice,
              })}

              {displayItems.length > 0 && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={() => navigateStorePage('products')}
                    className={`w-full sm:w-auto sm:mx-auto inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3.5 border font-mono text-xs uppercase tracking-[0.18em] font-semibold transition-colors hover:opacity-90 cursor-pointer ${controlRadiusClass}`}
                    style={{
                      backgroundColor: palette.cardBg,
                      borderColor: palette.strongBorderColor,
                      color: palette.textPrimary,
                    }}
                  >
                    <span>See All Products ({displayItems.length})</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" style={{ color: accentColor }} />
                  </button>
                </div>
              )}
            </section>

            {/* 6. R&D TELEMETRY BENCH (INTERACTIVE 3-TAB LAB + STORE BIO) */}
            <section
              id="lab-architecture"
              className="border-y py-14 sm:py-24"
              style={{
                backgroundColor: palette.sectionBg,
                borderColor: palette.borderColor,
              }}
            >
              <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
                <div
                  className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-7 border-b"
                  style={{ borderColor: palette.borderColor }}
                >
                  <div>
                    <span
                      className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] mb-2"
                      style={{ color: accentColor }}
                    >
                      <Radio className="w-3.5 h-3.5 shrink-0" />
                      <span>R&amp;D Telemetry Bench</span>
                    </span>
                    <h2
                      className={`font-bold tracking-tight ${
                        isMobile ? 'text-2xl' : 'text-3xl sm:text-5xl'
                      }`}
                      style={{ fontFamily: theme.headingFontFamily }}
                    >
                      Engineered by {displayStoreName}
                    </h2>
                  </div>

                  <div
                    className={`grid grid-cols-3 sm:inline-flex p-1 border w-full sm:w-auto ${controlRadiusClass}`}
                    style={{
                      backgroundColor: palette.cardBg,
                      borderColor: palette.strongBorderColor,
                    }}
                  >
                    {(
                      [
                        { id: 'acoustic', label: 'Acoustic', Icon: Volume2 },
                        { id: 'tactile', label: 'Tactile', Icon: Cpu },
                        { id: 'power', label: 'GaN Power', Icon: Zap },
                      ] as const
                    ).map((tab) => {
                      const TabIcon = tab.Icon;
                      const active = activeLabTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveLabTab(tab.id)}
                          className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 sm:px-4 py-1.5 font-mono text-[10px] sm:text-xs uppercase tracking-[0.12em] transition-all cursor-pointer ${chipRadiusClass}`}
                          style={
                            active
                              ? {
                                  backgroundColor: theme.primaryColor,
                                  color: theme.onPrimaryText,
                                  fontWeight: 700,
                                }
                              : {
                                  color: palette.textMuted,
                                }
                          }
                        >
                          <TabIcon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeLabTab}
                    initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: HARDWARE_EASE }}
                    className={`mt-8 grid gap-6 sm:gap-10 items-center ${
                      isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
                    }`}
                  >
                    <div className="lg:col-span-6">
                      <div
                        className={`relative aspect-[16/10] overflow-hidden border ${cardRadiusClass}`}
                        style={{
                          backgroundColor: palette.innerWellBg,
                          borderColor: palette.strongBorderColor,
                        }}
                      >
                        <img
                          src={labBenchData[activeLabTab].image}
                          alt={labBenchData[activeLabTab].title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-tr from-black/75 via-transparent to-transparent"
                        />
                        <span
                          className={`absolute top-3 left-3 px-2.5 py-1 border font-mono text-[10px] tracking-[0.18em] backdrop-blur-md ${chipRadiusClass}`}
                          style={badgeOverlayStyle}
                        >
                          {labBenchData[activeLabTab].code}
                        </span>
                      </div>
                    </div>

                    <div className="lg:col-span-6 space-y-4 sm:space-y-6">
                      <h3
                        className={`font-bold leading-tight text-balance ${
                          isMobile ? 'text-2xl' : 'text-2xl sm:text-4xl'
                        }`}
                        style={{ fontFamily: theme.headingFontFamily }}
                      >
                        {labBenchData[activeLabTab].title}
                      </h3>
                      <p
                        className="text-xs sm:text-base leading-relaxed"
                        style={{ color: palette.textMuted }}
                      >
                        {labBenchData[activeLabTab].summary}
                      </p>

                      <div className="grid grid-cols-3 gap-2.5 sm:gap-4 pt-2 tabular-nums">
                        {labBenchData[activeLabTab].metrics.map((m) => (
                          <div
                            key={m.label}
                            className={`p-3 sm:p-4 border ${mediaRadiusClass}`}
                            style={{
                              backgroundColor: palette.cardBg,
                              borderColor: palette.borderColor,
                            }}
                          >
                            <span
                              className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] block truncate"
                              style={{ color: palette.textDim }}
                            >
                              {m.label}
                            </span>
                            <span
                              className="text-sm sm:text-xl font-bold mt-1 block truncate"
                              style={{
                                fontFamily: theme.headingFontFamily,
                                color: accentColor,
                              }}
                            >
                              {m.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </section>

            {/* 7. HARDWARE SERVICE & CALIBRATION COMMITMENTS */}
            <section className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-14 sm:py-20">
              <div
                className={`grid gap-6 ${
                  isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
                }`}
              >
                {[
                  {
                    Icon: Truck,
                    title: 'Insured Express Air Courier',
                    desc: 'Shock-isolated archival cases shipped via insured same-day dispatch across metro corridors.',
                  },
                  {
                    Icon: ShieldCheck,
                    title: '24-Month Calibration Warranty',
                    desc: 'Every serialized instrument includes bench servicing, firmware support, and certified spare parts.',
                  },
                  {
                    Icon: Sparkles,
                    title: '30-Day Studio Audition',
                    desc: 'Test our acoustic and mechanical hardware in your real desk workflow with seamless exchanges.',
                  },
                ].map((pillar, idx) => {
                  const IconComp = pillar.Icon;
                  return (
                    <motion.div
                      key={pillar.title}
                      initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.45,
                        delay: prefersReduced ? 0 : idx * 0.08,
                        ease: HARDWARE_EASE,
                      }}
                      className={`p-6 sm:p-7 border ${cardRadiusClass}`}
                      style={{
                        backgroundColor: palette.cardBg,
                        borderColor: palette.borderColor,
                      }}
                    >
                      <IconComp
                        className="w-6 h-6 mb-4"
                        style={{ color: accentColor }}
                      />
                      <h3
                        className="text-lg sm:text-xl font-semibold mb-2"
                        style={{ fontFamily: theme.headingFontFamily }}
                      >
                        {pillar.title}
                      </h3>
                      <p
                        className="text-xs sm:text-sm leading-relaxed"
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
            8. NEO-INDUSTRIAL FOOTER (100% CUSTOMIZABLE DETAILS)
           ================================================================ */}
        <footer
          className="border-t pt-16 pb-10 px-4 sm:px-8 mt-auto text-[#F4F4F6]"
          style={{
            backgroundColor: palette.footerBg,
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
              {/* Brand Column + Batch Dispatch Subscription */}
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
                  <div
                    className="font-bold text-xl sm:text-2xl tracking-[0.2em] uppercase"
                    style={{ fontFamily: theme.headingFontFamily }}
                  >
                    {primaryWord}
                    {accentWord && (
                      <>
                        {' '}
                        <span
                          className="font-mono font-normal"
                          style={{ color: footerAccentColor }}
                        >
                          //
                        </span>{' '}
                        {accentWord}
                      </>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#9CA3AF] max-w-sm leading-relaxed">
                  {bioCopy}
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!dispatchEmail.trim()) return;
                    setDispatchSubscribed(true);
                    setDispatchEmail('');
                  }}
                  className="flex items-center gap-2 max-w-md pt-1"
                >
                  <input
                    type="email"
                    required
                    value={dispatchEmail}
                    onChange={(e) => {
                      setDispatchEmail(e.target.value);
                      if (dispatchSubscribed) setDispatchSubscribed(false);
                    }}
                    placeholder="engineer@domain.com"
                    aria-label="Hardware dispatch newsletter email"
                    className={`flex-1 min-h-[42px] px-4 py-2.5 bg-[#111115] border border-[#272730] text-xs sm:text-sm text-[#F4F4F6] placeholder:text-[#52525B] focus:outline-none focus:ring-1 ${controlRadiusClass}`}
                    style={{ '--tw-ring-color': footerAccentColor } as React.CSSProperties}
                  />
                  <button
                    type="submit"
                    className={`min-h-[42px] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] font-bold transition-opacity hover:opacity-90 cursor-pointer shrink-0 ${controlRadiusClass}`}
                    style={{
                      backgroundColor: theme.primaryColor,
                      color: theme.onPrimaryText,
                    }}
                  >
                    Join
                  </button>
                </form>

                {dispatchSubscribed && (
                  <p className="font-mono text-xs text-emerald-400 flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>Subscribed to {displayStoreName} batch allocations.</span>
                  </p>
                )}
              </div>

              {/* Navigation, Laboratories/Address & Social Links */}
              <div
                className={`lg:col-span-7 grid gap-8 text-xs ${
                  isMobile ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'
                }`}
              >
                <div className="space-y-3">
                  <p className="font-mono uppercase tracking-[0.2em] text-[#71717A]">Directory</p>
                  <ul className="space-y-2.5 text-[#A1A1AA]">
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
                        Hardware Bag ({effectiveCartCount})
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
                  <p className="font-mono uppercase tracking-[0.2em] text-[#71717A]">
                    Lab &amp; Contact
                  </p>
                  <div className="space-y-2.5 text-[#A1A1AA]">
                    {store.branding.address?.trim() ? (
                      <p className="flex items-start gap-2 leading-relaxed">
                        <MapPin
                          className="w-3.5 h-3.5 mt-0.5 shrink-0"
                          style={{ color: footerAccentColor }}
                        />
                        <span>{store.branding.address.trim()}</span>
                      </p>
                    ) : (
                      <p>Add workshop address inside Contact &amp; Links.</p>
                    )}
                    {store.branding.contactNumber?.trim() && (
                      <p className="flex items-center gap-2 font-mono tabular-nums">
                        <Phone
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: footerAccentColor }}
                        />
                        <span>{store.branding.contactNumber.trim()}</span>
                      </p>
                    )}
                    <p className="flex items-center gap-2 font-mono text-[11px] text-[#71717A] truncate">
                      <Globe className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{domainLabel}</span>
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="font-mono uppercase tracking-[0.2em] text-[#71717A]">
                    Follow Lab
                  </p>
                  {footerSocials.length > 0 ? (
                    <ul className="space-y-2 text-[#A1A1AA]">
                      {footerSocials.map((soc) => (
                        <li key={soc.label} className="flex items-center gap-2">
                          <span className="font-semibold text-white">{soc.label}:</span>
                          <span className="truncate">{soc.value}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[#71717A]">
                      Add social links inside Store Customizer.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-[#71717A]">
              <p>
                &copy; {new Date().getFullYear()} {displayStoreName}. Powered by mystore
              </p>
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-2 text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
              >
                <span>Return Top</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

/* ── Grid Renderer & Interactive Specular 3D Tilt Hardware Card ──────────── */

interface RenderHardwareCatalogArgs {
  displayItemsCount: number;
  visibleItemsCount: number;
  displayedItems: ReturnType<typeof getDisplayProductsForTemplate>;
  isMobile: boolean;
  prefersReduced: boolean;
  tabDirection: number;
  animationKey: string;
  currency: StorefrontTemplateProps['currency'];
  fallbackImg: string;
  palette: LabSurfacePalette;
  theme: ResolvedThemeTokens;
  accentColor: string;
  cardRadiusClass: string;
  mediaRadiusClass: string;
  controlRadiusClass: string;
  chipRadiusClass: string;
  selectedVariants: Record<string, string>;
  recentlyAddedId: string | null;
  onSelectVariant: (productId: string, label: string) => void;
  onResetFilters: () => void;
  onInspectProduct: (product: Product, preselectedVariant?: string) => void;
  onAddDevice: (
    item: ReturnType<typeof getDisplayProductsForTemplate>[number],
    explicitVariant?: string
  ) => void;
}

function renderHardwareCatalogGrid({
  displayItemsCount,
  visibleItemsCount,
  displayedItems,
  isMobile,
  prefersReduced,
  tabDirection,
  animationKey,
  currency = 'PHP',
  fallbackImg,
  palette,
  theme,
  accentColor,
  cardRadiusClass,
  mediaRadiusClass,
  controlRadiusClass,
  chipRadiusClass,
  selectedVariants,
  recentlyAddedId,
  onSelectVariant,
  onResetFilters,
  onInspectProduct,
  onAddDevice,
}: RenderHardwareCatalogArgs) {
  if (displayItemsCount === 0) {
    return (
      <div
        className={`border py-12 px-5 text-center space-y-2 ${cardRadiusClass}`}
        style={{ backgroundColor: palette.cardBg, borderColor: palette.borderColor }}
      >
        <p
          className="text-base font-semibold"
          style={{ fontFamily: theme.headingFontFamily, color: palette.textPrimary }}
        >
          No hardware units published yet
        </p>
        <p className="text-xs" style={{ color: palette.textMuted }}>
          Instruments added to this storefront will appear in your lab archive.
        </p>
      </div>
    );
  }

  if (visibleItemsCount === 0) {
    return (
      <div
        className={`border py-14 px-5 text-center space-y-3 ${cardRadiusClass}`}
        style={{ backgroundColor: palette.cardBg, borderColor: palette.borderColor }}
      >
        <p
          className="text-lg font-semibold"
          style={{ fontFamily: theme.headingFontFamily, color: palette.textPrimary }}
        >
          No hardware units match your filter
        </p>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: palette.textDim }}>
          Clear your search query or reset the series filter.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className={`mt-1 min-h-[42px] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] font-bold cursor-pointer ${controlRadiusClass}`}
          style={{
            backgroundColor: theme.primaryColor,
            color: theme.onPrimaryText,
          }}
        >
          Reset Filters
        </button>
      </div>
    );
  }

  return (
    <AnimatePresence mode="popLayout" custom={tabDirection} initial={false}>
      <motion.div
        key={animationKey}
        custom={tabDirection}
        initial={prefersReduced ? false : { opacity: 0, x: 18 * tabDirection }}
        animate={{ opacity: 1, x: 0 }}
        exit={prefersReduced ? undefined : { opacity: 0, x: -18 * tabDirection }}
        transition={{ duration: 0.24, ease: HARDWARE_EASE }}
        className={`grid gap-4 sm:gap-6 ${
          isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {displayedItems.map((item, idx) => (
          <FlagshipHardwareCard
            key={item.product.id}
            item={item}
            specPreset={UNIT_SPECS_PRESETS[idx % UNIT_SPECS_PRESETS.length]}
            isMobile={isMobile}
            prefersReduced={prefersReduced}
            currency={currency}
            fallbackImg={fallbackImg}
            palette={palette}
            theme={theme}
            accentColor={accentColor}
            cardRadiusClass={cardRadiusClass}
            mediaRadiusClass={mediaRadiusClass}
            controlRadiusClass={controlRadiusClass}
            chipRadiusClass={chipRadiusClass}
            selectedVariant={
              selectedVariants[item.product.id] ?? item.product.variants[0]?.label ?? ''
            }
            isJustAdded={recentlyAddedId === item.product.id}
            onSelectVariant={(label) => onSelectVariant(item.product.id, label)}
            onInspect={(chosen) => onInspectProduct(item.product, chosen || undefined)}
            onAdd={() => onAddDevice(item)}
          />
        ))}
      </motion.div>
    </AnimatePresence>
  );
}

interface FlagshipHardwareCardProps {
  item: ReturnType<typeof getDisplayProductsForTemplate>[number];
  specPreset: (typeof UNIT_SPECS_PRESETS)[number];
  isMobile: boolean;
  prefersReduced: boolean;
  currency: StorefrontTemplateProps['currency'];
  fallbackImg: string;
  palette: LabSurfacePalette;
  theme: ResolvedThemeTokens;
  accentColor: string;
  cardRadiusClass: string;
  mediaRadiusClass: string;
  controlRadiusClass: string;
  chipRadiusClass: string;
  selectedVariant: string;
  isJustAdded: boolean;
  onSelectVariant: (label: string) => void;
  onInspect: (chosenVariant: string) => void;
  onAdd: () => void;
}

function FlagshipHardwareCard({
  item,
  specPreset,
  isMobile,
  prefersReduced,
  currency = 'PHP',
  fallbackImg,
  palette,
  theme,
  accentColor,
  cardRadiusClass,
  mediaRadiusClass,
  controlRadiusClass,
  chipRadiusClass,
  selectedVariant,
  isJustAdded,
  onSelectVariant,
  onInspect,
  onAdd,
}: FlagshipHardwareCardProps) {
  const { product } = item;
  const cardRef = useRef<HTMLElement>(null);
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({});
  const [glarePos, setGlarePos] = useState<{ x: number; y: number; opacity: number }>({
    x: 50,
    y: 50,
    opacity: 0,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced || isMobile) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
      return;
    }
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -4;
    const rotateY = ((x - centerX) / centerX) * 4;

    setTiltStyle({
      transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(
        2
      )}deg) scale3d(1.01, 1.01, 1.01)`,
    });
    setGlarePos({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      opacity: theme.isDark ? 0.16 : 0.12,
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
    });
    setGlarePos((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        ...tiltStyle,
        backgroundColor: palette.cardBg,
        borderColor: palette.borderColor,
      }}
      className={`group relative border overflow-hidden transition-all duration-300 ease-out flex flex-col justify-between ${cardRadiusClass}`}
    >
      {/* Dynamic Specular Pointer Highlight (Fine Pointer Only) */}
      {!isMobile && !prefersReduced && (
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
          style={{
            opacity: glarePos.opacity,
            background: `radial-gradient(circle 250px at ${glarePos.x}% ${glarePos.y}%, ${theme.primaryColor}, transparent 80%)`,
          }}
        />
      )}

      {/* Recessed Machined Image Viewport */}
      <button
        type="button"
        onClick={() => onInspect(selectedVariant)}
        className="relative aspect-[16/11] sm:aspect-[4/3] w-full overflow-hidden block cursor-pointer text-left"
        style={{ backgroundColor: palette.innerWellBg }}
      >
        <img
          src={product.imageUrl || fallbackImg}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25"
        />

        {/* Top Telemetry Strip */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2 z-10">
          <span
            className={`px-2 py-0.5 border font-mono text-[10px] tracking-[0.14em] font-semibold backdrop-blur-md ${chipRadiusClass}`}
            style={{
              backgroundColor: theme.isDark
                ? 'rgba(8, 8, 10, 0.82)'
                : 'rgba(255, 255, 255, 0.92)',
              borderColor: theme.isDark ? 'rgba(255,255,255,0.14)' : palette.borderColor,
              color: accentColor,
            }}
          >
            {product.sku}
          </span>

          {product.discountPercent > 0 ? (
            <span
              className={`px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] font-bold ${chipRadiusClass}`}
              style={{
                backgroundColor: theme.primaryColor,
                color: theme.onPrimaryText,
              }}
            >
              -{product.discountPercent}% OFF
            </span>
          ) : product.isFeatured ? (
            <span
              className={`px-2 py-0.5 bg-white/95 text-[#08080A] font-mono text-[9px] uppercase tracking-[0.12em] font-bold ${chipRadiusClass}`}
            >
              Featured
            </span>
          ) : null}
        </div>

        {/* Bottom Hover Spec Strip + Quick Inspect Arrow */}
        <div className="absolute bottom-2.5 inset-x-3 z-10 flex items-center justify-between gap-2 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-300">
          <span
            className={`px-2 py-0.5 bg-black/80 backdrop-blur-md border border-white/10 font-mono text-[10px] text-white/90 truncate max-w-[78%] ${chipRadiusClass}`}
          >
            {specPreset.architecture}
          </span>
          <span
            className={`w-7 h-7 flex items-center justify-center shrink-0 ${chipRadiusClass}`}
            style={{
              backgroundColor: theme.primaryColor,
              color: theme.onPrimaryText,
            }}
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </button>

      {/* Metadata, Variants & Touch-Friendly Action Dock */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.14em] mb-1">
            <span className="truncate" style={{ color: palette.textMuted }}>
              {product.category}
            </span>
            <div className="flex items-baseline gap-1.5 tabular-nums shrink-0">
              <span
                className="font-bold text-sm"
                style={{ color: palette.textPrimary }}
              >
                {formatCurrency(product.finalPrice, currency)}
              </span>
              {product.discountPercent > 0 && (
                <span className="text-[10px] line-through" style={{ color: palette.textDim }}>
                  {formatCurrency(product.basePrice, currency)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onInspect(selectedVariant)}
            className="text-left block w-full cursor-pointer"
          >
            <h3
              className="text-lg sm:text-xl font-semibold leading-snug hover:opacity-80 transition-opacity truncate"
              style={{
                fontFamily: theme.headingFontFamily,
                color: palette.textPrimary,
              }}
            >
              {product.name}
            </h3>
          </button>

          <p
            className="text-xs mt-1 line-clamp-2 leading-relaxed"
            style={{ color: palette.textMuted }}
          >
            {product.description}
          </p>
        </div>

        <div className="space-y-3">
          {product.variants.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {product.variants.slice(0, 3).map((variant) => {
                const active = selectedVariant === variant.label;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => onSelectVariant(variant.label)}
                    className={`px-2.5 py-1 border font-mono text-[10px] transition-colors cursor-pointer ${chipRadiusClass}`}
                    style={
                      active
                        ? {
                            backgroundColor: theme.primaryColor,
                            borderColor: theme.primaryColor,
                            color: theme.onPrimaryText,
                            fontWeight: 700,
                          }
                        : {
                            backgroundColor: palette.innerWellBg,
                            borderColor: palette.borderColor,
                            color: palette.textMuted,
                          }
                    }
                  >
                    {variant.label}
                  </button>
                );
              })}
            </div>
          )}

          <div
            className="pt-3.5 border-t flex items-center justify-between gap-2"
            style={{ borderColor: palette.borderColor }}
          >
            <span
              className="font-mono text-[10px] truncate"
              style={{ color: palette.textDim }}
            >
              {specPreset.io}
            </span>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onInspect(selectedVariant)}
                className={`min-h-[38px] px-3 py-1.5 border font-mono text-[10px] uppercase tracking-[0.14em] transition-colors hover:opacity-85 cursor-pointer ${chipRadiusClass}`}
                style={{
                  backgroundColor: palette.subtleBg,
                  borderColor: palette.borderColor,
                  color: palette.textPrimary,
                }}
              >
                Specs
              </button>

              <motion.button
                type="button"
                whileTap={prefersReduced ? undefined : { scale: 0.95 }}
                onClick={onAdd}
                className={`min-h-[38px] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] font-bold transition-colors hover:opacity-90 cursor-pointer inline-flex items-center gap-1 ${chipRadiusClass}`}
                style={{
                  backgroundColor: theme.primaryColor,
                  color: theme.onPrimaryText,
                }}
              >
                {isJustAdded ? (
                  <>
                    <Check className="w-3 h-3 shrink-0" />
                    <span>Added</span>
                  </>
                ) : (
                  <span>Add +</span>
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
