import { Metadata } from 'next';
import ProductDetailClient from './ProductDetailClient';
import { createPublicClient } from '@/lib/supabase/public';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  try {
    const supabase = createPublicClient();
    const { data: product } = await supabase
      .from('products')
      .select('name, description, images')
      .eq('slug', params.slug)
      .maybeSingle();

    if (!product) {
      return {
        title: 'Product Not Found | Dey Opticals',
      };
    }

    const image = product.images?.[0] || '/banner1.jpg';
    const desc = product.description.slice(0, 160);

    return {
      title: `${product.name} | Dey Opticals`,
      description: desc,
      alternates: {
        canonical: `/products/${params.slug}`,
      },
      openGraph: {
        title: `${product.name} | Dey Opticals`,
        description: desc,
        images: [
          {
            url: image,
            width: 800,
            height: 600,
            alt: product.name,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${product.name} | Dey Opticals`,
        description: desc,
        images: [image],
      },
    };
  } catch {
    return {
      title: 'Dey Opticals',
    };
  }
}

export default async function ProductPage({
  params,
}: {
  params: { slug: string };
}) {
  let jsonLd: Record<string, unknown> | null = null;
  try {
    const supabase = createPublicClient();
    const { data: product } = await supabase
      .from('products')
      .select('name, description, images, brand, price, stock_count, slug')
      .eq('slug', params.slug)
      .maybeSingle();

    if (product) {
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://deyopticals.com';
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.description,
        image: product.images?.length ? product.images : [`${siteUrl}/banner1.jpg`],
        brand: {
          '@type': 'Brand',
          name: product.brand || 'Dey Opticals',
        },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: Number(product.price),
          availability:
            product.stock_count > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          url: `${siteUrl}/products/${product.slug}`,
        },
      };
    }
  } catch {
    // Non-fatal structured data fallback
  }

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <ProductDetailClient slug={params.slug} />
    </>
  );
}
