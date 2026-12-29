/** "?page=1&name=caf%C3%A9". Omite lo que no se envía. */
export const toQueryString = (query: object): string => {
  const params = Object.entries(query)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`);
  return params.length > 0 ? `?${params.join("&")}` : "";
};
