import { useEffect, useId } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { createBooking } from "@/services/bookingService";
import type { Room } from "@/types/room";
import styles from "./BookingForm.module.css";

const bookingSchema = z.object({
  roomId: z.string().min(1, { error: "Select a room" }),
  name: z
    .string()
    .trim()
    .min(2, { error: "At least 2 characters" })
    .max(50, { error: "Up to 50 characters" }),
  phone: z
    .string()
    .regex(/^\+380\d{9}$/, { error: "Use the format +380XXXXXXXXX" }),
  email: z.email({ error: "Enter a valid email" }).or(z.literal("")),
  date: z
    .string()
    .min(1, { error: "Select a date" })
    .refine((date) => date >= new Date().toLocaleDateString("en-CA"), {
      error: "This date is in the past",
    }),
  guests: z.preprocess(
    (val) => (val === "" || val === undefined ? NaN : Number(val)),
    z
      .number({ error: "At least 1 guest" })
      .int({ error: "At least 1 guest" })
      .min(1, { error: "At least 1 guest" }),
  ),
  mealPlan: z.string().min(1, { error: "Choose a meal plan" }),
  extras: z.array(z.string()),
  comment: z.string().trim().max(200, { error: "Up to 200 characters" }),
});

type BookingFormInput = z.input<typeof bookingSchema>;
type BookingFormValues = z.output<typeof bookingSchema>;

export type BookingFormProps = {
  rooms: Room[];
};

const defaultValues: BookingFormInput = {
  roomId: "",
  name: "",
  phone: "",
  email: "",
  date: "",
  guests: 1,
  mealPlan: "",
  extras: [],
  comment: "",
};

export function BookingForm({ rooms }: BookingFormProps) {
  "use no memo";

  const fieldId = useId();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<BookingFormInput, unknown, BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    mode: "onTouched",
    defaultValues,
  });

  useEffect(() => {
    if (isSubmitSuccessful) {
      reset(defaultValues);
    }
  }, [isSubmitSuccessful, reset]);

  const handleFormSubmit = async (values: BookingFormValues) => {
    try {
      const payload = {
        ...values,
        guests: Number(values.guests),
        email: values.email || undefined,
      };
      const booking = await createBooking(payload);
      toast.success(`Booking created: ${booking.name}, ${booking.date}`);
    } catch {
      setError("root", {
        type: "server",
        message: "Could not create the booking.",
      });
    }
  };

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={handleSubmit(handleFormSubmit)}
    >
      <div className={styles.field}>
        <label htmlFor={`${fieldId}-room`}>Room</label>
        <select id={`${fieldId}-room`} {...register("roomId")}>
          <option value="">Select a room</option>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name} · up to {room.capacity} guests
            </option>
          ))}
        </select>
        {errors.roomId && (
          <p className={styles.error}>{errors.roomId.message}</p>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor={`${fieldId}-name`}>Guest name</label>
        <input id={`${fieldId}-name`} type="text" {...register("name")} />
        {errors.name && <p className={styles.error}>{errors.name.message}</p>}
      </div>

      <div className={styles.field}>
        <label htmlFor={`${fieldId}-phone`}>Phone</label>
        <input
          id={`${fieldId}-phone`}
          type="tel"
          placeholder="+380XXXXXXXXX"
          {...register("phone")}
        />
        {errors.phone && <p className={styles.error}>{errors.phone.message}</p>}
      </div>

      <div className={styles.field}>
        <label htmlFor={`${fieldId}-email`}>Email</label>
        <input id={`${fieldId}-email`} type="email" {...register("email")} />
        {errors.email && <p className={styles.error}>{errors.email.message}</p>}
      </div>

      <div className={styles.field}>
        <label htmlFor={`${fieldId}-date`}>Check-in date</label>
        <input id={`${fieldId}-date`} type="date" {...register("date")} />
        {errors.date && <p className={styles.error}>{errors.date.message}</p>}
      </div>

      <div className={styles.field}>
        <label htmlFor={`${fieldId}-guests`}>Guests</label>
        <input
          id={`${fieldId}-guests`}
          type="number"
          min={1}
          {...register("guests")}
        />
        {errors.guests && (
          <p className={styles.error}>{errors.guests.message}</p>
        )}
      </div>

      <fieldset className={styles.fieldset}>
        <legend>Meal plan</legend>
        <label>
          <input type="radio" value="none" {...register("mealPlan")} />
          No meals
        </label>
        <label>
          <input type="radio" value="breakfast" {...register("mealPlan")} />
          Breakfast
        </label>
        <label>
          <input type="radio" value="half-board" {...register("mealPlan")} />
          Half board
        </label>
        {errors.mealPlan && (
          <p className={styles.error}>{errors.mealPlan.message}</p>
        )}
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend>Extras</legend>
        <label>
          <input type="checkbox" value="parking" {...register("extras")} />
          Parking
        </label>
        <label>
          <input type="checkbox" value="transfer" {...register("extras")} />
          Transfer
        </label>
      </fieldset>

      <div className={styles.field}>
        <label htmlFor={`${fieldId}-comment`}>Comment</label>
        <textarea id={`${fieldId}-comment`} {...register("comment")} />
        {errors.comment && (
          <p className={styles.error}>{errors.comment.message}</p>
        )}
      </div>

      {errors.root && (
        <p className={styles.formError}>{errors.root.message}</p>
      )}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Booking..." : "Book room"}
      </button>
    </form>
  );
}
