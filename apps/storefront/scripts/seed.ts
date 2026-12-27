import { loadEnvConfig } from '@next/env';
import { createClient } from '@supabase/supabase-js';

// Load environment variables from .env.local
loadEnvConfig(process.cwd());

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    'Please define NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) inside .env.local'
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const seedProducts = [
  {
    name: 'Classic Aviator Gold',
    slug: 'classic-aviator-gold',
    brand: 'Ray-Ban',
    category: 'sunglasses',
    frame_shape: 'aviator',
    price: 8500,
    mrp: 10500,
    stock_count: 15,
    images: [
      'https://placehold.co/800x600?text=Aviator+Gold+Front',
      'https://placehold.co/800x600?text=Aviator+Gold+Side',
      'https://placehold.co/800x600?text=Aviator+Gold+Model',
    ],
    description:
      'The timeless Ray-Ban Aviator Classic sunglasses originally designed for U.S. aviators in 1937. Currently one of the most iconic sunglass models in the world.',
    features: [
      '100% UV Protection',
      'Metal Frame',
      'Adjustable nose pads',
      'Includes premium case',
    ],
    is_new_arrival: true,
  },
  {
    name: 'Retro Wayfarer Classic',
    slug: 'retro-wayfarer-classic',
    brand: 'Ray-Ban',
    category: 'sunglasses',
    frame_shape: 'square',
    price: 6500,
    mrp: 8000,
    stock_count: 22,
    images: [
      'https://placehold.co/800x600?text=Wayfarer+Black',
      'https://placehold.co/800x600?text=Wayfarer+Black+Side',
    ],
    description:
      'The Original Wayfarer Classic is the most recognizable style in the history of sunglasses.',
    features: ['Polarized Lenses', 'Acetate Frame', 'Durable build'],
    is_new_arrival: false,
  },
  {
    name: 'Titanium Rimless Elegance',
    slug: 'titanium-rimless-elegance',
    brand: 'Dey Premium',
    category: 'eyeglasses',
    frame_shape: 'rectangle',
    price: 3499,
    mrp: 5000,
    stock_count: 8,
    images: [
      'https://placehold.co/800x600?text=Titanium+Rimless+1',
      'https://placehold.co/800x600?text=Titanium+Rimless+2',
    ],
    description:
      'Ultra-lightweight rimless glasses made from aerospace-grade titanium. Perfect for professionals looking for a minimalist aesthetic.',
    features: [
      'Lightweight Titanium',
      'Hypoallergenic',
      'Flexible temples',
      'Anti-reflective coating compatible',
    ],
    is_new_arrival: true,
  },
  {
    name: 'Blue Block Pro Mac',
    slug: 'blue-block-pro-mac',
    brand: 'Dey Basics',
    category: 'computer-glasses',
    frame_shape: 'round',
    price: 1499,
    mrp: 2999,
    stock_count: 50,
    images: [
      'https://placehold.co/800x600?text=Blue+Block+Round',
      'https://placehold.co/800x600?text=Blue+Block+Model',
    ],
    description:
      'Protect your eyes from digital strain with our premium Blue Block lenses. Features a stylish round frame.',
    features: [
      'Blue Light Filtering',
      'TR90 Flexible Frame',
      'Reduces eye strain',
      'Zero power lenses',
    ],
    is_new_arrival: false,
  },
  {
    name: 'Cat Eye Diva',
    slug: 'cat-eye-diva',
    brand: 'Vogue',
    category: 'eyeglasses',
    frame_shape: 'cat-eye',
    price: 4290,
    mrp: 4290,
    stock_count: 12,
    images: [
      'https://placehold.co/800x600?text=Cat+Eye+Tortoiseshell',
      'https://placehold.co/800x600?text=Cat+Eye+Side',
    ],
    description:
      'Make a statement with these bold cat-eye frames. Features a beautiful tortoiseshell pattern that adds warmth to any face shape.',
    features: ['Premium Acetate', 'Spring Hinges', 'Fashion-forward design'],
    is_new_arrival: true,
  },
  {
    name: 'Clubmaster Classic',
    slug: 'clubmaster-classic',
    brand: 'Ray-Ban',
    category: 'eyeglasses',
    frame_shape: 'clubmaster',
    price: 7200,
    mrp: 9000,
    stock_count: 18,
    images: [
      'https://placehold.co/800x600?text=Clubmaster+Front',
      'https://placehold.co/800x600?text=Clubmaster+Detail',
    ],
    description:
      'Retro and timeless. Inspired by the 50s, the unmistakable design of the Clubmaster Classic is worn by cultural intellectuals.',
    features: ['Half-rim design', 'Adjustable nose pads', 'Classic styling'],
    is_new_arrival: false,
  },
  {
    name: 'Geometric Gold Wire',
    slug: 'geometric-gold-wire',
    brand: 'Dey Premium',
    category: 'eyeglasses',
    frame_shape: 'geometric',
    price: 2499,
    mrp: 3500,
    stock_count: 30,
    images: [
      'https://placehold.co/800x600?text=Geometric+Gold',
      'https://placehold.co/800x600?text=Geometric+Angle',
    ],
    description:
      'Stand out from the crowd with these delicate but striking geometric wire frames in a soft gold finish.',
    features: ['Stainless Steel', 'Unique angular shape', 'Very lightweight'],
    is_new_arrival: true,
  },
  {
    name: 'Holbrook Sport Performance',
    slug: 'holbrook-sport-performance',
    brand: 'Oakley',
    category: 'sports-glasses',
    frame_shape: 'square',
    price: 9500,
    mrp: 12000,
    stock_count: 5,
    images: [
      'https://placehold.co/800x600?text=Oakley+Holbrook',
      'https://placehold.co/800x600?text=Oakley+Side',
    ],
    description:
      'Holbrook is a timeless, classic design fused with modern Oakley technology. Perfect for high performance and everyday wear.',
    features: [
      'Prizm™ Lenses',
      'O Matter™ frame material',
      'High Definition Optics',
    ],
    is_new_arrival: false,
  },
  {
    name: 'Kids Flexi Safe',
    slug: 'kids-flexi-safe',
    brand: 'Dey Kids',
    category: 'kids-glasses',
    frame_shape: 'rectangle',
    price: 999,
    mrp: 1500,
    stock_count: 45,
    images: [
      'https://placehold.co/800x600?text=Kids+Flexi+Blue',
      'https://placehold.co/800x600?text=Kids+Flexi+Bend',
    ],
    description:
      'Unbreakable and ultra-flexible frames designed specifically for active kids. Safe, non-toxic materials.',
    features: [
      '180 degree flexible hinge',
      'Non-toxic silicone',
      'Includes strap',
    ],
    is_new_arrival: false,
  },
  {
    name: 'Daily Disposables (30 Pack)',
    slug: 'daily-disposables-30',
    brand: 'Acuvue',
    category: 'contact-lenses',
    frame_shape: 'round',
    price: 1800,
    mrp: 2200,
    stock_count: 100,
    images: [
      'https://placehold.co/800x600?text=Contact+Lenses+Box',
      'https://placehold.co/800x600?text=Contact+Lenses+Blister',
    ],
    description:
      'Experience fresh, comfortable vision every day with Acuvue Moist daily disposable contact lenses.',
    features: ['LACREON Technology', 'UV Blocking', '30 lenses per box'],
    is_new_arrival: false,
  },
  {
    name: 'Reading Pro +2.00',
    slug: 'reading-pro-200',
    brand: 'Dey Basics',
    category: 'reading-glasses',
    frame_shape: 'rectangle',
    price: 799,
    mrp: 1200,
    stock_count: 60,
    images: ['https://placehold.co/800x600?text=Reading+Glasses'],
    description:
      'Compact, durable reading glasses with premium scratch-resistant lenses.',
    features: ['+2.00 Power', 'Scratch-resistant', 'Compact carrying case'],
    is_new_arrival: false,
  },
  {
    name: 'Aviator Optical',
    slug: 'aviator-optical',
    brand: 'Ray-Ban',
    category: 'eyeglasses',
    frame_shape: 'aviator',
    price: 6500,
    mrp: 7500,
    stock_count: 12,
    images: ['https://placehold.co/800x600?text=Aviator+Optical'],
    description:
      'The iconic Aviator shape, now available as optical frames. Command attention in the boardroom.',
    features: ['Metal frame', 'Large fit', 'Adjustable nose pads'],
    is_new_arrival: true,
  },
];

async function seedDB() {
  try {
    console.log('Clearing existing products in Supabase...');
    const { error: deleteError } = await supabase
      .from('products')
      .delete()
      .gt('id', 0);

    if (deleteError) throw deleteError;

    console.log('Inserting seed products...');
    const processedProducts = seedProducts.map((p) => {
      const discount_percent =
        p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
      return { ...p, discount_percent };
    });

    const { error: insertError } = await supabase
      .from('products')
      .insert(processedProducts);

    if (insertError) throw insertError;

    console.log(`Successfully seeded ${processedProducts.length} products!`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDB();
