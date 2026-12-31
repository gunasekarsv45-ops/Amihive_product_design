-- Fix image paths for seeded products 33-42 and their variants.
-- Points them to existing files in uploads/products.
BEGIN;

UPDATE products
SET image_url = CASE id
    WHEN 33 THEN '/images/products/voyager-leather-analog.jpg'
    WHEN 34 THEN '/images/products/celeste-minimal-mesh.jpg'
    WHEN 35 THEN '/images/products/lumiere-rose-gold.jpg'
    WHEN 36 THEN '/images/products/aster-classic-chronograph.jpg'
    WHEN 37 THEN '/images/products/daily-canvas-quartz.jpg'
    WHEN 38 THEN '/images/products/pulse-amoled-smartwatch.jpg'
    WHEN 39 THEN '/images/products/meridian-steel-automatic.jpg'
    WHEN 40 THEN '/images/products/tide-diver-200m.jpg'
    WHEN 41 THEN '/images/products/nova-ultra-gps.jpg'
    WHEN 42 THEN '/images/products/aster-no04-automatic.jpg'
END
WHERE id IN (33, 34, 35, 36, 37, 38, 39, 40, 41, 42);

UPDATE product_variants v
SET image_url = p.image_url
FROM products p
WHERE v.product_id = p.id
  AND v.image_url NOT LIKE '/images/products/%';

COMMIT;
