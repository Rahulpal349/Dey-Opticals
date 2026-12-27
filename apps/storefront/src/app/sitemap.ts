import { MetadataRoute } from 'next';
import { createPublicClient } from '@/lib/supabase/public';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://deyopticals.com';

  const routes = [
    '',
    '/products',
    '/home-eye-test',
    '/contact',
    '/about',
    '/shipping-policy',
    '/return-policy',
    '/privacy-policy',
    '/terms',
    '/faq',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  try {
    const supabase = createPublicClient();
    const { data: products, error } = await supabase
      .from('products')
      .select('slug, updated_at');

    if (error) throw error;

    const productRoutes = (products ?? []).map((product) => ({
      url: `${baseUrl}/products/${product.slug}`,
      lastModified: product.updated_at
        ? new Date(product.updated_at).toISOString()
        : new Date().toISOString(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    }));

    return [...routes, ...productRoutes];
  } catch (error) {
    console.error('Failed to generate sitemap:', error);
    return routes;
  }
}
