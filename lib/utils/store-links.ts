import { STORE_WEB_DOMAIN } from "@/lib/config/constants";

export const storeUrl = (domain: string) =>
  `https://${domain}.${STORE_WEB_DOMAIN}`;

export const productUrl = (domain: string, productId: string) =>
  `${storeUrl(domain)}/products/${productId}`;

export const collectionUrl = (domain: string, collectionId: string) =>
  `${storeUrl(domain)}/collections/${collectionId}`;
