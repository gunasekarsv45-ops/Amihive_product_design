import React, { useState } from 'react';

const STARS = [
  { val: 1, label: 'Poor', hoverColor: '#E05638', checkedColor: '#F59E0B', labelColor: '#E05638' },
  { val: 2, label: 'Fair', hoverColor: '#D97706', checkedColor: '#F59E0B', labelColor: '#D97706' },
  { val: 3, label: 'Good', hoverColor: '#D97706', checkedColor: '#F59E0B', labelColor: '#B45309' },
  { val: 4, label: 'Very Good', hoverColor: '#D97706', checkedColor: '#F59E0B', labelColor: '#34745F' },
  { val: 5, label: 'Excellent!', hoverColor: '#D97706', checkedColor: '#F59E0B', labelColor: '#123B3A' },
];

export default function StarRatingInput({
  rating = 0,
  onChange,
  disabled = false,
  size = 24,
  showLabel = true,
  name = 'rate',
}) {
  const [hovered, setHovered] = useState(0);

  const activeHover = hovered > 0 ? STARS.find((s) => s.val === hovered) : null;
  const activeChecked = rating > 0 ? STARS.find((s) => s.val === rating) : null;

  return (
    <div
      className="inline-flex items-center gap-2.5 max-w-full flex-wrap sm:flex-nowrap"
      onMouseLeave={() => !disabled && setHovered(0)}
    >
      <div className="flex flex-row-reverse justify-end items-center gap-1 shrink-0">
        {[5, 4, 3, 2, 1].map((val) => {
          const cfg = STARS.find((s) => s.val === val);
          const isLit = hovered > 0 ? val <= hovered : val <= rating;
          const fillColor = isLit
            ? (hovered > 0 ? (activeHover?.checkedColor || '#F59E0B') : (activeChecked?.checkedColor || '#F59E0B'))
            : '#E0DDD5';

          return (
            <React.Fragment key={val}>
              <input
                type="radio"
                id={`star-${name}-${val}`}
                name={name}
                value={val}
                checked={rating === val}
                onChange={() => onChange && onChange(val)}
                className="hidden"
                disabled={disabled}
              />
              <label
                htmlFor={`star-${name}-${val}`}
                title={cfg?.label}
                onClick={() => onChange && onChange(val)}
                onMouseEnter={() => !disabled && setHovered(val)}
                className="cursor-pointer p-0.5 transition-transform duration-200 hover:scale-115 active:scale-95"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 576 512"
                  style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    fill: fillColor,
                    transition: 'fill 0.2s ease, transform 0.15s ease',
                  }}
                  className="transition-colors duration-200 ease-in-out"
                >
                  <path d="M316.9 18C311.6 7 300.4 0 288.1 0s-23.4 7-28.8 18L195 150.3 51.4 171.5c-12 1.8-22 10.2-25.7 21.7s-.7 24.2 7.9 32.7L137.8 329 113.2 474.7c-2 12 3 24.2 12.9 31.3s23 8 33.8 2.3l128.3-68.5 128.3 68.5c10.8 5.7 23.9 4.9 33.8-2.3s14.9-19.3 12.9-31.3L438.5 329 542.7 225.9c8.6-8.5 11.7-21.2 7.9-32.7s-13.7-19.9-25.7-21.7L381.2 150.3 316.9 18z" />
                </svg>
              </label>
            </React.Fragment>
          );
        })}
      </div>

      {showLabel && (
        <span
          className="text-xs font-bold uppercase tracking-wider min-w-[70px] shrink-0 transition-colors duration-200 text-left"
          style={{
            color: activeHover
              ? activeHover.labelColor
              : activeChecked
              ? activeChecked.labelColor
              : '#A0A5A4',
          }}
        >
          {activeHover ? activeHover.label : activeChecked ? activeChecked.label : 'Tap to rate'}
        </span>
      )}
    </div>
  );
}
