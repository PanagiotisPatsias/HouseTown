-- Kind of property, in two levels: category (residence, commercial, land)
-- and subcategory (apartment, villa, office, ...). Both are optional, so
-- existing properties stay as they are until the realtor sets them.
-- Which subcategory belongs to which category is checked by the backend
-- (see property_types.py).
ALTER TABLE assets
    ADD COLUMN category    varchar(20),
    ADD COLUMN subcategory varchar(30);
