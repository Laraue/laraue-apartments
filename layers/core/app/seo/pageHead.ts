// What a page tells search engines and link previews. Pure, so it can be tested; `usePageSeo` puts
// it into the head.

export interface PageSeo {
  description: string
  // The first photo or a picture of the site; absolute address.
  image?: string
  // Keep the page out of search results (a filtered or nearly empty list).
  noindex?: boolean
  // The address without the query: what search engines should keep.
  path: string
  title: string
}

export interface PageHead {
  canonical: string
  meta: {
    description: string
    ogDescription: string
    ogImage?: string
    ogTitle: string
    ogType: 'website'
    ogUrl: string
    robots: string
    title: string
  }
}

export function buildPageHead(origin: string, seo: PageSeo): PageHead {
  const canonical = `${origin.replace(/\/$/, '')}${seo.path}`

  return {
    canonical,
    meta: {
      description: seo.description,
      ogDescription: seo.description,
      ogImage: seo.image,
      ogTitle: seo.title,
      ogType: 'website',
      ogUrl: canonical,
      robots: seo.noindex ? 'noindex, follow' : 'index, follow',
      title: seo.title,
    },
  }
}
