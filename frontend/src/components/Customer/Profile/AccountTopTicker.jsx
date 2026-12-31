import React, { useMemo } from 'react';
import { Ico } from './AccountShared';
import { useHeaderFooter } from '../../../context/HeaderFooterContext';

export default function AccountTopTicker() {
  const { announcementContent, storeInfo } = useHeaderFooter?.() || {};

  const items = useMemo(() => {
    if (Array.isArray(announcementContent) && announcementContent.length > 0) {
      return announcementContent.map((item) => ({
        icon: item.icon === 'rotate' ? 'returns' : (item.icon || 'check'),
        text: item.title || item.text || String(item)
      }));
    }

    const freeShipText = storeInfo?.freeShippingThreshold
      ? `Free delivery above ₹${Number(storeInfo.freeShippingThreshold).toLocaleString('en-IN')}`
      : 'Complimentary shipping';

    return [
      { icon: 'shield', text: 'Atelier certified' },
      { icon: 'clock', text: 'Express dispatch' },
      { icon: 'lock', text: 'Secure payments' },
      { icon: 'truck', text: freeShipText },
      { icon: 'returns', text: 'Easy returns' },
      { icon: 'check', text: 'Verified authentic craft' },
    ];
  }, [announcementContent, storeInfo]);

  return (
    <div className="sx-ticker" aria-hidden="true">
      <div className="sx-ticker__track">
        {[...items, ...items].map((t, i) => (
          <span className="sx-ticker__item" key={i}>
            <Ico name={t.icon} size={13} /> {t.text}
          </span>
        ))}
      </div>
    </div>
  );
}
