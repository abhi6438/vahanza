-- Display name of the default brand: "Vahanza" → "VahanAdda".
-- The tenant id stays 'vahanza' on purpose (X-Brand, VITE_BRAND, brands/vahanza.json, every tenant_id row).
-- Safe to run more than once.
update public.tenants set name = 'VahanAdda' where id = 'vahanza';
