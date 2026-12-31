import React, { useState, useEffect, useCallback } from 'react';
import { PanelHead, Ico } from '../Profile/AccountShared';
import AddressesCard from './AddressesCard';
import AddressesForm, { EMPTY_ADDR } from './AddressesForm';
import AddressesEmptyState from './AddressesEmptyState';
import addressService, { normalizeAddress } from '../../../services/Customer/addressService';

const isCancelError = (err) => {
  return Boolean(
    err?.name === 'CanceledError' ||
    err?.name === 'AbortError' ||
    err?.code === 'ERR_CANCELED' ||
    err?.message === 'canceled' ||
    err?.raw?.name === 'CanceledError' ||
    err?.raw?.code === 'ERR_CANCELED' ||
    err?.raw?.message === 'canceled'
  );
};

export default function AddressesContent({
  initialAddresses = [],
  toast,
}) {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState(null); // null | address object

  /**
   * Endpoint 1: GET /api/addresses/me
   * Fetches customer addresses (default first) using .then(), .catch(), .finally()
   */
  const fetchAddresses = useCallback((signal) => {
    setLoading(true);
    addressService
      .getAddresses({ signal })
      .then((data) => {
        const rawList = Array.isArray(data)
          ? data
          : Array.isArray(data?.addresses)
          ? data.addresses
          : Array.isArray(data?.content)
          ? data.content
          : [];
        const normalized = rawList.map(normalizeAddress).filter(Boolean);
        setList(normalized);
      })
      .catch((err) => {
        if (isCancelError(err)) return;
        if (err?.status === 401 || err?.raw?.response?.status === 401) {
          if (toast) toast('Session expired. Please log in again.');
          return;
        }
        if (toast) toast(err?.message || 'Failed to load delivery addresses.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [toast]);

  // Load addresses on mount or sync initialAddresses
  useEffect(() => {
    if (Array.isArray(initialAddresses) && initialAddresses.length > 0) {
      setList(initialAddresses.map(normalizeAddress).filter(Boolean));
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    fetchAddresses(controller.signal);

    return () => {
      controller.abort();
    };
  }, [initialAddresses, fetchAddresses]);

  /**
   * Endpoint 2: POST /api/addresses (add) OR PUT /api/addresses/{id} (edit)
   * Uses .then(), .catch(), .finally()
   */
  const handleSave = (data) => {
    setIsSaving(true);

    if (data.id) {
      // Edit address via PUT /api/addresses/{id}
      addressService
        .updateAddress(data.id, data)
        .then(() => {
          if (toast) toast('Address updated successfully.');
          setForm(null);
          fetchAddresses();
        })
        .catch((err) => {
          if (isCancelError(err)) return;
          if (toast) {
            toast(err?.message || 'Could not update address. Please try again.');
          }
        })
        .finally(() => {
          setIsSaving(false);
        });
    } else {
      // Add new address via POST /api/addresses
      addressService
        .createAddress(data)
        .then(() => {
          if (toast) toast('New address added successfully.');
          setForm(null);
          fetchAddresses();
        })
        .catch((err) => {
          if (isCancelError(err)) return;
          if (toast) {
            toast(err?.message || 'Failed to add address. Please check the details.');
          }
        })
        .finally(() => {
          setIsSaving(false);
        });
    }
  };

  /**
   * Endpoint 5: DELETE /api/addresses/{id}
   * Uses .then(), .catch(), .finally()
   */
  const remove = (id) => {
    if (!id) return;
    if (!window.confirm('Are you sure you want to remove this delivery address?')) {
      return;
    }

    addressService
      .deleteAddress(id)
      .then(() => {
        if (toast) toast('Address removed.');
        fetchAddresses();
      })
      .catch((err) => {
        if (isCancelError(err)) return;
        if (toast) {
          toast(err?.message || 'Failed to remove address.');
        }
      })
      .finally(() => {
        // delete request done
      });
  };

  /**
   * Endpoint 4: PUT /api/addresses/{id}/default
   * Uses .then(), .catch(), .finally()
   */
  const makeDefault = (id) => {
    if (!id) return;

    addressService
      .setDefaultAddress(id)
      .then(() => {
        if (toast) toast('Default delivery address changed.');
        fetchAddresses();
      })
      .catch((err) => {
        if (isCancelError(err)) return;
        if (toast) {
          toast(err?.message || 'Could not change default address.');
        }
      })
      .finally(() => {
        // default request done
      });
  };

  return (
    <>
      <PanelHead
        title="Manage addresses"
        text="Choose where your orders are delivered."
      />

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-pulse pt-2">
          {[1, 2].map((i) => (
            <div key={i} className="p-5 rounded-2xl bg-white border border-gray-200 flex flex-col gap-3 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="h-5 w-32 rounded-md bg-gray-200" />
                <div className="h-5 w-16 rounded-full bg-gray-100" />
              </div>
              <div className="space-y-2 py-1">
                <div className="h-3.5 w-full rounded bg-gray-100" />
                <div className="h-3.5 w-4/5 rounded bg-gray-100" />
                <div className="h-3.5 w-1/2 rounded bg-gray-100" />
              </div>
              <div className="pt-3 border-t border-gray-100 flex gap-2">
                <div className="h-8 w-20 rounded-lg bg-gray-100" />
                <div className="h-8 w-20 rounded-lg bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && (
        <>
          {form ? (
            <AddressesForm
              initial={form}
              onSave={handleSave}
              onCancel={() => setForm(null)}
              isSaving={isSaving}
            />
          ) : (
            <button
              type="button"
              className="ac-addnew"
              onClick={() => setForm({ ...EMPTY_ADDR })}
            >
              <Ico name="plus" size={18} /> Add a new address
            </button>
          )}

          <div className="ac-addrgrid">
            {list.map((a) => (
              <AddressesCard
                key={a.id}
                address={a}
                onEdit={setForm}
                onRemove={remove}
                onMakeDefault={makeDefault}
              />
            ))}
          </div>

          {list.length === 0 && !form && <AddressesEmptyState />}
        </>
      )}
    </>
  );
}
