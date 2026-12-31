import React from 'react';

const DEFAULT_WORDS = ['buttons', 'forms', 'switches', 'cards', 'buttons'];

export const MasterLoader = ({
  text = 'loading',
  words = DEFAULT_WORDS,
  bgColor = '#111',
  textColor = 'rgb(124, 124, 124)',
  wordColor = '#956afa',
  fontSize = '25px',
  fullScreen = false,
  overlay = false,
  className = '',
  style = {},
  ...rest
}) => {
  const resolvedFontSize = typeof fontSize === 'number' ? `${fontSize}px` : fontSize || '25px';

  return (
    <div
      className={`master-loader ${
        fullScreen
          ? 'master-loader-fullscreen fixed inset-0 z-[99999] flex items-center justify-center bg-black/65 backdrop-blur-[4px]'
          : ''
      } ${
        overlay && !fullScreen
          ? 'master-loader-overlay absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px]'
          : ''
      } ${className}`}
      style={style}
      {...rest}
    >
      <div
        className="card px-8 py-4 rounded-[1.25rem]"
        style={{
          backgroundColor: bgColor,
          '--bg-color': bgColor,
        }}
      >
        <div
          className="loader font-['Poppins',sans-serif] font-medium [box-sizing:content-box] h-10 px-2.5 flex items-center rounded-lg m-0"
          style={{
            color: textColor,
            fontSize: resolvedFontSize,
          }}
        >
          <p className="m-0">{text}</p>
          <div className="words overflow-hidden relative h-full after:content-[''] after:absolute after:inset-0 after:z-20 after:pointer-events-none after:[background:linear-gradient(var(--bg-color)_10%,transparent_30%,transparent_70%,var(--bg-color)_90%)]">
            {words.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="word block h-full pl-1.5 animate-[master-loader-spin_4s_infinite]"
                style={{
                  color: wordColor,
                }}
              >
                {word}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const Loader = MasterLoader;
export default MasterLoader;
