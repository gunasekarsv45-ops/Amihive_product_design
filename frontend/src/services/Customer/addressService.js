import api from "../auth/api";

/**
 * Normalizes backend AddressResponse to UI address model
 * Backend: id, fullName, mobile, address, addressLine2, city, state, pincode, addressType, defaultAddress
 * UI: id, name, phone, line, addressLine2, city, state, pincode, type, isDefault
 */
export const normalizeAddress = (raw) => {
  if (!raw) return null;
  const rawType = String(raw.addressType || raw.type || 'HOME').toUpperCase();
  const uiType = rawType === 'WORK' ? 'Work' : 'Home';
  const isDefault = Boolean(raw.defaultAddress ?? raw.isDefault ?? raw.default);

  return {
    ...raw,
    id: raw.id,
    name: raw.fullName || raw.name || '',
    fullName: raw.fullName || raw.name || '',
    phone: raw.mobile || raw.phone || '',
    mobile: raw.mobile || raw.phone || '',
    line: raw.address || raw.line || raw.streetAddress || '',
    line1: raw.address || raw.line || raw.streetAddress || '',
    line2: raw.addressLine2 || raw.landmark || '',
    address: raw.address || raw.line || raw.streetAddress || '',
    addressLine2: raw.addressLine2 || raw.landmark || '',
    city: raw.city || '',
    state: raw.state || '',
    pincode: raw.pincode ? String(raw.pincode) : '',
    type: uiType,
    addressType: rawType === 'WORK' ? 'WORK' : 'HOME',
    isDefault,
    default: isDefault,
    defaultAddress: isDefault,
  };
};

/**
 * Transforms UI address data to backend Address entity DTO
 */
export const toAddressPayload = (data) => {
  const rawType = String(data.type || data.addressType || 'HOME').toUpperCase();
  const addressType = rawType === 'WORK' ? 'WORK' : 'HOME';
  const defaultAddress = Boolean(data.isDefault ?? data.defaultAddress ?? data.default);

  return {
    fullName: (data.fullName || data.name || '').trim(),
    mobile: (data.mobile || data.phone || '').trim(),
    address: (data.address || data.line || data.line1 || data.streetAddress || '').trim(),
    addressLine2: (data.addressLine2 || data.line2 || data.landmark || '').trim() || null,
    city: (data.city || '').trim(),
    state: (data.state || '').trim(),
    pincode: (data.pincode || '').trim(),
    addressType,
    defaultAddress,
  };
};

/**
 * Section 3.4 Manage Addresses API Service
 * Standard Axios HTTP methods returning Promises.
 */
export const addressService = {
  /**
   * GET /api/addresses/me
   * List customer addresses (default first)
   */
  getAddresses: (config = {}) => {
    return api.get("/addresses/me", config).catch((err) => {
      if (
        err?.name === "CanceledError" ||
        err?.name === "AbortError" ||
        err?.code === "ERR_CANCELED" ||
        err?.message === "canceled" ||
        err?.raw?.name === "CanceledError" ||
        err?.raw?.code === "ERR_CANCELED" ||
        err?.raw?.message === "canceled"
      ) {
        return Promise.reject(err);
      }
      // Fallback in case backend exposes /addresses directly
      return api.get("/addresses", config);
    });
  },

  /**
   * POST /api/addresses
   * Add a new address
   */
  createAddress: (payload, config = {}) => {
    const body = toAddressPayload(payload);
    return api.post("/addresses", body, config);
  },

  /**
   * PUT /api/addresses/{addressId}
   * Edit existing address (403 if not owner)
   */
  updateAddress: (addressId, payload, config = {}) => {
    const body = toAddressPayload(payload);
    return api.put(`/addresses/${addressId}`, body, config);
  },

  /**
   * PUT /api/addresses/{addressId}/default
   * Set address as primary default
   */
  setDefaultAddress: (addressId, config = {}) => {
    return api.put(`/addresses/${addressId}/default`, {}, config);
  },

  /**
   * DELETE /api/addresses/{addressId}
   * Delete address (403 if not owner)
   */
  deleteAddress: (addressId, config = {}) => {
    return api.delete(`/addresses/${addressId}`, config);
  },
};

export default addressService;
