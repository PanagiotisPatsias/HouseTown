-- Every property is either for sale or for rent.
-- Existing rows become 'sale'; change them in the admin if needed.
ALTER TABLE assets
    ADD COLUMN listing_type varchar(4) NOT NULL DEFAULT 'sale'
    CONSTRAINT assets_listing_type_check CHECK (listing_type IN ('sale', 'rent'));
