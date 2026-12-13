export const auditEndpoints = {
  list: (organizationId: string) => `/organizations/${organizationId}/audit/`,
  detail: (organizationId: string, entryId: string) =>
    `/organizations/${organizationId}/audit/${entryId}/`,
};
