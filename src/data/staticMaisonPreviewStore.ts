import heroEditorialImg from '../assets/images/pro_maison_editorial_1795350684392.jpg';
import apparelImg from '../assets/images/template_clothing_apparel_1795032349980.jpg';
import trouserPleatImg from '../assets/images/editorial_trouser_pleat_1796520284747.jpg';
import merinoKnitImg from '../assets/images/editorial_merino_knit_1796520284888.jpg';
import silkShirtImg from '../assets/images/editorial_silk_shirt_1796520284861.jpg';
import leatherBagImg from '../assets/images/editorial_leather_bag_1796520285461.jpg';
import { INDUSTRY_TEMPLATES } from './templates';
import { Product, Store } from '../types/schema';

const PREVIEW_TIMESTAMP = '2026-01-15T08:00:00.000Z';
const EDITORIAL_META = INDUSTRY_TEMPLATES['clothing-editorial-pro'];

export const STATIC_MAISON_PREVIEW_STORE: Store = {
  id: 'static-preview-maison-editorial',
  ownerId: 'static-preview-owner',
  name: 'Vespera Maison',
  slug: 'vespera-maison',
  domainUrl: 'mystore.com/preview/maison-editorial',
  templateId: 'clothing-editorial-pro',
  status: 'published',
  branding: {
    ...EDITORIAL_META.defaultBranding,
    buttonStyle: 'rounded',
    heroBannerUrl: heroEditorialImg,
  },
  createdAt: PREVIEW_TIMESTAMP,
  updatedAt: PREVIEW_TIMESTAMP,
};

export const STATIC_MAISON_PREVIEW_PRODUCTS: Product[] = [
  {
    id: 'static-maison-01',
    storeId: STATIC_MAISON_PREVIEW_STORE.id,
    name: 'Belted European Flax Duster Coat',
    description:
      'Unlined longline duster tailored from heavyweight Belgian linen with horn buttons and wide storm lapels.',
    category: 'Tailored Outerwear',
    basePrice: 5500,
    discountType: 'percentage',
    discountValue: 10,
    discountPercent: 10,
    finalPrice: 4950,
    sku: 'VM-OUT-001',
    stock: 14,
    imageUrl: heroEditorialImg,
    variants: [
      { id: 'vm-01-xs', label: 'XS', attributeName: 'Size', value: 'XS', priceDelta: 0, stock: 3 },
      { id: 'vm-01-s', label: 'S', attributeName: 'Size', value: 'S', priceDelta: 0, stock: 5 },
      { id: 'vm-01-m', label: 'M', attributeName: 'Size', value: 'M', priceDelta: 0, stock: 4 },
      { id: 'vm-01-l', label: 'L', attributeName: 'Size', value: 'L', priceDelta: 0, stock: 2 },
    ],
    isFeatured: true,
    isAvailable: true,
    createdAt: PREVIEW_TIMESTAMP,
    updatedAt: PREVIEW_TIMESTAMP,
  },
  {
    id: 'static-maison-02',
    storeId: STATIC_MAISON_PREVIEW_STORE.id,
    name: 'Double-Pleated Architectural Trouser',
    description:
      'High-waisted wide trouser cut with deep forward pleats and crisp pressed crease in breathable oat flax.',
    category: 'Wide Trousers',
    basePrice: 3150,
    discountType: 'none',
    discountValue: 0,
    discountPercent: 0,
    finalPrice: 3150,
    sku: 'VM-TRS-002',
    stock: 22,
    imageUrl: trouserPleatImg,
    variants: [
      { id: 'vm-02-28', label: '28', attributeName: 'Size', value: '28', priceDelta: 0, stock: 5 },
      { id: 'vm-02-30', label: '30', attributeName: 'Size', value: '30', priceDelta: 0, stock: 8 },
      { id: 'vm-02-32', label: '32', attributeName: 'Size', value: '32', priceDelta: 0, stock: 6 },
      { id: 'vm-02-34', label: '34', attributeName: 'Size', value: '34', priceDelta: 0, stock: 3 },
    ],
    isFeatured: true,
    isAvailable: true,
    createdAt: PREVIEW_TIMESTAMP,
    updatedAt: PREVIEW_TIMESTAMP,
  },
  {
    id: 'static-maison-03',
    storeId: STATIC_MAISON_PREVIEW_STORE.id,
    name: 'Fine-Gauge Merino Knit Polo',
    description:
      '16-gauge combed merino knit with clean open placket, mother-of-pearl buttons, and soft ribbed cuffs.',
    category: 'Silk & Knitwear',
    basePrice: 2490,
    discountType: 'none',
    discountValue: 0,
    discountPercent: 0,
    finalPrice: 2490,
    sku: 'VM-KNT-003',
    stock: 18,
    imageUrl: merinoKnitImg,
    variants: [
      { id: 'vm-03-s', label: 'S · Ecru', attributeName: 'Size', value: 'S', priceDelta: 0, stock: 6 },
      { id: 'vm-03-m', label: 'M · Ecru', attributeName: 'Size', value: 'M', priceDelta: 0, stock: 7 },
      { id: 'vm-03-l', label: 'L · Ecru', attributeName: 'Size', value: 'L', priceDelta: 0, stock: 5 },
    ],
    isFeatured: true,
    isAvailable: true,
    createdAt: PREVIEW_TIMESTAMP,
    updatedAt: PREVIEW_TIMESTAMP,
  },
  {
    id: 'static-maison-04',
    storeId: STATIC_MAISON_PREVIEW_STORE.id,
    name: 'Obsidian Raw Silk Atelier Overshirt',
    description:
      'Boxy stand-collar overshirt woven from matte slubbed raw silk with French-seamed interior finishing.',
    category: 'Silk & Knitwear',
    basePrice: 3650,
    discountType: 'percentage',
    discountValue: 12,
    discountPercent: 12,
    finalPrice: 3212,
    sku: 'VM-SLK-004',
    stock: 11,
    imageUrl: silkShirtImg,
    variants: [
      { id: 'vm-04-s', label: 'S', attributeName: 'Size', value: 'S', priceDelta: 0, stock: 4 },
      { id: 'vm-04-m', label: 'M', attributeName: 'Size', value: 'M', priceDelta: 0, stock: 4 },
      { id: 'vm-04-l', label: 'L', attributeName: 'Size', value: 'L', priceDelta: 0, stock: 3 },
    ],
    isFeatured: false,
    isAvailable: true,
    createdAt: PREVIEW_TIMESTAMP,
    updatedAt: PREVIEW_TIMESTAMP,
  },
  {
    id: 'static-maison-05',
    storeId: STATIC_MAISON_PREVIEW_STORE.id,
    name: 'Structured Linen Suiting Jacket',
    description:
      'Soft-shouldered single-breasted blazer in breathable washed flax tailored for tropical layering.',
    category: 'Linen Suiting',
    basePrice: 4400,
    discountType: 'none',
    discountValue: 0,
    discountPercent: 0,
    finalPrice: 4400,
    sku: 'VM-SUT-005',
    stock: 9,
    imageUrl: apparelImg,
    variants: [
      { id: 'vm-05-s', label: 'S', attributeName: 'Size', value: 'S', priceDelta: 0, stock: 3 },
      { id: 'vm-05-m', label: 'M', attributeName: 'Size', value: 'M', priceDelta: 0, stock: 4 },
      { id: 'vm-05-l', label: 'L', attributeName: 'Size', value: 'L', priceDelta: 0, stock: 2 },
    ],
    isFeatured: false,
    isAvailable: true,
    createdAt: PREVIEW_TIMESTAMP,
    updatedAt: PREVIEW_TIMESTAMP,
  },
  {
    id: 'static-maison-06',
    storeId: STATIC_MAISON_PREVIEW_STORE.id,
    name: 'Vegetable-Tanned Espresso Crossbody',
    description:
      'Hand-stitched full-grain saddle leather satchel with solid brushed brass clasp and adjustable strap.',
    category: 'Leather Goods',
    basePrice: 4850,
    discountType: 'none',
    discountValue: 0,
    discountPercent: 0,
    finalPrice: 4850,
    sku: 'VM-LTH-006',
    stock: 7,
    imageUrl: leatherBagImg,
    variants: [
      { id: 'vm-06-esp', label: 'Espresso', attributeName: 'Color', value: 'Espresso', priceDelta: 0, stock: 5 },
      { id: 'vm-06-obs', label: 'Obsidian', attributeName: 'Color', value: 'Obsidian', priceDelta: 0, stock: 2 },
    ],
    isFeatured: true,
    isAvailable: true,
    createdAt: PREVIEW_TIMESTAMP,
    updatedAt: PREVIEW_TIMESTAMP,
  },
];
