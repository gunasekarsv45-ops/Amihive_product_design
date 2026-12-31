-- Batch 1 (Home) seed data
-- Run manually AFTER the app has started once (ddl-auto=update creates the new columns/tables).
-- WHERE id = 1 in the hero UPDATE = the "Home Hero" banner id. Change it to match your DB.
-- Image paths (/images/products/...) must exist in the uploads/ folder.

-- 1. Banners
UPDATE banners
SET sort_order = id, cta_text = 'Shop now', show_countdown = false
WHERE placement = 'Home Hero';

UPDATE banners
SET subtitle = 'Automatic movements. Sapphire crystal. Built to be worn daily.',
    show_countdown = true,
    countdown_ends_at = now() + interval '7 days'
WHERE id = 1;

INSERT INTO banners (title, image_url, placement, start_date, end_date, status, link_url,
                     device, campaign, subtitle, cta_text, sort_order, show_countdown, countdown_ends_at)
SELECT 'Curated Horology',
       '/images/products/aster-no04-automatic.jpg',
       'Home Promo', current_date, current_date + 30, 'ACTIVE', '/products', 'All',
       'Atelier Edit',
       'Verified calibres, sapphire crystal and heirloom-grade leather from independent studios.',
       'Explore collection', 0, true, now() + interval '14 days'
WHERE NOT EXISTS (SELECT 1 FROM banners WHERE placement = 'Home Promo');

-- 2. Value deal offer
INSERT INTO offers (title, description, discount_type, discount_value, start_date, end_date,
                    coupon_code, min_order_value, usage_limit, usage_count, audience, paused)
SELECT 'Flat ₹100 Off', 'Flat discount on qualifying orders', 'FIXED', 100,
       now() - interval '1 hour', now() + interval '80 days 6 hours 12 minutes', 'FLAT100', 1299, NULL, 0, 'ALL_CUSTOMERS', false
WHERE NOT EXISTS (SELECT 1 FROM offers WHERE coupon_code = 'FLAT100');

-- 3. Budget tiers
DELETE FROM budget_tiers;
INSERT INTO budget_tiers (label, min_price, max_price, sort_order, active) VALUES
 ('Under ₹2,500',  0,        2500,  1, true),
 ('Under ₹5,000',  0,        5000,  2, true),
 ('Under ₹10,000', 0,        10000, 3, true),
 ('₹10,000+',      10000.01, NULL,  4, true);

-- 4. Home content
DELETE FROM home_content
WHERE section IN ('material_spotlight','integrity_pillars','trust_bar','announcement');

INSERT INTO home_content (section, sort_order, icon, title, description, image_url, tag,
                          stat_one_label, stat_one_value, stat_two_label, stat_two_value, active) VALUES
('material_spotlight',1,NULL,'Self-Winding Mechanical Calibres',
 'Custom tungsten rotors ensure rapid kinetic transfer. Regulated in five physical positions for impeccable chronometric consistency.',
 '/images/products/aster-no04-automatic.jpg',
 'FIELD 01: ENGINE','Reserve','42h','Rate','4 Hz / 28.8k',true),
('material_spotlight',2,NULL,'Double-Domed Sapphire Crystal',
 'Diamond-cut Corundum with a 9 Mohs hardness rating. Dual internal anti-reflective coating delivers zero glare across bright sunlight.',
 '/images/products/celeste-minimal-mesh.jpg',
 'FIELD 02: CLARITY','Hardness','9 Mohs','Coating','5-Layer AR',true),
('material_spotlight',3,NULL,'Saddlery Bridle Hides',
 'Pit-tanned with mimosa bark over 60 days. Hand-stitched with waxed French linen threads and burnished with natural beeswax.',
 '/images/products/minimal-slim-quartz.jpg',
 'FIELD 03: TACTILITY','Origin','Nilgiris','Thickness','3.2 mm',true),

('integrity_pillars',1,'shield','Sapphire Crystal',
 'Every dial is shielded by non-reflective, anti-scratch synthetic sapphire crystals engineered to withstand decades of daily wear.',
 NULL,'Mohs Hardness 9',NULL,NULL,NULL,NULL,true),
('integrity_pillars',2,'award','Full-Grain Leather',
 'Never buffed, sanded, or plastic-coated. Every hide displays natural micro-creases and gains a deep, lustrous golden patina.',
 NULL,'Uncorrected Top Hide',NULL,NULL,NULL,NULL,true),
('integrity_pillars',3,'zap','Hand-Glazed Ceramics',
 'Vessels vitrified at high cone temperatures ensuring food safety, thermal resilience, and individual ash glaze markings.',
 NULL,'1280°C High Fire',NULL,NULL,NULL,NULL,true),
('integrity_pillars',4,'check-circle','Small-Batch Runs',
 'Numbered sequence hallmarking protects craftspeople from unsustainable industrial velocity and guarantees exclusivity.',
 NULL,'≤ 50 Units Per Quarter',NULL,NULL,NULL,NULL,true),

('trust_bar',1,'truck','Secure Express Delivery','Insured dispatch within 48 hours',NULL,NULL,NULL,NULL,NULL,NULL,true),
('trust_bar',2,'shield','Authenticity Certificate','Maker stamped serial ledger',NULL,NULL,NULL,NULL,NULL,NULL,true),
('trust_bar',3,'rotate','7-Day Studio Returns','No friction inspection guarantee',NULL,NULL,NULL,NULL,NULL,NULL,true),
('trust_bar',4,'check','Fair Guild Revenue','Direct profit sharing with artisans',NULL,NULL,NULL,NULL,NULL,NULL,true),

('announcement',1,'shield','Secure payments',NULL,NULL,NULL,NULL,NULL,NULL,NULL,true),
('announcement',2,'truck','Free delivery above {freeShipping}',NULL,NULL,NULL,NULL,NULL,NULL,NULL,true),
('announcement',3,'rotate','Easy 7-day returns',NULL,NULL,NULL,NULL,NULL,NULL,NULL,true),
('announcement',4,'check','Verified authentic craft',NULL,NULL,NULL,NULL,NULL,NULL,NULL,true),
('announcement',5,'badge','Atelier Certified',NULL,NULL,NULL,NULL,NULL,NULL,NULL,true),
('announcement',6,'clock','48h Express Dispatch',NULL,NULL,NULL,NULL,NULL,NULL,NULL,true);
