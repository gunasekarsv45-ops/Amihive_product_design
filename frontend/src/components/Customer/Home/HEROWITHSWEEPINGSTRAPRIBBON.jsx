import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { homeService } from "../../../services/Customer/homeService";

const SLIDE_MS = 6500;
const TICKS = 24;

const unsplash = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1920&q=80`;

/* Shown only when admin has no active "Home Carosal" banner */
const DEFAULT_SLIDES = [
  {
    key: "aster",
    tab: "Aster collection",
    tag: "New drop",
    title: "Automatic, and made for every day.",
    text: "Sapphire crystal and self-winding movements, built to be worn daily.",
    cta: "Shop Aster",
    price: "From ₹16,990",
    image: unsplash("photo-1524592094714-0f0654e20314"),
    to: "/products",
  },
  {
    key: "steel",
    tab: "Steel case offers",
    tag: "Limited time",
    title: "Up to 20% off steel cases.",
    text: "Selected Meridian and Heritage pieces, this week only.",
    cta: "View offers",
    price: "From ₹16,990",
    image: unsplash("photo-1524805444758-089113d48a6d"),
    to: "/products",
  },
  {
    key: "jubilee",
    tab: "Jubilee straps",
    tag: "Just launched",
    title: "Swap the strap, change the watch.",
    text: "Steel bracelets that fit every case in the lineup.",
    cta: "Explore straps",
    price: "From ₹2,990",
    image: unsplash("photo-1533139502658-0198f920d8e8"),
    to: "/products",
  },
];

const getImageUrl = (url) => {
  if (/^https?:\/\//i.test(url)) return url;
  const origin = import.meta.env.VITE_API_ORIGIN || "";
  return `${origin}${url.startsWith("/") ? "" : "/"}${url}`;
};

const toSlides = (response) => {
  const body = response?.data ?? response;
  const list = Array.isArray(body) ? body : body?.data || body?.banners || [];

  return list
    .filter((b) => b.imageUrl && (!b.status || b.status.toUpperCase() === "ACTIVE"))
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .flatMap((b, i) =>
      String(b.imageUrl)
        .split(";")
        .map((u) => u.trim())
        .filter(Boolean)
        .map((u, j) => ({
          key: `${b.id ?? i}-${j}`,
          tab: b.campaign || b.title || "Featured",
          tag: b.campaign || b.tag || "Featured collection",
          title: b.title,
          text: b.subtitle,
          cta: b.ctaText,
          price: b.priceText,
          image: getImageUrl(u),
          to: b.linkUrl || "/products",
        }))
    )
    .slice(0, 3);
};

const getDevice = () => (window.innerWidth <= 768 ? "Mobile" : "Desktop");

const Arrow = ({ d }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export default function HEROWITHSWEEPINGSTRAPRIBBON() {
  const [slides, setSlides] = useState(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [resume, setResume] = useState(0);
  const [device, setDevice] = useState(getDevice);

  useEffect(() => {
    const onResize = () => setDevice(getDevice());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    homeService
      .getBanners({ placement: "Home Carosal", device, signal: controller.signal })
      .then((res) => {
        const apiSlides = toSlides(res);
        setSlides(apiSlides.length ? apiSlides : DEFAULT_SLIDES);
        setActive(0);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error("Home carousel loading failed:", error);
        setSlides(DEFAULT_SLIDES);
        setActive(0);
      });

    return () => controller.abort();
  }, [device]);

  const count = slides?.length || 0;

  useEffect(() => {
    if (paused || count <= 1) return undefined;
    const timer = setTimeout(() => setActive((i) => (i + 1) % count), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [active, paused, resume, count]);

  const go = (i) => setActive((i + count) % count);

  return (
    <>
      <style>{CSS}</style>
      <section
        className={`ahx-hero ${paused ? "is-paused" : ""}`}
        aria-roledescription="carousel"
        aria-label="Featured collections"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => {
          setPaused(false);
          setResume((n) => n + 1);
        }}
      >
        {slides?.map((s, i) => (
          <article
            key={s.key}
            className={`ahx-slide ${i === active ? "is-active" : ""}`}
            aria-hidden={i !== active}
          >
            <img className="ahx-img" src={s.image} alt="" loading={i === 0 ? "eager" : "lazy"} />
            <div className="ahx-shade" />
            <div className="ahx-inner">
              <div className="ahx-copy">
                <span className="ahx-tag ahx-rise" style={{ "--d": 0 }}>{s.tag}</span>
                <h1 className="ahx-title ahx-rise" style={{ "--d": 1 }}>{s.title}</h1>
                {s.text && <p className="ahx-text ahx-rise" style={{ "--d": 2 }}>{s.text}</p>}
                <div className="ahx-actions ahx-rise" style={{ "--d": 3 }}>
                  {s.cta &&
                    (/^https?:/i.test(s.to) ? (
                      <a className="ahx-btn" href={s.to} tabIndex={i === active ? 0 : -1}>{s.cta}</a>
                    ) : (
                      <Link className="ahx-btn" to={s.to} tabIndex={i === active ? 0 : -1}>{s.cta}</Link>
                    ))}
                  {s.price && <span className="ahx-price">{s.price}</span>}
                </div>
              </div>
            </div>
          </article>
        ))}

        {count > 1 && (
          <div className="ahx-bar">
            <div className="ahx-tabs" style={{ "--n": count }}>
              {slides.map((s, i) => (
                <button
                  key={s.key}
                  type="button"
                  className={`ahx-tab ${i === active ? "is-active" : ""}`}
                  aria-current={i === active}
                  onClick={() => go(i)}
                >
                  <span className="ahx-tabname">{s.tab}</span>
                  <span className="ahx-ticks" key={i === active ? `on-${resume}` : "off"} aria-hidden="true">
                    {Array.from({ length: TICKS }, (_, n) => (
                      <i className="ahx-tick" style={{ "--i": n }} key={n} />
                    ))}
                  </span>
                </button>
              ))}
            </div>
            <div className="ahx-arrows">
              <button type="button" className="ahx-round" onClick={() => go(active - 1)} aria-label="Previous slide">
                <Arrow d="M15 5l-7 7 7 7" />
              </button>
              <button type="button" className="ahx-round" onClick={() => go(active + 1)} aria-label="Next slide">
                <Arrow d="M9 5l7 7-7 7" />
              </button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@800&family=Instrument+Sans:wght@400..700&display=swap');

.ahx-hero {
  --gold: #C7A66A;
  --bar: 112px;
  --gutter: clamp(16px, 2vw, 30px);
  position: relative;
  width: 100%;
  height: clamp(520px, calc(100vh - var(--customer-header-height, 112px)), 760px);
  height: clamp(520px, calc(100svh - var(--customer-header-height, 112px)), 760px);
  overflow: hidden;
  isolation: isolate;
  background: #123B3A;
  color: #fff;
  font-family: 'Instrument Sans', system-ui, sans-serif;
  line-height: 1.5;
}
.ahx-slide { position: absolute; inset: 0; opacity: 0; visibility: hidden; transition: opacity 1s ease, visibility 0s linear 1s; }
.ahx-slide.is-active { opacity: 1; visibility: visible; z-index: 1; transition: opacity 1s ease, visibility 0s; }
.ahx-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transform: scale(1.12); }
.ahx-slide.is-active .ahx-img { animation: ahx-drift 7.5s ease-out both; }
.ahx-shade {
  position: absolute; inset: 0;
  background:
    linear-gradient(90deg, rgba(6,34,39,.92) 0%, rgba(6,34,39,.72) 36%, rgba(6,34,39,.16) 68%, rgba(6,34,39,0) 100%),
    linear-gradient(0deg, rgba(6,34,39,.7) 0%, rgba(6,34,39,0) 32%);
}
.ahx-inner { position: relative; height: 100%; display: flex; align-items: center; padding: 0 var(--gutter) var(--bar); }
.ahx-copy { max-width: 680px; }
.ahx-hero .ahx-tag { display: inline-block; padding: 6px 18px; border: 1px solid rgba(255,255,255,.4); border-radius: 999px; background: rgba(255,255,255,.08); backdrop-filter: blur(6px); font-size: 14px; font-weight: 600; }
.ahx-hero .ahx-title { margin-top: 22px; max-width: 14em; color: #fff; font-family: 'Playfair Display', serif; font-weight: 800; font-size: clamp(34px, 5vw, 80px); line-height: 1.02; letter-spacing: -.02em; text-wrap: balance; }
.ahx-hero .ahx-text { margin-top: 22px; max-width: 58ch; font-size: clamp(16px, 1.4vw, 22px); color: rgba(255,255,255,.84); }
.ahx-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 22px; margin-top: 36px; }
.ahx-hero .ahx-btn { display: inline-flex; align-items: center; height: 56px; padding: 0 30px; border-radius: 8px; background: var(--gold); color: #171B1B; font-size: 15px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; box-shadow: 0 8px 20px -12px rgba(199,166,106,.55); transition: background .25s ease; }
.ahx-hero .ahx-btn:hover { background: #B28E52; }
.ahx-price { font-size: 17px; font-weight: 600; }
.ahx-slide.is-active .ahx-rise { animation: ahx-rise .9s cubic-bezier(.2,.7,.2,1) both; animation-delay: calc(var(--d) * 110ms + 250ms); }

.ahx-bar { position: absolute; left: 0; right: 0; bottom: 0; z-index: 3; height: var(--bar); display: flex; align-items: flex-end; gap: 32px; padding: 0 var(--gutter) 24px; background: linear-gradient(0deg, rgba(4,26,30,.72), rgba(4,26,30,0)); }
.ahx-tabs { flex: 1; min-width: 0; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: clamp(16px, 3vw, 48px); }
.ahx-hero .ahx-tab { display: flex; flex-direction: column; gap: 12px; min-width: 0; border: 0; background: none; text-align: left; color: rgba(255,255,255,.62); cursor: pointer; }
.ahx-hero .ahx-tab:hover, .ahx-hero .ahx-tab.is-active { color: #fff; }
.ahx-tabname { font-size: 15px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ahx-ticks { display: flex; align-items: flex-end; justify-content: space-between; width: 100%; height: 20px; }
.ahx-tick { width: 2px; height: 11px; background: rgba(255,255,255,.3); }
.ahx-tick:nth-child(6n + 1) { height: 20px; }
.ahx-tab.is-active .ahx-tick { animation: ahx-tick .25s ease forwards; animation-delay: calc(var(--i) * ${SLIDE_MS / TICKS}ms); }
.ahx-hero.is-paused .ahx-tick { animation-play-state: paused; }
.ahx-arrows { display: flex; gap: 12px; }
.ahx-hero .ahx-round { display: grid; place-items: center; width: 56px; height: 56px; border-radius: 50%; border: 1px solid rgba(255,255,255,.38); background: transparent; color: #fff; cursor: pointer; }
.ahx-hero .ahx-round:hover { background: var(--gold); border-color: var(--gold); color: #171B1B; }

@keyframes ahx-drift { from { transform: scale(1.02); } to { transform: scale(1.12); } }
@keyframes ahx-rise { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: none; } }
@keyframes ahx-tick { to { background: #C7A66A; } }

@media (max-width: 768px) {
  .ahx-hero { height: 580px; }
  .ahx-shade { background: linear-gradient(0deg, rgba(6,34,39,.95) 0%, rgba(6,34,39,.72) 48%, rgba(6,34,39,.15) 100%); }
  .ahx-inner { align-items: flex-end; }
  .ahx-arrows { display: none; }
  .ahx-tabname { font-size: 12.5px; }
}

@media (prefers-reduced-motion: reduce) {
  .ahx-slide, .ahx-slide .ahx-img, .ahx-slide .ahx-rise { animation: none !important; transition: none; }
}
`;