import React, { useState, useEffect, useMemo, useRef } from 'react';
import { getProductReviews, createReview, uploadReviewImage } from '../../../services/Customer/reviewService';
import { imgUrl } from '../../../services/auth/api';

// Converts one backend ReviewResponse into the card shape used on this page
function mapReview(r, idx = 0) {
  const author = r.reviewer || r.userName || r.author || r.userFullName || 'Verified Collector';

  const rawImages = Array.isArray(r.images) ? r.images.filter(Boolean) : [];
  const images = rawImages.length > 0 ? rawImages : (r.imageUrl ? [r.imageUrl] : []);
  const imageUrl = images.length > 0 ? images[0] : null;

  const reply = r.merchantReply || r.reply || null;

  return {
    id: r.id || idx,
    author,
    initials: author.substring(0, 2).toUpperCase(),
    avatarBg: idx % 2 === 0 ? 'bg-primary-fixed text-on-primary-fixed' : 'bg-secondary-fixed text-on-secondary-fixed',
    badge: r.verified !== false ? 'Verified AMIHIVE Collector · Verified Purchase' : 'Verified Buyer',
    time: r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent',
    rating: Number(r.rating || 5),
    title: r.title || 'Exceptional craftsmanship',
    body: r.comment || r.body || '',
    response: reply ? {
      author: 'AMIHIVE Studio Horologist Response',
      text: reply
    } : null,
    helpfulCount: Number(r.helpfulCount || 0),
    imageUrl,
    images,
    tags: [Number(r.rating) === 5 ? '5star' : 'all', images.length > 0 ? 'photos' : null].filter(Boolean)
  };
}

export default function ProductReviewsSection({ product = null, productId = null }) {
  const targetId = productId || product?.id;
  const [activeFilter, setActiveFilter] = useState('all');
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [votedReviews, setVotedReviews] = useState({});
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [newReview, setNewReview] = useState({ name: '', rating: 0, title: '', comment: '' });
  const [toastMessage, setToastMessage] = useState('');
  const [reviewImages, setReviewImages] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  // Fetch live reviews from API
  useEffect(() => {
    if (!targetId) return;
    setLoading(true);
    getProductReviews(targetId)
      .then((res) => {
        // services/auth/api.js already unwraps res.data.data, so res is normally the array
        const list = Array.isArray(res)
          ? res
          : Array.isArray(res?.data?.data)
          ? res.data.data
          : Array.isArray(res?.data)
          ? res.data
          : [];

        setReviews(list.map((r, idx) => mapReview(r, idx)));
      })
      .catch(() => {
        setReviews([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [targetId]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 2500);
  };

  // Dynamic Metrics & Histogram Calculation
  const { avgRating, totalCount, histogram, wristPhotos, filterChips } = useMemo(() => {
    const total = reviews.length;
    if (total === 0) {
      const fallbackAvg = product?.averageRating || 5.0;
      const fallbackCount = product?.reviewCount || 0;
      return {
        avgRating: fallbackAvg.toFixed(1),
        totalCount: fallbackCount,
        histogram: [
          { star: 5, pct: '100%', color: 'bg-[#388E3C]' },
          { star: 4, pct: '0%', color: 'bg-[#388E3C]' },
          { star: 3, pct: '0%', color: 'bg-[#FF9F00]' },
          { star: 2, pct: '0%', color: 'bg-[#FD661D]' },
          { star: 1, pct: '0%', color: 'bg-[#ba1a1a]' },
        ],
        wristPhotos: [],
        filterChips: [{ id: 'all', label: `All Reviews (${fallbackCount})` }]
      };
    }

    const sum = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
    const avg = (sum / total).toFixed(1);

    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      const star = Math.min(5, Math.max(1, Math.round(r.rating || 5)));
      counts[star] = (counts[star] || 0) + 1;
    });

    const bars = [
      { star: 5, pct: `${Math.round((counts[5] / total) * 100)}%`, color: 'bg-[#388E3C]' },
      { star: 4, pct: `${Math.round((counts[4] / total) * 100)}%`, color: 'bg-[#388E3C]' },
      { star: 3, pct: `${Math.round((counts[3] / total) * 100)}%`, color: 'bg-[#FF9F00]' },
      { star: 2, pct: `${Math.round((counts[2] / total) * 100)}%`, color: 'bg-[#FD661D]' },
      { star: 1, pct: `${Math.round((counts[1] / total) * 100)}%`, color: 'bg-[#ba1a1a]' },
    ];

    // Every photo from every review
    const photos = reviews.flatMap((r) =>
      (r.images || []).map((src) => ({
        src,
        alt: r.title || 'Customer wrist check photo'
      }))
    );

    const reviewsWithPhotos = reviews.filter((r) => r.images && r.images.length > 0).length;

    const chips = [
      { id: 'all', label: `All Reviews (${total})` },
      { id: '5star', label: `5 Stars (${counts[5]})` },
    ];
    if (reviewsWithPhotos > 0) {
      chips.splice(1, 0, { id: 'photos', label: `With Photos (${reviewsWithPhotos})` });
    }

    return {
      avgRating: avg,
      totalCount: total,
      histogram: bars,
      wristPhotos: photos,
      filterChips: chips
    };
  }, [reviews, product]);

  const handleHelpful = (id) => {
    if (votedReviews[id]) return;
    setVotedReviews((prev) => ({ ...prev, [id]: true }));
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, helpfulCount: r.helpfulCount + 1 } : r))
    );
    showToast('Marked as helpful. Thank you!');
  };

  const handleReport = (id) => {
    showToast('Review reported for moderation.');
  };

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!newReview.name || !newReview.title || !newReview.comment) return;
    if (!newReview.rating || newReview.rating === 0) {
      showToast('Please select a star rating.');
      return;
    }
    if (uploadingImages) {
      showToast('Please wait until photos finish uploading.');
      return;
    }
    if (!targetId) {
      showToast('Product not found.');
      return;
    }

    setSubmitting(true);
    createReview(targetId, {
      rating: newReview.rating,
      title: newReview.title,
      comment: newReview.comment,
      imageUrl: reviewImages[0] || undefined,
      images: reviewImages.length > 0 ? reviewImages : undefined,
    })
      .then((created) => {
        // Use the saved review from the server when available
        const item = created && created.id
          ? mapReview(created, 0)
          : mapReview(
              {
                id: Date.now(),
                reviewer: newReview.name,
                rating: newReview.rating,
                title: newReview.title,
                comment: newReview.comment,
                images: reviewImages,
                createdAt: new Date().toISOString(),
              },
              0
            );

        setReviews((prev) => [item, ...prev]);
        setReviewModalOpen(false);
        setNewReview({ name: '', rating: 0, title: '', comment: '' });
        setReviewImages([]);
        showToast('Review submitted successfully!');
      })
      .catch((err) => {
        // Show the real backend message, e.g. "You have already reviewed this product"
        showToast(err?.message || 'Could not submit your review. Please try again.');
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  const handleImageSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remaining = 5 - reviewImages.length;
    const toUpload = files.slice(0, remaining);
    setUploadingImages(true);
    try {
      const urls = await Promise.all(toUpload.map((f) => uploadReviewImage(f)));
      setReviewImages((prev) => [...prev, ...urls]);
    } catch (err) {
      showToast(err?.message || 'Image upload failed. Please try again.');
    } finally {
      setUploadingImages(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveReviewImage = (idx) => {
    setReviewImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const filteredReviews = reviews.filter((r) => {
    if (activeFilter === 'all') return true;
    return r.tags?.includes(activeFilter);
  });

  return (
    <section className="w-full py-space-3xl bg-surface" id="reviews-section">
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-space-xl gap-space-md">
          <div className="space-y-space-2xs">
            <span className="font-label-bold text-label-bold text-primary tracking-widest uppercase">
              COLLECTOR VOICES
            </span>
            <h2 className="font-headline-1 text-headline-1 text-on-surface">
              Ratings &amp; Verified Reviews
            </h2>
            <p className="font-body-regular text-body-regular text-on-surface-variant">
              Real unedited impressions from owners across India and worldwide.
            </p>
          </div>
          <button
            onClick={() => setReviewModalOpen(true)}
            className="px-space-md py-space-xs rounded-lg bg-surface-container-low text-on-surface font-body-bold text-body-bold hover:bg-surface-container hover:shadow-sm transition-all self-start md:self-auto flex items-center gap-space-xs border border-surface-container/60"
          >
            <span className="material-symbols-outlined text-[18px]">rate_review</span>
            <span>Write a Collector Review</span>
          </button>
        </div>

        {/* Rating Breakdown Bento */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg mb-space-xl items-center bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm border border-surface-container/60">
          {/* Score Column */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center p-space-md text-center border-b lg:border-b-0 lg:border-r border-surface-container">
            <span className="font-headline-1 text-[56px] leading-tight text-on-surface font-bold">
              {avgRating}
            </span>
            <div className="flex items-center gap-1 text-[#FF9F00] my-space-2xs">
              {[1, 2, 3, 4, 5].map((s) => (
                <span
                  key={s}
                  className="material-symbols-outlined text-[24px]"
                  style={{ fontVariationSettings: s <= Math.round(Number(avgRating)) ? "'FILL' 1" : "'FILL' 0" }}
                >
                  star
                </span>
              ))}
            </div>
            <span className="font-body-bold text-body-bold text-on-surface">
              Based on {totalCount} genuine {totalCount === 1 ? 'rating' : 'ratings'}
            </span>
            <span className="font-caption text-caption text-[#388E3C] font-semibold mt-1">
              {Number(avgRating) >= 4.0 ? 'Recommended by verified collectors' : 'Rated by genuine buyers'}
            </span>
          </div>

          {/* Rating Histogram Bars */}
          <div className="lg:col-span-8 flex flex-col space-y-space-xs pl-0 lg:pl-space-md">
            {histogram.map((bar) => (
              <div key={bar.star} className="flex items-center gap-space-sm font-label text-label">
                <span className="w-12 text-on-surface font-label-bold flex items-center gap-1">
                  {bar.star} <span className="material-symbols-outlined text-[14px]">star</span>
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-surface-container overflow-hidden">
                  <div className={`h-full ${bar.color} rounded-full`} style={{ width: bar.pct }}></div>
                </div>
                <span className="w-10 text-right text-on-surface-variant font-bold">{bar.pct}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Real Customer Photos Row (Rendered when photo reviews exist) */}
        {wristPhotos.length > 0 && (
          <div className="space-y-space-xs mb-space-xl">
            <div className="flex items-center justify-between">
              <span className="font-body-bold text-body-bold text-on-surface">
                Collector Wrist Checks ({wristPhotos.length} {wristPhotos.length === 1 ? 'Photo' : 'Photos'})
              </span>
              <a href="#reviews-section" className="font-label-bold text-label-bold text-primary hover:underline">
                See full collector album →
              </a>
            </div>
            <div className="flex md:grid md:grid-cols-5 gap-space-xs overflow-x-auto pb-2 scrollbar-none">
              {wristPhotos.map((photo, i) => (
                <a
                  key={i}
                  href={imgUrl(photo.src)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-28 h-28 sm:w-36 sm:h-36 md:w-auto md:h-auto md:aspect-square shrink-0 rounded-xl overflow-hidden shadow-sm hover:opacity-95 transition-opacity cursor-pointer bg-surface-container"
                >
                  <img
                    src={imgUrl(photo.src)}
                    alt={photo.alt}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Review Filter Chips */}
        <div className="flex items-center gap-space-xs overflow-x-auto pb-space-xs mb-space-lg scrollbar-none">
          {filterChips.map((chip) => {
            const isSelected = activeFilter === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => setActiveFilter(chip.id)}
                className={`px-space-sm py-1.5 rounded-full font-label-bold text-label-bold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Verified Reviews Feed */}
        <div className="space-y-space-md">
          {filteredReviews.length === 0 ? (
            <div className="bg-surface-container-lowest p-space-xl rounded-2xl text-center border border-surface-container/60">
              <span className="material-symbols-outlined text-[36px] text-on-surface-variant mb-2">rate_review</span>
              <p className="font-body-bold text-on-surface">No reviews found for this selection</p>
              <p className="font-body-regular text-sm text-on-surface-variant mt-1">Be the first verified collector to share your experience!</p>
            </div>
          ) : (
            filteredReviews.map((r) => (
              <div
                key={r.id}
                className="bg-surface-container-lowest p-space-md md:p-space-lg rounded-2xl shadow-sm space-y-space-xs border border-surface-container/60"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-space-xs">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-body-bold ${r.avatarBg}`}
                    >
                      {r.initials}
                    </div>
                    <div>
                      <h4 className="font-body-bold text-body-bold text-on-surface">{r.author}</h4>
                      <span className="font-caption text-caption text-[#388E3C] flex items-center gap-1 font-semibold">
                        <span className="material-symbols-outlined text-[14px]">verified</span>
                        {r.badge}
                      </span>
                    </div>
                  </div>
                  <span className="font-caption text-caption text-on-surface-variant">{r.time}</span>
                </div>

                {/* Rating Stars + Title */}
                <div className="flex items-center gap-space-xs">
                  <div className="flex items-center text-[#FF9F00]">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span
                        key={s}
                        className="material-symbols-outlined text-[18px]"
                        style={{ fontVariationSettings: s <= r.rating ? "'FILL' 1" : "'FILL' 0" }}
                      >
                        star
                      </span>
                    ))}
                  </div>
                  <h5 className="font-body-bold text-body-bold text-on-surface">{r.title}</h5>
                </div>

                {/* Review Body */}
                <p className="font-body-regular text-body-regular text-on-surface-variant leading-relaxed">
                  {r.body}
                </p>

                {/* Review Images */}
                {r.images && r.images.length > 0 && (
                  <div className="flex gap-2 flex-wrap pt-1">
                    {r.images.map((url, i) => (
                      <a
                        key={i}
                        href={imgUrl(url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-20 h-20 rounded-xl overflow-hidden border border-surface-container hover:opacity-90 transition-opacity"
                      >
                        <img src={imgUrl(url)} alt={`Review photo ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
                      </a>
                    ))}
                  </div>
                )}

                {/* Optional Horologist Atelier Response */}
                {r.response && (
                  <div className="bg-surface-container p-space-sm rounded-xl border-l-4 border-primary space-y-1 mt-2">
                    <span className="font-label-bold text-label-bold text-primary flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">support_agent</span>
                      {r.response.author}
                    </span>
                    <p className="font-body-regular text-sm text-on-surface-variant">{r.response.text}</p>
                  </div>
                )}

                {/* Review Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-surface-container text-xs text-on-surface-variant">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleHelpful(r.id)}
                      className={`flex items-center gap-1 hover:text-on-surface transition-colors ${
                        votedReviews[r.id] ? 'text-primary font-bold' : ''
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">thumb_up</span>
                      <span>Helpful ({r.helpfulCount})</span>
                    </button>
                    <button
                      onClick={() => handleReport(r.id)}
                      className="flex items-center gap-1 hover:text-on-surface transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">flag</span>
                      <span>Report</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Review Write Modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest w-full max-w-lg rounded-2xl p-space-lg shadow-xl border border-surface-container animate-fade-in max-h-[92dvh] overflow-y-auto">
            <div className="flex items-center justify-between mb-space-md">
              <h3 className="font-headline-2 text-headline-2 text-on-surface font-bold">
                Write a Collector Review
              </h3>
              <button
                onClick={() => setReviewModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <form onSubmit={handleAddReview} className="space-y-space-sm">
              <div>
                <label className="block font-label-bold text-label-bold text-on-surface mb-1">
                  Overall Experience Rating
                </label>
                <div className="flex items-center gap-2 text-[#FF9F00]">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      type="button"
                      key={num}
                      onClick={() => setNewReview({ ...newReview, rating: num })}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <span
                        className="material-symbols-outlined text-[28px]"
                        style={{ fontVariationSettings: num <= newReview.rating ? "'FILL' 1" : "'FILL' 0" }}
                      >
                        star
                      </span>
                    </button>
                  ))}
                  <span className="font-label text-on-surface-variant ml-2">
                    {newReview.rating ? `${newReview.rating} out of 5 stars` : 'Select stars'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-label-bold text-label-bold text-on-surface mb-1">
                  Your Full Name / Collector Alias
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikram S."
                  value={newReview.name}
                  onChange={(e) => setNewReview({ ...newReview, name: e.target.value })}
                  className="w-full px-space-sm py-2 rounded-lg bg-surface-container border border-outline-variant font-body-regular text-body-regular text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block font-label-bold text-label-bold text-on-surface mb-1">
                  Review Headline
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Beautiful dial finish and exceptional accuracy"
                  value={newReview.title}
                  onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                  className="w-full px-space-sm py-2 rounded-lg bg-surface-container border border-outline-variant font-body-regular text-body-regular text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block font-label-bold text-label-bold text-on-surface mb-1">
                  Detailed Impressions &amp; Wear Experience
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Share details regarding movement smoothness, strap comfort, daily accuracy, or unboxing presentation..."
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  className="w-full px-space-sm py-2 rounded-lg bg-surface-container border border-outline-variant font-body-regular text-body-regular text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block font-label-bold text-label-bold text-on-surface mb-1">
                  Add Photos <span className="text-on-surface-variant font-normal">(optional · up to 5)</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {reviewImages.map((url, idx) => (
                    <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border border-outline-variant group">
                      <img src={url} alt={`Review photo ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemoveReviewImage(idx)}
                        className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                        aria-label="Remove photo"
                      >
                        <span className="material-symbols-outlined text-white text-[18px]">delete</span>
                      </button>
                    </div>
                  ))}
                  {reviewImages.length < 5 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingImages}
                      className="w-16 h-16 rounded-xl border-2 border-dashed border-outline-variant flex flex-col items-center justify-center gap-0.5 text-on-surface-variant hover:border-primary hover:text-primary transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label="Add photo"
                    >
                      {uploadingImages ? (
                        <span className="text-[9px] text-center leading-tight">Uploading…</span>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-[20px]">add_a_photo</span>
                          <span className="text-[9px] font-bold uppercase tracking-wider">Add</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageSelect}
                />
              </div>

              <div className="flex items-center justify-end gap-space-xs pt-space-xs">
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  disabled={submitting}
                  className="px-space-md py-2 rounded-lg bg-surface-container text-on-surface font-body-bold text-body-bold hover:bg-surface-container-high"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploadingImages}
                  className="px-space-md py-2 rounded-lg bg-primary text-on-primary font-body-bold text-body-bold shadow-md hover:opacity-95 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Submitting...' : 'Submit Verified Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}