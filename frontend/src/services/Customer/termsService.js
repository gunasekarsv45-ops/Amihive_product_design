import api, { BASE_URL } from "../auth/api";

/**
 * Terms and Conditions & Legal Policies Axios API Endpoints:
 *
 * 1. Primary Terms and Conditions Content Endpoint:
 *    - Method:   GET
 *    - Relative: /home/content?section=terms_and_conditions
 *    - Absolute: `${BASE_URL}/home/content?section=terms_and_conditions`
 *    - Params:   section: 'terms_and_conditions' | 'terms' | 'privacy_policy' | 'return_policy'
 *    - Response: { success: boolean, message: string, data: Array<ContentItem>, error: null }
 *
 * 2. Store Concierge & Legal Entity Metadata Endpoint:
 *    - Method:   GET
 *    - Relative: /home/store-info
 *    - Absolute: `${BASE_URL}/home/store-info`
 *    - Response: { success: boolean, message: string, data: StoreInfo, error: null }
 *
 * 3. Dedicated Legal Policies Contract Endpoint:
 *    - Method:   GET
 *    - Relative: /legal/terms
 *    - Absolute: `${BASE_URL}/legal/terms`
 *    - Response: { success: boolean, message: string, data: { version: string, updatedAt: string, sections: Array<any> } }
 */

export const TERMS_ENDPOINT = "/home/content";
export const STORE_INFO_ENDPOINT = "/home/store-info";
export const LEGAL_TERMS_ENDPOINT = "/legal/terms";

export const termsService = {
  /**
   * Endpoint 1: GET /api/home/content?section=terms_and_conditions
   * Fetches official terms and conditions sections from the content repository.
   */
  getTermsAndConditions: (config = {}) => {
    return api.get(TERMS_ENDPOINT, {
      ...config,
      params: {
        ...(config.params || {}),
        section: "terms_and_conditions",
      },
    });
  },

  /**
   * Endpoint 2: GET /api/home/store-info
   * Fetches store legal entity name, jurisdiction details, and support contact info.
   */
  getStoreInfo: (config = {}) => {
    return api.get(STORE_INFO_ENDPOINT, config);
  },

  /**
   * Endpoint 3: GET /api/legal/terms
   * Dedicated endpoint contract for structured legal clauses and versioned agreements.
   */
  getLegalTerms: (config = {}) => {
    return api.get(LEGAL_TERMS_ENDPOINT, config);
  },

  /**
   * Endpoint 4: GET /api/home/content?section={section}
   * Fetches generic editorial blocks for any configured section name.
   */
  getContent: (section, config = {}) => {
    return api.get(TERMS_ENDPOINT, {
      ...config,
      params: {
        ...(config.params || {}),
        section,
      },
    });
  },
};

export default termsService;
