// The kinds of property, in two levels. The keys must match
// property_types.py in the backend. The names are used by the admin form
// (English) and later by the public site (Greek, English, German).

export type Category = "residence" | "commercial" | "land";

export const CATEGORIES = {
  residence: [
    "apartment", "studio", "maisonette", "detached_house", "villa",
    "loft", "bungalow", "building", "apartment_complex", "farm", "houseboat",
  ],
  commercial: [
    "office", "shop", "warehouse", "industrial", "craft_space",
    "hotel", "commercial_building", "hall", "exhibition_space", "other",
  ],
  land: ["plot", "agricultural", "island", "other"],
} as const satisfies Record<Category, readonly string[]>;

export const CATEGORY_KEYS = Object.keys(CATEGORIES) as Category[];

type Names = { categories: Record<Category, string>; sub: Record<Category, Record<string, string>> };

export const TYPE_NAMES: Record<"en" | "el" | "de", Names> = {
  en: {
    categories: { residence: "Residence", commercial: "Commercial", land: "Land" },
    sub: {
      residence: {
        apartment: "Apartment", studio: "Studio", maisonette: "Maisonette",
        detached_house: "Detached house", villa: "Villa", loft: "Loft", bungalow: "Bungalow",
        building: "Building", apartment_complex: "Apartment complex",
        farm: "Farm / Ranch", houseboat: "Houseboat",
      },
      commercial: {
        office: "Office", shop: "Shop", warehouse: "Warehouse", industrial: "Industrial space",
        craft_space: "Craft space", hotel: "Hotel", commercial_building: "Commercial building",
        hall: "Hall", exhibition_space: "Exhibition space", other: "Other",
      },
      land: { plot: "Plot", agricultural: "Agricultural land", island: "Island", other: "Other" },
    },
  },
  el: {
    categories: { residence: "Κατοικία", commercial: "Επαγγελματική στέγη", land: "Γη" },
    sub: {
      residence: {
        apartment: "Διαμέρισμα", studio: "Studio / Γκαρσονιέρα", maisonette: "Μεζονέτα",
        detached_house: "Μονοκατοικία", villa: "Βίλα", loft: "Loft", bungalow: "Bungalow",
        building: "Κτίριο", apartment_complex: "Συγκρότημα διαμερισμάτων",
        farm: "Φάρμα / Ράντσο", houseboat: "Πλωτό σπίτι",
      },
      commercial: {
        office: "Γραφείο", shop: "Κατάστημα", warehouse: "Αποθήκη", industrial: "Βιομηχανικός χώρος",
        craft_space: "Βιοτεχνικός χώρος", hotel: "Ξενοδοχείο",
        commercial_building: "Κτίριο επαγγελματικών χώρων", hall: "Αίθουσα",
        exhibition_space: "Εκθεσιακός χώρος", other: "Λοιπές κατηγορίες",
      },
      land: { plot: "Οικόπεδο", agricultural: "Αγροτεμάχιο", island: "Νησί", other: "Λοιπές κατηγορίες" },
    },
  },
  de: {
    categories: { residence: "Wohnen", commercial: "Gewerbe", land: "Grundstück" },
    sub: {
      residence: {
        apartment: "Wohnung", studio: "Studio", maisonette: "Maisonette",
        detached_house: "Einfamilienhaus", villa: "Villa", loft: "Loft", bungalow: "Bungalow",
        building: "Gebäude", apartment_complex: "Wohnanlage",
        farm: "Bauernhof / Ranch", houseboat: "Hausboot",
      },
      commercial: {
        office: "Büro", shop: "Ladengeschäft", warehouse: "Lager", industrial: "Industriefläche",
        craft_space: "Gewerbefläche", hotel: "Hotel", commercial_building: "Geschäftshaus",
        hall: "Halle", exhibition_space: "Ausstellungsfläche", other: "Sonstiges",
      },
      land: { plot: "Baugrundstück", agricultural: "Agrarland", island: "Insel", other: "Sonstiges" },
    },
  },
};
