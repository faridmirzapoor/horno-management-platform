export const catalogEndpoints = {
  products: () => "/products/",
  product: (productId: string) =>
    `/products/${encodeURIComponent(productId)}/`,
  features: (productId: string) =>
    `/products/${encodeURIComponent(productId)}/features/`,
  feature: (productId: string, featureId: string) =>
    `/products/${encodeURIComponent(productId)}/features/${encodeURIComponent(featureId)}/`,
} as const;
