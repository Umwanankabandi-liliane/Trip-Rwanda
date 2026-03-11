export type ListingId = string;

export type ListingStatus = "pending" | "approved" | "rejected";

export type Listing = {
  id: ListingId;
  title: string;
  neighborhood: string;
  city: "Kigali";
  pricePerNightUsd: number;
  photos: { url: string; alt: string }[];
  status: ListingStatus;
  ownerName: string;
  ownerPhone?: string;
  maxGuests: number;
};

export type Booking = {
  id: string;
  listingId: ListingId;
  guestName: string;
  guestPhone?: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  createdAt: string; // ISO
};

