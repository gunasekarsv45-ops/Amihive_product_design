INSERT INTO brands (name, logo_url) VALUES
 ('Aster',                 '/images/brands/aster.svg'),
 ('Trailmark',             '/images/brands/trailmark.svg'),
 ('AMIHIVE Originals',     '/images/brands/amihive-originals.svg'),
 ('Lumiere',               '/images/brands/lumiere.svg'),
 ('Pulse',                 '/images/brands/pulse.svg'),
 ('Meridian',              '/images/brands/meridian.svg'),
 ('AMIHIVE Atelier',       '/images/brands/amihive-atelier.svg'),
 ('Aeronautics Division',  '/images/brands/aeronautics.svg'),
 ('Atlas Instrumentarium', '/images/brands/atlas.svg'),
 ('Forma Studio',          '/images/brands/forma.svg'),
 ('Kairo Instruments',     '/images/brands/kairo.svg'),
 ('Luma Geneve',           '/images/brands/luma.svg'),
 ('Maritime Workshop',     '/images/brands/maritime.svg'),
 ('Masterpiece Registry',  '/images/brands/masterpiece.svg'),
 ('Pulse Smart Atelier',   '/images/brands/pulse-smart.svg'),
 ('Trench & Co.',          '/images/brands/trench.svg')
ON CONFLICT (name) DO UPDATE SET logo_url = EXCLUDED.logo_url;
