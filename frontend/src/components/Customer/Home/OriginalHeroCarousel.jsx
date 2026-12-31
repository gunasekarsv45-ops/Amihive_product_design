
import { useEffect, useRef, useState } from "react";
import { SmartImage, img } from "../../../../pages/Customer/Home1/ProductGallery";
import "./OriginalHeroCarousel.css";

const BANNERS = [
  {
    id: "b1",
    key: "aster",
    tag: "New drop",
    title: "The Aster Collection",
    subtitle: "Automatic, and made for every day.",
    cta: "Shop the collection",
  },
  {
    id: "b2",
    key: "blackDial",
    tag: "Limited time",
    title: "Steel case offers",
    subtitle: "Up to 20% off steel cases.",
    cta: "Explore offers",
  },
  {
    id: "b3",
    key: "jubilee",
    tag: "Just launched",
    title: "Jubilee straps",
    subtitle: "Swap the strap, change the watch.",
    cta: "Discover more",
  },
];

const SLIDE_MS = 6500;
const TICKS = 24;

const ICONS = {
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
};

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
      stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[name]} />
    </svg>
  );
}

export default function OriginalHeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    if (paused) return;

    timer.current = setInterval(() => {
      setActive((current) => (current + 1) % BANNERS.length);
    }, SLIDE_MS);

    return () => clearInterval(timer.current);
  }, [paused]);

  const changeSlide = (index) => {
    setActive((index + BANNERS.length) % BANNERS.length);
  };

  return (
    <section
      className={`ah-hero ${paused ? "is-paused" : ""}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {BANNERS.map((banner, index) => (
        <div
          key={banner.id}
          className={`ah-slide ${active === index ? "is-active" : ""}`}
          aria-hidden={active !== index}
        >
          <SmartImage
            className="ah-slide__img"
            src={img(banner.key, 1920)}
            alt={banner.title}
            eager={index === 0}
          />

          <div className="ah-slide__shade" />

          <div className="ah-wrap ah-slide__inner">
            <div className="ah-slide__copy">
              <span className="ah-slide__tag ah-rise" style={{ "--d": 0 }}>
                {banner.tag}
              </span>

              <h1 className="ah-slide__title ah-rise" style={{ "--d": 1 }}>
                {banner.title}
              </h1>

              <p className="ah-slide__text ah-rise" style={{ "--d": 2 }}>
                {banner.subtitle}
              </p>

              <div className="ah-slide__actions ah-rise" style={{ "--d": 3 }}>
                <button className="ah-btn ah-btn--signal">
                  {banner.cta}
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}

      <div className="ah-hero__bar">
        <div className="ah-wrap ah-hero__barinner">
          <div className="ah-tabs">
            {BANNERS.map((banner, index) => (
              <button
                key={banner.id}
                className={`ah-tab ${active === index ? "is-active" : ""}`}
                onClick={() => changeSlide(index)}
              >
                <span className="ah-tab__name">{banner.title}</span>

                <span className="ah-ticks">
                  {Array.from({ length: TICKS }).map((_, tick) => (
                    <i
                      key={tick}
                      className="ah-tick"
                      style={{
                        "--i": tick,
                        "--step": `${SLIDE_MS / TICKS}ms`,
                      }}
                    />
                  ))}
                </span>
              </button>
            ))}
          </div>

          <div className="ah-hero__arrows">
            <button
              className="ah-round"
              aria-label="Previous slide"
              onClick={() => changeSlide(active - 1)}
            >
              <Icon name="left" />
            </button>

            <button
              className="ah-round"
              aria-label="Next slide"
              onClick={() => changeSlide(active + 1)}
            >
              <Icon name="right" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
