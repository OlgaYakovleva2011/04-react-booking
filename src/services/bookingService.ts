import type { Booking } from "@/types/booking";
import type { Room } from "@/types/room";

const apiUrl = import.meta.env.VITE_API_URL;

export async function fetchRooms(): Promise<Room[]> {
  const response = await fetch(`${apiUrl}/rooms`);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json() as Promise<Room[]>;
}

export async function createBooking(
  booking: Omit<Booking, "id" | "createdAt">,
): Promise<Booking> {
  const response = await fetch(`${apiUrl}/bookings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(booking),
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json() as Promise<Booking>;
}
