import React, { useState, useEffect, useRef } from 'react';
import { FiStar, FiX, FiCamera, FiTrash2 } from 'react-icons/fi';
import { Ico, SmartImage, img } from '../Profile/AccountShared';
import { imgUrl } from '../../../services/auth/api';
import StarRatingInput from './StarRatingInput';
import { createReview, getMyReview, updateReview, uploadReviewImage } from '../../../services/Customer/reviewService';

export default function OrderReviewModal({
  isOpen,
  item,
  initialRating = 0,
  onClose,
  onSuccess,
  showToast,
}) {
  const [rating, setRating] = useState(initialRating || 0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviewImages, setReviewImages] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (initialRating != null) {
      setRating(initialRating);
    }
  }, [initialRating]);

  if (!isOpen || !item) return null;

  const productId = item.productId || item.pid || item.id;
  const productName = item.productName || item.name || 'Timepiece';
  const itemImg = item.imageUrl || item.image || '';

  const getErrorMessage = (err, fallback) =>
    err?.customMessage ||
    err?.response?.data?.message ||
    err?.message ||
    fallback;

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
      if (showToast) showToast(getErrorMessage(err, 'Image upload failed. Please try again.'));
    } finally {
      setUploadingImages(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveImage = (idx) => {
    setReviewImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!rating) {
      if (showToast) showToast('Please select a star rating.');
      return;
    }

    if (uploadingImages) {
      if (showToast) showToast('Please wait until photos finish uploading.');
      return;
    }

    setIsSubmitting(true);
    createReview(productId, {
      rating,
      title: title.trim() || undefined,
      comment: comment.trim() || undefined,
      imageUrl: reviewImages[0] || undefined,
      images: reviewImages.length > 0 ? reviewImages : undefined,
    })
      .then(() => {
        if (showToast) showToast('Thanks for the review!');
        if (onSuccess) onSuccess(productId, rating);
        onClose();
      })
      .catch((err) => {
        // Show the real error from the backend (e.g. "You have already reviewed this product")
        if (showToast) showToast(getErrorMessage(err, 'Could not submit your review. Please try again.'));
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Dark backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Container */}
      <div
        className="relative bg-white w-full sm:max-w-lg pointer-events-auto flex flex-col overflow-hidden rounded-t-[28px] sm:rounded-3xl shadow-2xl border border-gray-100 max-h-[92dvh] z-10 animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header (Checkout Style) */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-[#E2F0EA] text-[#123B3A]">
              <FiStar className="text-sm stroke-[2.5]" />
            </div>
            <span className="text-xs font-bold text-[#123B3A] tracking-wider uppercase">
              Collector Review · Rate &amp; Review
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <FiX className="text-base" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {/* Product Snippet */}
          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-[#FAF9F5] border border-[#E7E1D2]">
            <SmartImage
              className="w-14 h-14 object-cover rounded-lg border border-[#E7E1D2]"
              src={
                itemImg
                  ? typeof itemImg === 'string' && itemImg.startsWith('http')
                    ? itemImg
                    : imgUrl(itemImg)
                  : ''
              }
              alt={productName}
            />
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-bold text-[#171B1B] truncate">{productName}</h4>
              {item.variant && (
                <p className="text-xs text-[#707776] truncate">{item.variant}</p>
              )}
            </div>
          </div>

          {/* Star Rating with Animation */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#707776] block">
              Overall Rating
            </label>
            <div className="p-2.5 sm:p-3 bg-[#FAF9F5] rounded-xl border border-[#E7E1D2] inline-flex items-center gap-2.5 sm:gap-3 max-w-full">
              <StarRatingInput
                rating={rating}
                onChange={(val) => setRating(val)}
                size={24}
                showLabel={true}
              />
            </div>
          </div>

          {/* Review Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#707776] block">
              Headline
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Masterful dial work, exceptional timekeeping"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E1D2] text-sm text-[#171B1B] focus:border-[#123B3A] focus:ring-1 focus:ring-[#123B3A] outline-none transition-all placeholder:text-[#A0A5A4]"
            />
          </div>

          {/* Review Comment */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#707776] block">
              Detailed Experience
            </label>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell other horology collectors about the case finishing, strap comfort, dial legibility, and packaging..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E1D2] text-sm text-[#171B1B] focus:border-[#123B3A] focus:ring-1 focus:ring-[#123B3A] outline-none transition-all resize-none placeholder:text-[#A0A5A4]"
            />
          </div>

          {/* Photo Upload */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#707776] block">
              Add Photos <span className="text-[#A0A5A4] font-normal normal-case">(optional · up to 5)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {reviewImages.map((url, idx) => (
                <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#E7E1D2] group">
                  <img src={url} alt={`Review photo ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                    aria-label="Remove photo"
                  >
                    <FiTrash2 className="text-white text-base" />
                  </button>
                </div>
              ))}
              {reviewImages.length < 5 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingImages}
                  className="w-16 h-16 rounded-xl border-2 border-dashed border-[#E7E1D2] flex flex-col items-center justify-center gap-0.5 text-[#A0A5A4] hover:border-[#123B3A] hover:text-[#123B3A] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Add photo"
                >
                  {uploadingImages ? (
                    <span className="text-[10px] text-center leading-tight">Uploading…</span>
                  ) : (
                    <>
                      <FiCamera className="text-lg" />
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

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="sx-btn sx-btn--ghost sx-btn--sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || uploadingImages}
              className="sx-btn sx-btn--signal sx-btn--sm font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}