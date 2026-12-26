import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { BookingForm } from "@/components/BookingForm/BookingForm";
import { fetchRooms } from "@/services/bookingService";
import type { Room } from "@/types/room";
import styles from "./App.module.css";

export function App() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const loadRooms = async () => {
      try {
        setIsError(false);
        const data = await fetchRooms();
        setRooms(data);
      } catch {
        setIsError(true);
      }
    };

    void loadRooms();
  }, []);

  return (
    <>
      <main className={styles.page}>
        {isError && (
          <p className={styles.message}>
            Could not load rooms. Please reload the page.
          </p>
        )}
        <BookingForm rooms={rooms} />
      </main>
      <Toaster />
    </>
  );
}
