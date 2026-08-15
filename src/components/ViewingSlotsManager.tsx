"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useLanguage } from "@/contexts/LanguageContext";
import { createViewingSlot, deleteViewingSlot } from "@/lib/viewingSlot";
import { formatViewingSlotTime, type ViewingSlot } from "@/lib/types";

export function ViewingSlotsManager({ propertyId }: { propertyId: string }) {
  const { t, language } = useLanguage();
  const [slots, setSlots] = useState<ViewingSlot[]>([]);
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [capacity, setCapacity] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query(
      collection(db, "properties", propertyId, "viewingSlots"),
      orderBy("startTime", "asc")
    );
    return onSnapshot(
      q,
      (snapshot) => {
        setSlots(
          snapshot.docs.map((docSnapshot) => ({
            id: docSnapshot.id,
            ...(docSnapshot.data() as Omit<ViewingSlot, "id">),
          }))
        );
      },
      (err) => console.error("Failed to load viewing slots:", err)
    );
  }, [propertyId]);

  async function handleAddSlot(e: React.FormEvent) {
    e.preventDefault();
    if (!date || !startTime || !endTime || !capacity) return;
    setError(null);
    setAdding(true);
    try {
      await createViewingSlot(propertyId, {
        startTime: new Date(`${date}T${startTime}`).getTime(),
        endTime: new Date(`${date}T${endTime}`).getTime(),
        capacity: Number(capacity),
      });
      setDate("");
      setStartTime("");
      setEndTime("");
      setCapacity("");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.somethingWrong"));
    } finally {
      setAdding(false);
    }
  }

  async function handleRemoveSlot(slotId: string) {
    await deleteViewingSlot(propertyId, slotId);
  }

  return (
    <div className="mb-8 rounded-2xl bg-surface p-6 shadow-warm-sm">
      <h2 className="mb-4 text-lg font-semibold text-ink">{t("viewingSlots.title")}</h2>

      <form onSubmit={handleAddSlot} className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label htmlFor="slotDate" className="mb-1 block text-xs font-medium text-ink">
            {t("viewingSlots.date")}
          </label>
          <input
            id="slotDate"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="slotStart" className="mb-1 block text-xs font-medium text-ink">
            {t("viewingSlots.startTime")}
          </label>
          <input
            id="slotStart"
            type="time"
            required
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="slotEnd" className="mb-1 block text-xs font-medium text-ink">
            {t("viewingSlots.endTime")}
          </label>
          <input
            id="slotEnd"
            type="time"
            required
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="slotCapacity" className="mb-1 block text-xs font-medium text-ink">
            {t("viewingSlots.capacity")}
          </label>
          <input
            id="slotCapacity"
            type="number"
            min="1"
            required
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div className="col-span-2 sm:col-span-4">
          <button
            type="submit"
            disabled={adding}
            className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {adding ? t("viewingSlots.adding") : t("viewingSlots.addSlot")}
          </button>
        </div>
      </form>

      {error && <p className="mb-3 text-sm text-danger">{error}</p>}

      {slots.length === 0 ? (
        <p className="text-sm text-muted">{t("viewingSlots.noSlots")}</p>
      ) : (
        <ul className="space-y-2">
          {slots.map((slot) => (
            <li
              key={slot.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2 text-sm"
            >
              <span className="text-ink">{formatViewingSlotTime(slot, language)}</span>
              <span className="flex items-center gap-3">
                <span className="text-xs text-muted">
                  {t("viewingSlots.booked", {
                    booked: String(slot.bookedCount),
                    capacity: String(slot.capacity),
                  })}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveSlot(slot.id)}
                  className="text-xs font-medium text-danger underline underline-offset-2"
                >
                  {t("viewingSlots.remove")}
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
