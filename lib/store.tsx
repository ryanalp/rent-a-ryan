'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookingRecord,
  IMAGES,
  QuestService,
  SERVICES as FALLBACK_SERVICE_METADATA,
  formatDurationLabel,
  formatPKR,
} from '@/lib/data';

interface StickerPopupState {
  image: string;
  alt: string;
  title: string;
  subtitle: string;
}

interface RemoteServiceDTO {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  active: boolean;
  category: 'hangout' | 'food' | 'brain';
  isAddon: boolean;
  displayOrder: number;
}

interface BookingContextValue {
  hydrated: boolean;
  services: QuestService[];
  servicesLoaded: boolean;
  addonAdvice: QuestService | undefined;
  selectedIds: string[];
  selectedItems: QuestService[];
  totalPrice: number;
  totalMinutes: number;
  toggleQuest: (id: string) => void;
  addQuest: (id: string, showFeedback?: boolean) => void;
  removeQuest: (id: string) => void;
  clearInventory: () => void;
  latestBooking: BookingRecord | null;
  setLatestBooking: (booking: BookingRecord | null) => void;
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

const INVENTORY_STORAGE_KEY = 'rentRyanInventory_v2';
const LATEST_BOOKING_SESSION_KEY = 'rentRyanConfirmedBooking_v2';

const BookingContext = createContext<BookingContextValue | null>(null);

function mergeRemoteServices(remote: RemoteServiceDTO[]): QuestService[] {
  return remote.map((r) => {
    const meta = FALLBACK_SERVICE_METADATA.find((m) => m.id === r.id);
    const group =
      meta?.group || (r.category === 'food' ? 'food' : r.category === 'brain' ? 'brain' : 'just-ryan');
    return {
      id: r.id,
      code: meta?.code || `QUEST_${String(r.displayOrder).padStart(2, '0')} · ${r.category.toUpperCase()}`,
      name: r.name,
      price: r.price,
      duration: r.isAddon || r.duration <= 0 ? 'Add-on' : `${r.duration} min`,
      shortDuration: formatDurationLabel(r.duration, r.isAddon),
      minutes: r.duration,
      category: r.category,
      group,
      isAddon: r.isAddon,
      location: meta?.location || 'TBD',
      image: meta?.image || IMAGES.ryanPortrait,
      icon: meta?.icon || 'hand',
      desc: r.description,
      included: meta?.included || ['Verified Ryan presence', 'Instant booking ticket'],
      notIncluded: meta?.notIncluded || ['Refunds of any kind'],
    };
  });
}

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [services, setServices] = useState<QuestService[]>(FALLBACK_SERVICE_METADATA);
  const [servicesLoaded, setServicesLoaded] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [latestBooking, setLatestBookingState] = useState<BookingRecord | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastVariant, setToastVariant] = useState<'primary' | 'secondary'>('primary');
  const [stickerPopup, setStickerPopup] = useState<StickerPopupState | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stickerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate inventory cart and session-confirmed ticket
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const rawCart = localStorage.getItem(INVENTORY_STORAGE_KEY);
        if (rawCart) {
          const parsed = JSON.parse(rawCart) as unknown;
          if (Array.isArray(parsed)) {
            setSelectedIds(parsed.filter((id): id is string => typeof id === 'string'));
          }
        }
        const rawTicket = sessionStorage.getItem(LATEST_BOOKING_SESSION_KEY);
        if (rawTicket) {
          const parsedTicket = JSON.parse(rawTicket) as BookingRecord;
          if (parsedTicket && typeof parsedTicket.bookingReference === 'string') {
            setLatestBookingState(parsedTicket);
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

  // Load authoritative services catalog from Firestore via GET /api/services
  useEffect(() => {
    let cancelled = false;
    fetch('/api/services', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as { services?: RemoteServiceDTO[] };
      })
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.services) || data.services.length === 0) {
          return;
        }
        const merged = mergeRemoteServices(data.services);
        setServices(merged);
        setSelectedIds((prev) => prev.filter((id) => merged.some((s) => s.id === id)));
      })
      .catch(() => {
        // Keep existing UI metadata if Firestore is not yet configured in preview
      })
      .finally(() => {
        if (!cancelled) setServicesLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Persist only the shopping inventory selection locally (never bookings!)
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(selectedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, selectedIds]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (stickerTimerRef.current) clearTimeout(stickerTimerRef.current);
    };
  }, []);

  const setLatestBooking = useCallback((booking: BookingRecord | null) => {
    setLatestBookingState(booking);
    try {
      if (booking) {
        sessionStorage.setItem(LATEST_BOOKING_SESSION_KEY, JSON.stringify(booking));
      } else {
        sessionStorage.removeItem(LATEST_BOOKING_SESSION_KEY);
      }
    } catch {
      // Ignore sessionStorage errors
    }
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
    () => services.filter((s) => selectedIds.includes(s.id)),
    [services, selectedIds]
  );

  const addonAdvice = useMemo(
    () => services.find((s) => s.isAddon || s.id === 'advice'),
    [services]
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
      if (!services.some((s) => s.id === id)) return;
      setSelectedIds((prev) => {
        if (prev.includes(id)) {
          if (showFeedback) {
            showToast('That quest is already in your inventory.');
          }
          return prev;
        }
        const next = [...prev, id];
        if (showFeedback) {
          const nextTotal = services
            .filter((s) => next.includes(s.id))
            .reduce((sum, item) => sum + item.price, 0);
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
    [services, showToast, triggerSticker]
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
      if (!services.some((s) => s.id === id)) return;
      setSelectedIds((prev) => {
        if (prev.includes(id)) {
          showToast('Quest removed from inventory.');
          return prev.filter((item) => item !== id);
        }
        const next = [...prev, id];
        const nextTotal = services
          .filter((s) => next.includes(s.id))
          .reduce((sum, item) => sum + item.price, 0);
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
    [services, showToast, triggerSticker]
  );

  const clearInventory = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const value = useMemo<BookingContextValue>(
    () => ({
      hydrated,
      services,
      servicesLoaded,
      addonAdvice,
      selectedIds,
      selectedItems,
      totalPrice,
      totalMinutes,
      toggleQuest,
      addQuest,
      removeQuest,
      clearInventory,
      latestBooking,
      setLatestBooking,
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
      services,
      servicesLoaded,
      addonAdvice,
      selectedIds,
      selectedItems,
      totalPrice,
      totalMinutes,
      toggleQuest,
      addQuest,
      removeQuest,
      clearInventory,
      latestBooking,
      setLatestBooking,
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
