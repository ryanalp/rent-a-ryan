'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookingRecord,
  BookingStatus,
  IMAGES,
  SERVICES,
  formatPKR,
  generateTicketCode,
} from '@/lib/data';

interface StickerPopupState {
  image: string;
  alt: string;
  title: string;
  subtitle: string;
}

interface CreateBookingInput {
  guestName: string;
  whatsapp: string;
  email?: string;
  location: string;
  notes?: string;
  dateId: string;
  dateLabel: string;
  isoDate: string;
  timeSlot: string;
  timeHour24: number;
  timeMinute: number;
  itemIds?: string[];
}

interface BookingContextValue {
  hydrated: boolean;
  selectedIds: string[];
  selectedItems: typeof SERVICES;
  totalPrice: number;
  totalMinutes: number;
  toggleQuest: (id: string) => void;
  addQuest: (id: string, showFeedback?: boolean) => void;
  removeQuest: (id: string) => void;
  clearInventory: () => void;
  bookings: BookingRecord[];
  latestBooking: BookingRecord | null;
  createBooking: (input: CreateBookingInput) => BookingRecord;
  updateBookingStatus: (id: string, status: BookingStatus) => void;
  deleteBooking: (id: string) => void;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toastMessage: string | null;
  toastVariant: 'primary' | 'secondary';
  showToast: (msg: string, variant?: 'primary' | 'secondary') => void;
  dismissToast: () => void;
  stickerPopup: StickerPopupState | null;
  showSticker: (popup: StickerPopupState) => void;
  dismissSticker: () => void;
}

const STORAGE_KEY = 'rentRyanState_v1';
const LEGACY_BOOKING_KEY = 'rentRyanBooking';

const BookingContext = createContext<BookingContextValue | null>(null);

interface PersistedState {
  selectedIds: string[];
  bookings: BookingRecord[];
  latestBookingId: string | null;
}

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [latestBookingId, setLatestBookingId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastVariant, setToastVariant] = useState<'primary' | 'secondary'>('primary');
  const [stickerPopup, setStickerPopup] = useState<StickerPopupState | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stickerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          if (Array.isArray(parsed.selectedIds)) {
            setSelectedIds(parsed.selectedIds.filter((id) => SERVICES.some((s) => s.id === id)));
          }
          if (Array.isArray(parsed.bookings)) {
            setBookings(parsed.bookings);
          }
          if (typeof parsed.latestBookingId === 'string') {
            setLatestBookingId(parsed.latestBookingId);
          }
        }
      } catch {
        // Ignore storage read errors
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedState = {
        selectedIds,
        bookings,
        latestBookingId,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, selectedIds, bookings, latestBookingId]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (stickerTimerRef.current) clearTimeout(stickerTimerRef.current);
    };
  }, []);

  const showToast = useCallback((msg: string, variant: 'primary' | 'secondary' = 'primary') => {
    setToastMessage(msg);
    setToastVariant(variant);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(null);
  }, []);

  const showSticker = useCallback((popup: StickerPopupState) => {
    setStickerPopup(popup);
    if (stickerTimerRef.current) clearTimeout(stickerTimerRef.current);
    stickerTimerRef.current = setTimeout(() => {
      setStickerPopup(null);
    }, 1900);
  }, []);

  const triggerSticker = useCallback(
    (isHeavy: boolean, nextTotal: number) => {
      if (isHeavy) {
        showSticker({
          image: IMAGES.stickerSweaty,
          alt: 'Sweaty stressed reaction sticker',
          title: `BRO RELAX?! (${formatPKR(nextTotal)})`,
          subtitle: 'That is a concerning amount of Ryan.',
        });
      } else {
        showSticker({
          image: IMAGES.stickerPrincess,
          alt: 'Giggling princess sticker',
          title: 'QUEST ADDED!',
          subtitle: 'Tap anywhere to continue',
        });
      }
    },
    [showSticker]
  );

  const dismissSticker = useCallback(() => {
    if (stickerTimerRef.current) clearTimeout(stickerTimerRef.current);
    setStickerPopup(null);
  }, []);

  const selectedItems = useMemo(
    () => SERVICES.filter((s) => selectedIds.includes(s.id)),
    [selectedIds]
  );

  const totalPrice = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.price, 0),
    [selectedItems]
  );

  const totalMinutes = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.minutes, 0),
    [selectedItems]
  );

  const addQuest = useCallback(
    (id: string, showFeedback = true) => {
      if (!SERVICES.some((s) => s.id === id)) return;
      setSelectedIds((prev) => {
        if (prev.includes(id)) {
          if (showFeedback) {
            showToast('That quest is already in your inventory.');
          }
          return prev;
        }
        const next = [...prev, id];
        if (showFeedback) {
          const nextTotal = SERVICES.filter((s) => next.includes(s.id)).reduce(
            (sum, item) => sum + item.price,
            0
          );
          const isHeavy = next.length >= 3 || nextTotal >= 5000;
          triggerSticker(isHeavy, nextTotal);
          showToast(
            isHeavy
              ? 'Whoa, high-roller booking! Ryan is sweating.'
              : 'Quest added to your inventory.'
          );
        }
        return next;
      });
    },
    [showToast, triggerSticker]
  );

  const removeQuest = useCallback(
    (id: string) => {
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      showToast('Quest removed from inventory.');
    },
    [showToast]
  );

  const toggleQuest = useCallback(
    (id: string) => {
      if (!SERVICES.some((s) => s.id === id)) return;
      setSelectedIds((prev) => {
        if (prev.includes(id)) {
          showToast('Quest removed from inventory.');
          return prev.filter((item) => item !== id);
        }
        const next = [...prev, id];
        const nextTotal = SERVICES.filter((s) => next.includes(s.id)).reduce(
          (sum, item) => sum + item.price,
          0
        );
        const isHeavy = next.length >= 3 || nextTotal >= 5000;
        triggerSticker(isHeavy, nextTotal);
        showToast(
          isHeavy
            ? 'Whoa, high-roller booking! Ryan is sweating.'
            : 'Quest added to your inventory.'
        );
        return next;
      });
    },
    [showToast, triggerSticker]
  );

  const clearInventory = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const createBooking = useCallback(
    (input: CreateBookingInput): BookingRecord => {
      const ids = input.itemIds && input.itemIds.length > 0 ? input.itemIds : selectedIds;
      const items = SERVICES.filter((s) => ids.includes(s.id)).map((s) => ({
        id: s.id,
        name: s.name,
        price: s.price,
        duration: s.duration,
        minutes: s.minutes,
        isAddon: s.isAddon,
      }));
      const total = items.reduce((sum, item) => sum + item.price, 0);
      const mins = items.reduce((sum, item) => sum + item.minutes, 0);
      const booking: BookingRecord = {
        id: `bk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        ticketCode: generateTicketCode(),
        createdAt: new Date().toISOString(),
        guestName: input.guestName.trim(),
        whatsapp: input.whatsapp.trim(),
        email: input.email?.trim() || undefined,
        location: input.location.trim() || 'Spot TBD',
        notes: input.notes?.trim() || undefined,
        dateId: input.dateId,
        dateLabel: input.dateLabel,
        isoDate: input.isoDate,
        timeSlot: input.timeSlot,
        timeHour24: input.timeHour24,
        timeMinute: input.timeMinute,
        items,
        totalPrice: total,
        totalMinutes: mins,
        status: 'confirmed',
      };
      setBookings((prev) => [booking, ...prev]);
      setLatestBookingId(booking.id);
      setSelectedIds([]);
      try {
        localStorage.setItem(LEGACY_BOOKING_KEY, JSON.stringify(booking));
      } catch {
        // Ignore storage write errors
      }
      return booking;
    },
    [selectedIds]
  );

  const updateBookingStatus = useCallback(
    (id: string, status: BookingStatus) => {
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
      showToast(`Booking marked as ${status}.`, 'secondary');
    },
    [showToast]
  );

  const deleteBooking = useCallback(
    (id: string) => {
      setBookings((prev) => prev.filter((b) => b.id !== id));
      setLatestBookingId((prev) => (prev === id ? null : prev));
      showToast('Booking deleted.');
    },
    [showToast]
  );

  const latestBooking = useMemo(() => {
    if (latestBookingId) {
      return bookings.find((b) => b.id === latestBookingId) || bookings[0] || null;
    }
    return bookings[0] || null;
  }, [bookings, latestBookingId]);

  const value = useMemo<BookingContextValue>(
    () => ({
      hydrated,
      selectedIds,
      selectedItems,
      totalPrice,
      totalMinutes,
      toggleQuest,
      addQuest,
      removeQuest,
      clearInventory,
      bookings,
      latestBooking,
      createBooking,
      updateBookingStatus,
      deleteBooking,
      isDrawerOpen,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      toastMessage,
      toastVariant,
      showToast,
      dismissToast,
      stickerPopup,
      showSticker,
      dismissSticker,
    }),
    [
      hydrated,
      selectedIds,
      selectedItems,
      totalPrice,
      totalMinutes,
      toggleQuest,
      addQuest,
      removeQuest,
      clearInventory,
      bookings,
      latestBooking,
      createBooking,
      updateBookingStatus,
      deleteBooking,
      isDrawerOpen,
      toastMessage,
      toastVariant,
      showToast,
      dismissToast,
      stickerPopup,
      showSticker,
      dismissSticker,
    ]
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return ctx;
}
