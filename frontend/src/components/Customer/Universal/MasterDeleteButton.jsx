import React, { useId } from 'react';

const sizeMap = {
  xs: 28,
  sm: 34,
  md: 44,
  lg: 55,
};

const MasterDeleteButton = ({
  onClick,
  size = 'lg',
  title = 'Delete',
  ariaLabel = 'Delete',
  className = '',
  disabled = false,
  type = 'button',
  shape = 'circle',
  rounded = '',
  ...props
}) => {
  const rawId = useId();
  const maskId = `path-1-inside-1_8_19_${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const targetPx = typeof size === 'number' ? size : sizeMap[size] || 55;
  const scale = targetPx / 55;

  const isSquare = shape === 'square' || shape === 'curved' || shape === 'rounded';
  const radiusClass = rounded || (isSquare ? 'rounded-[16.5px]' : 'rounded-full');

  return (
    <div
      className={`master-delete-wrapper inline-flex items-center justify-center shrink-0 ${className}`}
      style={{
        width: `${targetPx}px`,
        height: `${targetPx}px`,
      }}
      title={title}
    >
      <button
        type={type}
        className={`bin-button group/bin flex flex-col items-center justify-center w-[55px] h-[55px] ${radiusClass} bg-[rgb(255,95,95)] border-2 border-[rgb(255,201,201)] cursor-pointer transition-all duration-300 relative overflow-hidden shrink-0 p-0 m-0 box-border origin-center hover:bg-[rgb(255,0,0)] disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none active:scale-[calc(var(--btn-scale)*0.9)]`}
        style={{
          transform: `scale(${scale})`,
          '--btn-scale': scale,
        }}
        onClick={onClick}
        aria-label={ariaLabel || title}
        disabled={disabled}
        {...props}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 39 7"
          className="bin-top w-[17px] origin-right transition-transform duration-300 z-[2] group-hover/bin:rotate-45"
        >
          <line strokeWidth={4} stroke="white" y2={5} x2={39} y1={5} />
          <line strokeWidth={3} stroke="white" y2="1.5" x2="26.0357" y1="1.5" x1={12} />
        </svg>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 33 39"
          className="bin-bottom w-[15px] z-[2]"
        >
          <mask fill="white" id={maskId}>
            <path d="M0 0H33V35C33 37.2091 31.2091 39 29 39H4C1.79086 39 0 37.2091 0 35V0Z" />
          </mask>
          <path
            mask={`url(#${maskId})`}
            fill="white"
            d="M0 0H33H0ZM37 35C37 39.4183 33.4183 43 29 43H4C-0.418278 43 -4 39.4183 -4 35H4H29H37ZM4 43C-0.418278 43 -4 39.4183 -4 35V0H4V35V43ZM37 0V35C37 39.4183 33.4183 43 29 43V35V0H37Z"
          />
          <path strokeWidth={4} stroke="white" d="M12 6L12 29" />
          <path strokeWidth={4} stroke="white" d="M21 6V29" />
        </svg>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 89 80"
          className="garbage absolute w-[14px] h-auto z-[1] opacity-0 transition-all duration-300 group-hover/bin:animate-[trash-throw_0.4s_linear]"
        >
          <path
            fill="white"
            d="M20.5 10.5L37.5 15.5L42.5 11.5L51.5 12.5L68.75 0L72 11.5L79.5 12.5H88.5L87 22L68.75 31.5L75.5066 25L86 26L87 35.5L77.5 48L70.5 49.5L80 50L77.5 71.5L63.5 58.5L53.5 68.5L65.5 70.5L45.5 73L35.5 79.5L28 67L16 63L12 51.5L0 48L16 25L22.5 17L20.5 10.5Z"
          />
        </svg>
      </button>
    </div>
  );
};

export const Button = MasterDeleteButton;
export const DeleteButton = MasterDeleteButton;
export default MasterDeleteButton;
