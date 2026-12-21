"""The kinds of property, in two levels (the same idea as Spitogatos).

This is the only place that lists them. The admin form and the filters
on the website use the same keys; the Greek, English and German names
live in the frontend language files.
"""

CATEGORIES: dict[str, tuple[str, ...]] = {
    "residence": (
        "apartment", "studio", "maisonette", "detached_house", "villa",
        "loft", "bungalow", "building", "apartment_complex", "farm",
        "houseboat",
    ),
    "commercial": (
        "office", "shop", "warehouse", "industrial", "craft_space",
        "hotel", "commercial_building", "hall", "exhibition_space", "other",
    ),
    "land": ("plot", "agricultural", "island", "other"),
}


def check_type(category: str | None, subcategory: str | None) -> str | None:
    """Return an error message if the pair is not allowed, else None.

    Both may be empty (old properties have no type yet). A subcategory
    needs a category, and must belong to it.
    """
    if category is None:
        if subcategory is not None:
            return "subcategory needs a category"
        return None
    if category not in CATEGORIES:
        return f"unknown category: {category}"
    if subcategory is not None and subcategory not in CATEGORIES[category]:
        return f"subcategory '{subcategory}' does not belong to '{category}'"
    return None
