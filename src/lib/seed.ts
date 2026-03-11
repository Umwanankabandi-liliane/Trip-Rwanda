import type { Listing } from "./types";

export const seedListings: Listing[] = [
  {
    id: "l1",
    title: "Modern 1BR near Kigali Convention Centre",
    neighborhood: "Kacyiru",
    city: "Kigali",
    pricePerNightUsd: 80,
    maxGuests: 2,
    photos: [
      { url: "https://picsum.photos/seed/kigali-1/1200/800", alt: "Living room" },
      { url: "https://picsum.photos/seed/kigali-2/1200/800", alt: "Bedroom" },
      { url: "https://picsum.photos/seed/kigali-3/1200/800", alt: "Kitchen" },
    ],
    status: "approved",
    ownerName: "Aline",
    ownerPhone: "+250 7xx xxx xxx",
  },
  {
    id: "l2",
    title: "Cozy studio with city view",
    neighborhood: "Kimihurura",
    city: "Kigali",
    pricePerNightUsd: 55,
    maxGuests: 2,
    photos: [
      { url: "https://picsum.photos/seed/kigali-4/1200/800", alt: "Studio" },
      { url: "https://picsum.photos/seed/kigali-5/1200/800", alt: "Bathroom" },
    ],
    status: "approved",
    ownerName: "Eric",
    ownerPhone: "+250 7xx xxx xxx",
  },
  {
    id: "l3",
    title: "Family apartment close to shops",
    neighborhood: "Remera",
    city: "Kigali",
    pricePerNightUsd: 95,
    maxGuests: 4,
    photos: [
      { url: "https://picsum.photos/seed/kigali-6/1200/800", alt: "Living area" },
      { url: "https://picsum.photos/seed/kigali-7/1200/800", alt: "Bedroom" },
    ],
    status: "pending",
    ownerName: "Beata",
    ownerPhone: "+250 7xx xxx xxx",
  },
];

