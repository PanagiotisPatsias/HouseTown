-- Photos for the moving slideshow at the top of the home page.
-- The realtor uploads and orders them; each can optionally link to a property.
-- If that property is deleted, the slide stays but loses its link.
CREATE TABLE slides (
    id       serial PRIMARY KEY,
    url      varchar NOT NULL,
    position integer NOT NULL,
    caption  varchar(120),
    asset_id integer REFERENCES assets(id) ON DELETE SET NULL
);
