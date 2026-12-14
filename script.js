/* ==========================================================================
   SkillSwap - Peer Skill Exchange Platform
   Plain JavaScript logic, localStorage persistence, and UI rendering.
   ========================================================================== */

export const STORAGE_KEY = "skillswap_platform_state_v1";
export const INITIAL_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;

export const ALLOWED_CATEGORIES = [
  "Programming",
  "Design",
  "Languages",
  "Music",
  "Academics",
];

export const ALLOWED_LEVELS = ["Beginner", "Intermediate", "Advanced"];
export const ALLOWED_DURATIONS = ["30m", "60m"];

/* Helper: make an ISO time string offset from a base time in minutes */
function offsetMinutesIso(baseNowMs, offsetMinutes) {
  const date = new Date(baseNowMs + offsetMinutes * 60 * 1000);
  date.setSeconds(0, 0);
  return date.toISOString();
}

/* Helper: make an ISO time string for a future day at a clean hour */
function futureDaySlotIso(baseNowMs, daysAhead, hour, minute = 0) {
  const date = new Date(baseNowMs);
  date.setDate(date.getDate() + daysAhead);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

/* Helper: clone state safely so pure functions never mutate inputs */
function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

/* ==========================================================================
   PART 1: SEED DATA & PURE BUSINESS LOGIC (Also tested by unit tests)
   ========================================================================== */

/* Build the default demo data for first launch or Reset Demo */
export function createSeedState(baseNowMs = Date.now()) {
  const users = [
    {
      id: "usr-alex",
      name: "Alex Johnson",
      specialty: "Design",
      initials: "AJ",
      avatar: "/src/assets/images/avatar_alex_design_1797238244747.jpg",
    },
    {
      id: "usr-sarah",
      name: "Sarah Chen",
      specialty: "Code",
      initials: "SC",
      avatar: "/src/assets/images/avatar_sarah_code_1797238247220.jpg",
    },
    {
      id: "usr-david",
      name: "David Smith",
      specialty: "Music",
      initials: "DS",
      avatar: "/src/assets/images/avatar_david_music_1797238249332.jpg",
    },
    {
      id: "usr-priya",
      name: "Priya Patel",
      specialty: "Languages",
      initials: "PP",
      avatar: "/src/assets/images/avatar_priya_lang_1797238248002.jpg",
    },
  ];

  // Useful timestamps so every feature works right away on launch
  const pastCompletedTime = offsetMinutesIso(baseNowMs, -24 * 60); // 1 day ago
  const startedThirtyMinsAgo = offsetMinutesIso(baseNowMs, -30); // ready to mark completed
  const startsInFortyFiveMins = offsetMinutesIso(baseNowMs, 45); // < 2h -> 50% refund test
  const tomorrowTenAm = futureDaySlotIso(baseNowMs, 1, 10, 0); // >= 2h -> 100% refund & overlap test
  const tomorrowTwoPm = futureDaySlotIso(baseNowMs, 1, 14, 0);
  const dayTwoElevenAm = futureDaySlotIso(baseNowMs, 2, 11, 0);
  const dayTwoFourPm = futureDaySlotIso(baseNowMs, 2, 16, 0);
  const dayThreeTenAm = futureDaySlotIso(baseNowMs, 3, 10, 0);
  const dayThreeThreePm = futureDaySlotIso(baseNowMs, 3, 15, 0);
  const dayFourElevenAm = futureDaySlotIso(baseNowMs, 4, 11, 0);
  const dayFourFivePm = futureDaySlotIso(baseNowMs, 4, 17, 0);
  const dayFiveTenAm = futureDaySlotIso(baseNowMs, 5, 10, 0);
  const daySixTwoPm = futureDaySlotIso(baseNowMs, 6, 14, 0);

  // 13 realistic skill offers across all 5 categories (1 is fully booked)
  const offers = [
    {
      id: "OFF-101",
      title: "UI Wireframing & Design Systems in Figma",
      mentorId: "usr-alex",
      mentorName: "Alex Johnson",
      category: "Design",
      level: "Intermediate",
      duration: "60m",
      creditCost: 3,
      rating: 4.9,
      ratingCount: 8,
      slots: [
        { id: "SL-101-1", startTime: startedThirtyMinsAgo, status: "booked" },
        { id: "SL-101-2", startTime: dayTwoElevenAm, status: "open" },
        { id: "SL-101-3", startTime: dayFourElevenAm, status: "open" },
      ],
    },
    {
      id: "OFF-102",
      title: "Color Theory & Editorial Typography",
      mentorId: "usr-alex",
      mentorName: "Alex Johnson",
      category: "Design",
      level: "Beginner",
      duration: "30m",
      creditCost: 2,
      rating: 4.7,
      ratingCount: 5,
      slots: [
        { id: "SL-102-1", startTime: dayTwoFourPm, status: "booked" },
        { id: "SL-102-2", startTime: dayThreeTenAm, status: "open" },
        { id: "SL-102-3", startTime: dayFiveTenAm, status: "open" },
      ],
    },
    {
      id: "OFF-103",
      title: "Responsive Portfolio Critique & Layout Polish",
      mentorId: "usr-sarah",
      mentorName: "Sarah Chen",
      category: "Design",
      level: "Advanced",
      duration: "60m",
      creditCost: 4,
      rating: 4.8,
      ratingCount: 6,
      // Zero open slots -> shows prominent FULLY BOOKED badge and disabled button
      slots: [
        { id: "SL-103-1", startTime: dayThreeThreePm, status: "booked" },
      ],
    },
    {
      id: "OFF-104",
      title: "JavaScript DOM & Async Fundamentals",
      mentorId: "usr-sarah",
      mentorName: "Sarah Chen",
      category: "Programming",
      level: "Beginner",
      duration: "60m",
      creditCost: 2,
      rating: 4.9,
      ratingCount: 11,
      slots: [
        { id: "SL-104-1", startTime: pastCompletedTime, status: "booked" },
        { id: "SL-104-2", startTime: tomorrowTwoPm, status: "open" },
        { id: "SL-104-3", startTime: dayFourElevenAm, status: "open" },
      ],
    },
    {
      id: "OFF-105",
      title: "Python Data Analysis & Clean Scripts",
      mentorId: "usr-sarah",
      mentorName: "Sarah Chen",
      category: "Programming",
      level: "Intermediate",
      duration: "60m",
      creditCost: 3,
      rating: 4.8,
      ratingCount: 7,
      slots: [
        // Same timestamp as Alex's booked slot (tomorrowTenAm) so overlap check is easy to test
        { id: "SL-105-1", startTime: tomorrowTenAm, status: "open" },
        { id: "SL-105-2", startTime: dayTwoElevenAm, status: "open" },
        { id: "SL-105-3", startTime: dayFiveTenAm, status: "open" },
      ],
    },
    {
      id: "OFF-106",
      title: "Algorithmic Problem Solving & Interview Prep",
      mentorId: "usr-sarah",
      mentorName: "Sarah Chen",
      category: "Programming",
      level: "Advanced",
      duration: "60m",
      creditCost: 5,
      rating: 4.9,
      ratingCount: 9,
      slots: [
        { id: "SL-106-1", startTime: dayThreeThreePm, status: "open" },
        { id: "SL-106-2", startTime: daySixTwoPm, status: "open" },
      ],
    },
    {
      id: "OFF-107",
      title: "Acoustic Guitar Fingerpicking Essentials",
      mentorId: "usr-david",
      mentorName: "David Smith",
      category: "Music",
      level: "Beginner",
      duration: "30m",
      creditCost: 1,
      rating: 4.6,
      ratingCount: 6,
      slots: [
        { id: "SL-107-1", startTime: tomorrowTwoPm, status: "open" },
        { id: "SL-107-2", startTime: dayThreeTenAm, status: "open" },
        { id: "SL-107-3", startTime: daySixTwoPm, status: "open" },
      ],
    },
    {
      id: "OFF-108",
      title: "Music Theory: Chord Progressions & Ear Training",
      mentorId: "usr-david",
      mentorName: "David Smith",
      category: "Music",
      level: "Intermediate",
      duration: "60m",
      creditCost: 3,
      rating: 4.8,
      ratingCount: 4,
      slots: [
        { id: "SL-108-1", startTime: startsInFortyFiveMins, status: "booked" },
        { id: "SL-108-2", startTime: dayTwoFourPm, status: "open" },
        { id: "SL-108-3", startTime: dayFourFivePm, status: "open" },
      ],
    },
    {
      id: "OFF-109",
      title: "Home Audio Mixing & Vocal Cleanup",
      mentorId: "usr-david",
      mentorName: "David Smith",
      category: "Music",
      level: "Advanced",
      duration: "60m",
      creditCost: 4,
      rating: 4.7,
      ratingCount: 5,
      slots: [
        { id: "SL-109-1", startTime: dayFourElevenAm, status: "open" },
        { id: "SL-109-2", startTime: dayFiveTenAm, status: "open" },
      ],
    },
    {
      id: "OFF-110",
      title: "Conversational Spanish for Travel & Study",
      mentorId: "usr-priya",
      mentorName: "Priya Patel",
      category: "Languages",
      level: "Beginner",
      duration: "30m",
      creditCost: 1,
      rating: 4.9,
      ratingCount: 10,
      slots: [
        { id: "SL-110-1", startTime: tomorrowTwoPm, status: "open" },
        { id: "SL-110-2", startTime: dayFourFivePm, status: "open" },
      ],
    },
    {
      id: "OFF-111",
      title: "Business Hindi & Formal Presentation Skills",
      mentorId: "usr-priya",
      mentorName: "Priya Patel",
      category: "Languages",
      level: "Intermediate",
      duration: "60m",
      creditCost: 2,
      rating: 4.8,
      ratingCount: 6,
      slots: [
        { id: "SL-111-1", startTime: tomorrowTenAm, status: "booked" },
        { id: "SL-111-2", startTime: dayThreeThreePm, status: "open" },
        { id: "SL-111-3", startTime: daySixTwoPm, status: "open" },
      ],
    },
    {
      id: "OFF-112",
      title: "Calculus II: Integration & Series Workshop",
      mentorId: "usr-sarah",
      mentorName: "Sarah Chen",
      category: "Academics",
      level: "Intermediate",
      duration: "60m",
      creditCost: 3,
      rating: 4.7,
      ratingCount: 8,
      slots: [
        { id: "SL-112-1", startTime: dayTwoFourPm, status: "open" },
        { id: "SL-112-2", startTime: dayFiveTenAm, status: "open" },
      ],
    },
    {
      id: "OFF-113",
      title: "Academic Essay Structure & Citation Mastery",
      mentorId: "usr-priya",
      mentorName: "Priya Patel",
      category: "Academics",
      level: "Beginner",
      duration: "30m",
      creditCost: 2,
      rating: 4.6,
      ratingCount: 5,
      slots: [
        { id: "SL-113-1", startTime: dayThreeTenAm, status: "open" },
        { id: "SL-113-2", startTime: daySixTwoPm, status: "open" },
      ],
    },
  ];

  // Seed realistic sessions so Cancellation (<2h & >=2h), Rating, and Mentor Completion all work immediately
  const sessions = [
    {
      id: "SK-4102",
      offerId: "OFF-104",
      slotId: "SL-104-1",
      skillTitle: "JavaScript DOM & Async Fundamentals",
      mentorId: "usr-sarah",
      mentorName: "Sarah Chen",
      learnerId: "usr-alex",
      learnerName: "Alex Johnson",
      startTime: pastCompletedTime,
      creditCost: 2,
      status: "Completed",
      rated: false,
      givenRating: null,
      createdAt: offsetMinutesIso(baseNowMs, -36 * 60),
    },
    {
      id: "SK-4219",
      offerId: "OFF-108",
      slotId: "SL-108-1",
      skillTitle: "Music Theory: Chord Progressions & Ear Training",
      mentorId: "usr-david",
      mentorName: "David Smith",
      learnerId: "usr-alex",
      learnerName: "Alex Johnson",
      startTime: startsInFortyFiveMins,
      creditCost: 3,
      status: "Booked",
      rated: false,
      givenRating: null,
      createdAt: offsetMinutesIso(baseNowMs, -5 * 60),
    },
    {
      id: "SK-4388",
      offerId: "OFF-111",
      slotId: "SL-111-1",
      skillTitle: "Business Hindi & Formal Presentation Skills",
      mentorId: "usr-priya",
      mentorName: "Priya Patel",
      learnerId: "usr-alex",
      learnerName: "Alex Johnson",
      startTime: tomorrowTenAm,
      creditCost: 2,
      status: "Booked",
      rated: false,
      givenRating: null,
      createdAt: offsetMinutesIso(baseNowMs, -2 * 60),
    },
    {
      id: "SK-4451",
      offerId: "OFF-101",
      slotId: "SL-101-1",
      skillTitle: "UI Wireframing & Design Systems in Figma",
      mentorId: "usr-alex",
      mentorName: "Alex Johnson",
      learnerId: "usr-priya",
      learnerName: "Priya Patel",
      startTime: startedThirtyMinsAgo,
      creditCost: 3,
      status: "Booked",
      rated: false,
      givenRating: null,
      createdAt: offsetMinutesIso(baseNowMs, -18 * 60),
    },
    {
      id: "SK-4507",
      offerId: "OFF-102",
      slotId: "SL-102-1",
      skillTitle: "Color Theory & Editorial Typography",
      mentorId: "usr-alex",
      mentorName: "Alex Johnson",
      learnerId: "usr-david",
      learnerName: "David Smith",
      startTime: dayTwoFourPm,
      creditCost: 2,
      status: "Booked",
      rated: false,
      givenRating: null,
      createdAt: offsetMinutesIso(baseNowMs, -90),
    },
    {
      id: "SK-4612",
      offerId: "OFF-103",
      slotId: "SL-103-1",
      skillTitle: "Responsive Portfolio Critique & Layout Polish",
      mentorId: "usr-sarah",
      mentorName: "Sarah Chen",
      learnerId: "usr-david",
      learnerName: "David Smith",
      startTime: dayThreeThreePm,
      creditCost: 4,
      status: "Booked",
      rated: false,
      givenRating: null,
      createdAt: offsetMinutesIso(baseNowMs, -60),
    },
  ];

  // Every user starts with 10 Initial Credits, plus matching entries for all seeded bookings/completions
  const initTime = offsetMinutesIso(baseNowMs, -72 * 60);
  const ledger = [
    // Initial Bonuses (+10 each)
    {
      id: "TX-1001",
      userId: "usr-alex",
      timestamp: initTime,
      type: "Initial Bonus",
      skillName: "Welcome Starting Credits",
      amount: INITIAL_CREDITS,
    },
    {
      id: "TX-1002",
      userId: "usr-sarah",
      timestamp: initTime,
      type: "Initial Bonus",
      skillName: "Welcome Starting Credits",
      amount: INITIAL_CREDITS,
    },
    {
      id: "TX-1003",
      userId: "usr-david",
      timestamp: initTime,
      type: "Initial Bonus",
      skillName: "Welcome Starting Credits",
      amount: INITIAL_CREDITS,
    },
    {
      id: "TX-1004",
      userId: "usr-priya",
      timestamp: initTime,
      type: "Initial Bonus",
      skillName: "Welcome Starting Credits",
      amount: INITIAL_CREDITS,
    },

    // Alex Johnson transactions: 10 - 2 - 3 - 2 + 3 (from earlier teaching bonus? Let's keep it strictly tied to sessions!)
    // Alex: 10 - 2 (SK-4102) - 3 (SK-4219) - 2 (SK-4388) = 3 credits currently, plus +3 ready to earn on Mentor Desk!
    {
      id: "TX-1005",
      userId: "usr-alex",
      timestamp: offsetMinutesIso(baseNowMs, -36 * 60),
      type: "Booking Deduction",
      skillName: "JavaScript DOM & Async Fundamentals (SK-4102)",
      amount: -2,
    },
    {
      id: "TX-1006",
      userId: "usr-sarah",
      timestamp: offsetMinutesIso(baseNowMs, -23 * 60),
      type: "Mentor Earning",
      skillName: "JavaScript DOM & Async Fundamentals (SK-4102)",
      amount: 2,
    },
    {
      id: "TX-1007",
      userId: "usr-priya",
      timestamp: offsetMinutesIso(baseNowMs, -18 * 60),
      type: "Booking Deduction",
      skillName: "UI Wireframing & Design Systems in Figma (SK-4451)",
      amount: -3,
    },
    {
      id: "TX-1008",
      userId: "usr-alex",
      timestamp: offsetMinutesIso(baseNowMs, -5 * 60),
      type: "Booking Deduction",
      skillName: "Music Theory: Chord Progressions & Ear Training (SK-4219)",
      amount: -3,
    },
    {
      id: "TX-1009",
      userId: "usr-alex",
      timestamp: offsetMinutesIso(baseNowMs, -2 * 60),
      type: "Booking Deduction",
      skillName: "Business Hindi & Formal Presentation Skills (SK-4388)",
      amount: -2,
    },
    {
      id: "TX-1010",
      userId: "usr-david",
      timestamp: offsetMinutesIso(baseNowMs, -90),
      type: "Booking Deduction",
      skillName: "Color Theory & Editorial Typography (SK-4507)",
      amount: -2,
    },
    {
      id: "TX-1011",
      userId: "usr-david",
      timestamp: offsetMinutesIso(baseNowMs, -60),
      type: "Booking Deduction",
      skillName: "Responsive Portfolio Critique & Layout Polish (SK-4612)",
      amount: -4,
    },
  ];

  return {
    currentUserId: "usr-alex",
    users,
    offers,
    sessions,
    ledger,
  };
}

/* Calculate a member's exact balance using the Ledger Accounting Math rule:
   Current Balance = 10 + sum(all non-initial ledger amounts) = sum(all ledger amounts) */
export function calculateBalance(state, userId) {
  const userEntries = state.ledger.filter((entry) => entry.userId === userId);
  const nonInitialSum = userEntries
    .filter((entry) => entry.type !== "Initial Bonus")
    .reduce((sum, entry) => sum + Number(entry.amount || 0), 0);
  return INITIAL_CREDITS + nonInitialSum;
}

/* Gather full wallet stats and sorted ledger entries for a member */
export function getLedgerSummary(state, userId) {
  const entries = state.ledger
    .filter((entry) => entry.userId === userId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const nonInitialNet = entries
    .filter((entry) => entry.type !== "Initial Bonus")
    .reduce((sum, entry) => sum + Number(entry.amount || 0), 0);

  const totalEarned = entries
    .filter((entry) => entry.type === "Mentor Earning" || entry.type === "Cancellation Refund")
    .reduce((sum, entry) => sum + Math.max(0, Number(entry.amount || 0)), 0);

  const totalSpent = entries
    .filter((entry) => entry.type === "Booking Deduction")
    .reduce((sum, entry) => sum + Math.abs(Number(entry.amount || 0)), 0);

  const balance = INITIAL_CREDITS + nonInitialNet;

  return {
    balance,
    initialBonus: INITIAL_CREDITS,
    nonInitialNet,
    totalEarned,
    totalSpent,
    entries,
  };
}

/* Count open (future + unbooked) slots on an offer */
export function getOpenSlots(offer, nowMs = Date.now()) {
  return offer.slots.filter(
    (slot) => slot.status === "open" && new Date(slot.startTime).getTime() > nowMs
  );
}

/* Generate a unique Booking ID like SK-8942 */
export function generateUniqueBookingId(sessions, randomFn = Math.random) {
  const usedIds = new Set(sessions.map((s) => s.id));
  for (let tries = 0; tries < 500; tries++) {
    const num = Math.floor(1000 + randomFn() * 9000);
    const candidate = `SK-${num}`;
    if (!usedIds.has(candidate)) {
      return candidate;
    }
  }
  return `SK-${Date.now().toString().slice(-4)}`;
}

/* MODULE 3: Strictly validate all 5 booking rules */
export function validateBooking(state, { learnerId, offerId, slotId, nowMs = Date.now() }) {
  const offer = state.offers.find((item) => item.id === offerId);
  if (!offer) {
    return { valid: false, error: "Selected skill offer could not be found." };
  }

  // Rule 5: Check Self-Booking
  if (learnerId === offer.mentorId) {
    return { valid: false, error: "You cannot book your own offer." };
  }

  // Rule 1: Check if Learner has enough credits
  const balance = calculateBalance(state, learnerId);
  if (balance < offer.creditCost) {
    return { valid: false, error: "Insufficient credits in wallet." };
  }

  // Rule 2: Check if Slot is taken or in the past
  const slot = offer.slots.find((item) => item.id === slotId);
  if (!slot || slot.status !== "open" || new Date(slot.startTime).getTime() <= nowMs) {
    return { valid: false, error: "Time slot is no longer available." };
  }

  // Rule 3: Check Active Bookings Limit (max 3 with status 'Booked')
  const activeLearnerSessions = state.sessions.filter(
    (session) => session.learnerId === learnerId && session.status === "Booked"
  );
  if (activeLearnerSessions.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      valid: false,
      error: "Booking limit reached! You can have a maximum of 3 active bookings at a time.",
    };
  }

  // Rule 4: Check Time Overlap (exact same date and time slot)
  const targetTimeMs = new Date(slot.startTime).getTime();
  const hasOverlap = activeLearnerSessions.some(
    (session) => new Date(session.startTime).getTime() === targetTimeMs
  );
  if (hasOverlap) {
    return {
      valid: false,
      error: "Time conflict! You already have another session booked at this time.",
    };
  }

  return { valid: true, offer, slot };
}

/* Execute a validated booking and return updated state */
export function bookSession(
  state,
  { learnerId, offerId, slotId, nowMs = Date.now(), randomFn = Math.random }
) {
  const check = validateBooking(state, { learnerId, offerId, slotId, nowMs });
  if (!check.valid) {
    return { ok: false, error: check.error };
  }

  const next = cloneState(state);
  const learner = next.users.find((u) => u.id === learnerId);
  const offer = next.offers.find((o) => o.id === offerId);
  const slot = offer.slots.find((s) => s.id === slotId);

  const bookingId = generateUniqueBookingId(next.sessions, randomFn);
  const nowIso = new Date(nowMs).toISOString();

  // Mark slot as booked
  slot.status = "booked";

  // Add new session record
  const newSession = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    skillTitle: offer.title,
    mentorId: offer.mentorId,
    mentorName: offer.mentorName,
    learnerId: learner.id,
    learnerName: learner.name,
    startTime: slot.startTime,
    creditCost: offer.creditCost,
    status: "Booked",
    rated: false,
    givenRating: null,
    createdAt: nowIso,
  };
  next.sessions.unshift(newSession);

  // Record Booking Deduction in Ledger
  next.ledger.push({
    id: `TX-${Date.now().toString().slice(-6)}-${Math.floor(randomFn() * 100)}`,
    userId: learner.id,
    timestamp: nowIso,
    type: "Booking Deduction",
    skillName: `${offer.title} (${bookingId})`,
    amount: -offer.creditCost,
  });

  return { ok: true, state: next, session: newSession };
}

/* MODULE 4: Compute 2-Hour Refund Rule math */
export function calculateRefund(creditCost, startTimeIso, nowMs = Date.now()) {
  const startMs = new Date(startTimeIso).getTime();
  const hoursUntilStart = (startMs - nowMs) / (1000 * 60 * 60);

  if (hoursUntilStart >= 2) {
    return {
      hoursUntilStart,
      refundAmount: creditCost,
      isFullRefund: true,
      ruleText: "100% Full Credit Refund (2+ hours before start)",
    };
  }

  return {
    hoursUntilStart,
    refundAmount: Math.floor(creditCost * 0.5),
    isFullRefund: false,
    ruleText: "50% Partial Refund rounded down (under 2 hours before start)",
  };
}

/* Cancel a booked session, reopen the slot, and add Cancellation Refund to ledger */
export function cancelSession(state, { learnerId, bookingId, nowMs = Date.now() }) {
  const next = cloneState(state);
  const session = next.sessions.find((s) => s.id === bookingId);

  if (!session || session.learnerId !== learnerId) {
    return { ok: false, error: "Session not found for current member." };
  }

  if (session.status !== "Booked") {
    return { ok: false, error: "Only active booked sessions can be cancelled." };
  }

  const refundInfo = calculateRefund(session.creditCost, session.startTime, nowMs);

  // Update session status
  session.status = "Cancelled";

  // Reopen time slot on the offer
  const offer = next.offers.find((o) => o.id === session.offerId);
  if (offer) {
    const slot = offer.slots.find((sl) => sl.id === session.slotId);
    if (slot) {
      slot.status = "open";
    }
  }

  // Record Cancellation Refund in Ledger
  next.ledger.push({
    id: `TX-REF-${Date.now().toString().slice(-6)}`,
    userId: learnerId,
    timestamp: new Date(nowMs).toISOString(),
    type: "Cancellation Refund",
    skillName: `${session.skillTitle} (${session.id})`,
    amount: refundInfo.refundAmount,
  });

  return { ok: true, state: next, session, refundInfo };
}

/* MODULE 4: Submit a one-time 1-5 star rating on a Completed session */
export function submitRating(state, { learnerId, bookingId, stars }) {
  const parsedStars = Number(stars);
  if (!Number.isInteger(parsedStars) || parsedStars < 1 || parsedStars > 5) {
    return { ok: false, error: "Please select a rating between 1 and 5 stars." };
  }

  const next = cloneState(state);
  const session = next.sessions.find((s) => s.id === bookingId);

  if (!session || session.learnerId !== learnerId) {
    return { ok: false, error: "Session not found for current member." };
  }

  if (session.status !== "Completed") {
    return { ok: false, error: "You can only rate sessions after they are completed." };
  }

  if (session.rated) {
    return { ok: false, error: "You have already submitted a rating for this session." };
  }

  session.rated = true;
  session.givenRating = parsedStars;

  // Recalculate and update the offer's average rating in Marketplace
  const offer = next.offers.find((o) => o.id === session.offerId);
  if (offer) {
    const oldCount = Number(offer.ratingCount || 0);
    const oldAvg = Number(offer.rating || 0);
    const newCount = oldCount + 1;
    const newAvg = Number(((oldAvg * oldCount + parsedStars) / newCount).toFixed(1));
    offer.rating = newAvg;
    offer.ratingCount = newCount;
  }

  return { ok: true, state: next, session, offer };
}

/* MODULE 5: Mentor marks a booked session Completed (only at or after start time) */
export function completeSession(state, { mentorId, bookingId, nowMs = Date.now() }) {
  const next = cloneState(state);
  const session = next.sessions.find((s) => s.id === bookingId);

  if (!session || session.mentorId !== mentorId) {
    return { ok: false, error: "Mentor booking not found." };
  }

  if (session.status === "Cancelled") {
    return { ok: false, error: "Cancelled sessions cannot be marked as completed." };
  }

  if (session.status === "Completed") {
    return { ok: false, error: "This session is already completed." };
  }

  const sessionStartMs = new Date(session.startTime).getTime();
  if (nowMs < sessionStartMs) {
    return {
      ok: false,
      error: "Cannot complete session before its scheduled start time.",
    };
  }

  // Mark Completed and transfer credit cost to Mentor's wallet
  session.status = "Completed";
  next.ledger.push({
    id: `TX-EARN-${Date.now().toString().slice(-6)}`,
    userId: mentorId,
    timestamp: new Date(nowMs).toISOString(),
    type: "Mentor Earning",
    skillName: `${session.skillTitle} (${session.id})`,
    amount: session.creditCost,
  });

  return { ok: true, state: next, session };
}

/* MODULE 5: Create a new skill offer with strict input validation */
export function createOffer(
  state,
  { mentorId, title, category, level, duration, creditCost, slotTimes, nowMs = Date.now() }
) {
  const cleanTitle = String(title || "").trim();
  if (cleanTitle.length < 4) {
    return { ok: false, error: "Please enter a skill title with at least 4 characters." };
  }

  if (!ALLOWED_CATEGORIES.includes(category)) {
    return { ok: false, error: "Please select a valid category." };
  }

  if (!ALLOWED_LEVELS.includes(level)) {
    return { ok: false, error: "Please select a valid difficulty level." };
  }

  if (!ALLOWED_DURATIONS.includes(duration)) {
    return { ok: false, error: "Duration must be 30m or 60m." };
  }

  const parsedCost = Number(creditCost);
  if (!Number.isInteger(parsedCost) || parsedCost < 1 || parsedCost > 5) {
    return { ok: false, error: "Credit cost must be a whole number between 1 and 5." };
  }

  if (!Array.isArray(slotTimes) || slotTimes.length === 0) {
    return { ok: false, error: "Please add at least one future time slot." };
  }

  // Validate and deduplicate time slots
  const seenMs = new Set();
  const validSlots = [];
  for (let i = 0; i < slotTimes.length; i++) {
    const parsedDate = new Date(slotTimes[i]);
    const ms = parsedDate.getTime();
    if (Number.isNaN(ms) || ms <= nowMs) {
      return { ok: false, error: "All time slots must be valid dates in the future." };
    }
    if (!seenMs.has(ms)) {
      seenMs.add(ms);
      validSlots.push(parsedDate.toISOString());
    }
  }

  validSlots.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

  const next = cloneState(state);
  const mentor = next.users.find((u) => u.id === mentorId);
  if (!mentor) {
    return { ok: false, error: "Active mentor profile not found." };
  }

  const nextNum =
    next.offers.reduce((max, o) => {
      const num = parseInt(String(o.id).replace(/\D/g, ""), 10);
      return Number.isNaN(num) ? max : Math.max(max, num);
    }, 100) + 1;

  const offerId = `OFF-${nextNum}`;
  const newOffer = {
    id: offerId,
    title: cleanTitle,
    mentorId: mentor.id,
    mentorName: mentor.name,
    category,
    level,
    duration,
    creditCost: parsedCost,
    rating: 5.0,
    ratingCount: 0,
    slots: validSlots.map((iso, idx) => ({
      id: `SL-${nextNum}-${idx + 1}`,
      startTime: iso,
      status: "open",
    })),
  };

  next.offers.unshift(newOffer);
  return { ok: true, state: next, offer: newOffer };
}

/* MODULE 1: Filter and sort marketplace offers */
export function filterAndSortOffers(
  offers,
  { query = "", category = "All", level = "All", sortBy = "rating-desc" }
) {
  const needle = String(query || "").trim().toLowerCase();

  const filtered = offers.filter((offer) => {
    const matchesSearch =
      !needle ||
      offer.title.toLowerCase().includes(needle) ||
      offer.mentorName.toLowerCase().includes(needle);
    const matchesCategory = category === "All" || offer.category === category;
    const matchesLevel = level === "All" || offer.level === level;
    return matchesSearch && matchesCategory && matchesLevel;
  });

  const sorted = [...filtered];
  if (sortBy === "cost-asc") {
    sorted.sort((a, b) => a.creditCost - b.creditCost || b.rating - a.rating);
  } else if (sortBy === "cost-desc") {
    sorted.sort((a, b) => b.creditCost - a.creditCost || b.rating - a.rating);
  } else {
    sorted.sort((a, b) => b.rating - a.rating || a.creditCost - b.creditCost);
  }

  return sorted;
}

/* ==========================================================================
   PART 2: BROWSER STORAGE, FORMATTING & UI CONTROLLER
   ========================================================================== */

/* Safely escape text before putting it inside HTML */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* Format ISO date into clear readable date & time */
function formatDateTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return date.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/* Show friendly time distance from now (e.g. "Starts in 45m" or "Started 30m ago") */
function formatRelativeTiming(isoString, nowMs = Date.now()) {
  const diffMins = Math.round((new Date(isoString).getTime() - nowMs) / 60000);
  if (diffMins < 0) {
    const ago = Math.abs(diffMins);
    if (ago < 60) return `Started ${ago}m ago`;
    const hrs = Math.floor(ago / 60);
    if (hrs < 24) return `Started ${hrs}h ago`;
    return `Started ${Math.floor(hrs / 24)}d ago`;
  }
  if (diffMins < 60) return `Starts in ${diffMins}m`;
  const hrs = Math.floor(diffMins / 60);
  const remMins = diffMins % 60;
  if (hrs < 24) return remMins > 0 ? `Starts in ${hrs}h ${remMins}m` : `Starts in ${hrs}h`;
  return `Starts in ${Math.floor(hrs / 24)}d`;
}

/* Load state from localStorage safely, or seed fresh data */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedState();
      saveState(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      Array.isArray(parsed.users) &&
      Array.isArray(parsed.offers) &&
      Array.isArray(parsed.sessions) &&
      Array.isArray(parsed.ledger) &&
      parsed.currentUserId
    ) {
      return parsed;
    }
  } catch (err) {
    // Fall back to fresh seed data if storage is corrupted
  }
  const fallback = createSeedState();
  saveState(fallback);
  return fallback;
}

/* Save state to localStorage */
function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // Ignore storage quota errors gracefully
  }
}

/* Start browser app only when running in a browser document */
if (typeof document !== "undefined") {
  let appState = loadState();

  // UI-only view state (filters, active tab, draft form slots, selected stars)
  const uiState = {
    activeTab: "marketplace",
    searchQuery: "",
    categoryFilter: "All",
    levelFilter: "All",
    sortBy: "rating-desc",
    sessionStatusFilter: "All",
    draftSlots: [],
    selectedStarsByBooking: {},
  };

  /* Helper: get currently active member object */
  function getCurrentUser() {
    return (
      appState.users.find((u) => u.id === appState.currentUserId) || appState.users[0]
    );
  }

  /* Helper: find a user by ID */
  function getUserById(userId) {
    return appState.users.find((u) => u.id === userId);
  }

  /* Helper: render user avatar with initials fallback */
  function renderAvatarHtml(user, small = false) {
    const sizeClass = small ? "avatar-circle avatar-sm" : "avatar-circle";
    if (!user) return `<div class="${sizeClass}">?</div>`;
    return `
      <div class="${sizeClass}">
        <img
          src="${escapeHtml(user.avatar)}"
          alt="${escapeHtml(user.name)}"
          class="avatar-img"
          referrerpolicy="no-referrer"
        />
        <span>${escapeHtml(user.initials)}</span>
      </div>
    `;
  }

  /* Attach fallback handlers so broken images never show ugly icons */
  function wireImageFallbacks(rootEl) {
    rootEl.querySelectorAll("img").forEach((img) => {
      if (img.dataset.fallbackWired) return;
      img.dataset.fallbackWired = "1";
      img.addEventListener("error", () => {
        const parent = img.parentElement;
        if (parent) parent.classList.add("img-failed");
      });
    });
  }

  /* Show a temporary toast notification (capped at 2 visible items) */
  function showToast(message, type = "default") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    while (container.children.length >= 2) {
      container.firstElementChild.remove();
    }
    const item = document.createElement("div");
    item.className = `toast-item ${type === "error" ? "is-error" : type === "success" ? "is-success" : ""}`;
    item.textContent = message;
    container.appendChild(item);
    window.setTimeout(() => {
      item.remove();
    }, 2800);
  }

  /* Accessible modal controller */
  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalTitleEl = document.getElementById("modal-title");
  const modalBodyEl = document.getElementById("modal-body");
  const modalFooterEl = document.getElementById("modal-footer");
  const modalCloseBtn = document.getElementById("modal-close-btn");

  function closeModal() {
    modalBackdrop.hidden = true;
    modalBodyEl.innerHTML = "";
    modalFooterEl.innerHTML = "";
  }

  function openModal({ title, bodyHtml, footerButtons = [] }) {
    modalTitleEl.textContent = title;
    modalBodyEl.innerHTML = bodyHtml;
    modalFooterEl.innerHTML = "";

    footerButtons.forEach((btnConfig) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = btnConfig.className || "btn btn-secondary";
      btn.textContent = btnConfig.label;
      if (btnConfig.id) btn.id = btnConfig.id;
      btn.addEventListener("click", () => {
        if (btnConfig.onClick) {
          btnConfig.onClick();
        } else {
          closeModal();
        }
      });
      modalFooterEl.appendChild(btn);
    });

    modalBackdrop.hidden = false;
    wireImageFallbacks(modalBodyEl);
    modalCloseBtn.focus();
  }

  /* Show a clear validation or action error popup */
  function showErrorModal(title, errorMessage) {
    openModal({
      title,
      bodyHtml: `<div class="modal-alert is-error">${escapeHtml(errorMessage)}</div>`,
      footerButtons: [{ label: "Got It", className: "btn btn-primary", onClick: closeModal }],
    });
  }

  /* Move the glowing sliding bar under the currently active tab */
  function updateTabIndicator() {
    const tabNav = document.querySelector(".tab-nav");
    if (!tabNav) return;
    let indicator = tabNav.querySelector(".tab-indicator");
    if (!indicator) {
      indicator = document.createElement("span");
      indicator.className = "tab-indicator";
      indicator.setAttribute("aria-hidden", "true");
      tabNav.appendChild(indicator);
    }
    const activeBtn = tabNav.querySelector(".tab-btn.is-active");
    if (!activeBtn) return;
    indicator.style.width = `${activeBtn.offsetWidth}px`;
    indicator.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
  }

  /* Switch active workspace tab */
  function setActiveTab(tabName, shouldScroll = false) {
    uiState.activeTab = tabName;
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    document.querySelectorAll(".tab-panel").forEach((panel) => {
      const active = panel.id === `panel-${tabName}`;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });

    updateTabIndicator();

    if (shouldScroll) {
      const appEl = document.getElementById("app");
      if (appEl) appEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* Update state, save to localStorage, and re-render all views */
  function commitState(nextState) {
    appState = nextState;
    saveState(appState);
    renderAll();
  }

  /* ------------------------------------------------------------------------
     RENDER FUNCTIONS
     ------------------------------------------------------------------------ */

  /* Render Header Demo Member Switcher */
  function renderMemberSwitcher() {
    const select = document.getElementById("member-switcher");
    if (!select) return;
    select.innerHTML = appState.users
      .map(
        (user) =>
          `<option value="${escapeHtml(user.id)}" ${
            user.id === appState.currentUserId ? "selected" : ""
          }>${escapeHtml(user.name)} [${escapeHtml(user.specialty)}]</option>`
      )
      .join("");
  }

  /* Render Active Member Summary Strip & Tab Counters */
  function renderMemberStrip() {
    const user = getCurrentUser();
    const balance = calculateBalance(appState, user.id);
    const activeBookedCount = appState.sessions.filter(
      (s) => s.learnerId === user.id && s.status === "Booked"
    ).length;
    const mentorBookedCount = appState.sessions.filter(
      (s) => s.mentorId === user.id && s.status === "Booked"
    ).length;
    const totalMySessions = appState.sessions.filter((s) => s.learnerId === user.id).length;

    const identityEl = document.getElementById("active-member-identity");
    identityEl.innerHTML = `
      ${renderAvatarHtml(user)}
      <div>
        <h2 class="member-name">${escapeHtml(user.name)}</h2>
        <p class="member-meta">${escapeHtml(user.specialty)} Mentor &amp; Peer Learner</p>
      </div>
    `;
    wireImageFallbacks(identityEl);

    const metricsEl = document.getElementById("active-member-metrics");
    metricsEl.innerHTML = `
      <div class="metric-item">
        <span class="metric-label">Live Credit Balance</span>
        <span class="metric-value is-accent" data-testid="header-credit-balance">${balance} credits</span>
      </div>
      <div class="metric-item">
        <span class="metric-label">Active Bookings</span>
        <span class="metric-value" data-testid="active-bookings-count">${activeBookedCount} / ${MAX_ACTIVE_BOOKINGS}</span>
      </div>
      <div class="metric-item">
        <span class="metric-label">Incoming Mentor Sessions</span>
        <span class="metric-value">${mentorBookedCount} booked</span>
      </div>
    `;

    const sessionsBadge = document.getElementById("tab-count-sessions");
    const mentorBadge = document.getElementById("tab-count-mentor");
    if (sessionsBadge) sessionsBadge.textContent = String(totalMySessions);
    if (mentorBadge) mentorBadge.textContent = String(mentorBookedCount);
  }

  /* Format compact slot chip label (e.g. "Tue 2:00 PM") */
  function formatCompactSlot(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "Slot";
    return date.toLocaleString(undefined, {
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  /* MODULE 1: Render Prominent 3D Category Selector Tabs */
  function renderCategory3dTabs() {
    const container = document.getElementById("category-3d-tabs");
    if (!container) return;

    const tabs = ["All", ...ALLOWED_CATEGORIES];
    container.innerHTML = tabs
      .map((cat) => {
        const count =
          cat === "All"
            ? appState.offers.length
            : appState.offers.filter((o) => o.category === cat).length;
        const isActive = uiState.categoryFilter === cat;
        const label = cat === "All" ? "All Skills" : cat;

        return `
          <button
            type="button"
            class="cat-3d-tab ${isActive ? "is-active" : ""}"
            data-cat-tab="${escapeHtml(cat)}"
            aria-pressed="${isActive ? "true" : "false"}"
          >
            <span>${escapeHtml(label)}</span>
            <span class="cat-3d-count">${count}</span>
          </button>
        `;
      })
      .join("");

    container.querySelectorAll(".cat-3d-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        uiState.categoryFilter = btn.dataset.catTab;
        const selectEl = document.getElementById("category-filter");
        if (selectEl) selectEl.value = uiState.categoryFilter;
        renderMarketplace();
      });
    });
  }

  /* MODULE 1: Render Skill Marketplace Grid */
  function renderMarketplace() {
    renderCategory3dTabs();

    const user = getCurrentUser();
    const nowMs = Date.now();
    const filteredOffers = filterAndSortOffers(appState.offers, {
      query: uiState.searchQuery,
      category: uiState.categoryFilter,
      level: uiState.levelFilter,
      sortBy: uiState.sortBy,
    });

    const countEl = document.getElementById("marketplace-results-count");
    if (countEl) {
      countEl.textContent = `Showing ${filteredOffers.length} of ${appState.offers.length} skill offers`;
    }

    const grid = document.getElementById("marketplace-grid");
    if (!grid) return;

    if (filteredOffers.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>No matching skill offers found</h3>
          <p>Try clearing your search or switching category and difficulty filters.</p>
          <button type="button" class="btn btn-primary" id="empty-clear-filters-btn">
            Reset All Filters
          </button>
        </div>
      `;
      const resetBtn = document.getElementById("empty-clear-filters-btn");
      if (resetBtn) {
        resetBtn.addEventListener("click", clearMarketplaceFilters);
      }
      return;
    }

    grid.innerHTML = filteredOffers
      .map((offer) => {
        const mentor = getUserById(offer.mentorId);
        const openSlots = getOpenSlots(offer, nowMs).sort(
          (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        );
        const isFullyBooked = openSlots.length === 0;
        const isOwnOffer = offer.mentorId === user.id;

        const levelClass =
          offer.level === "Beginner"
            ? "level-beginner"
            : offer.level === "Intermediate"
            ? "level-intermediate"
            : "level-advanced";

        const ratingLabel =
          offer.ratingCount > 0
            ? `★ ${Number(offer.rating).toFixed(1)} (${offer.ratingCount})`
            : `★ New`;

        const slotStatusHtml = isFullyBooked
          ? `<span class="fully-booked-tag">FULLY BOOKED</span>`
          : `<span class="offer-slots-text">${openSlots.length} open ${
              openSlots.length === 1 ? "slot" : "slots"
            }</span>`;

        // Interactive open time-slot chips directly inside the card
        const slotChipsHtml = isFullyBooked
          ? ""
          : `
            <div class="card-slot-chips" aria-label="Open time slots">
              ${openSlots
                .slice(0, 3)
                .map(
                  (slot) => `
                    <button
                      type="button"
                      class="card-slot-chip"
                      data-chip-offer="${escapeHtml(offer.id)}"
                      data-chip-slot="${escapeHtml(slot.id)}"
                      ${isOwnOffer ? "disabled" : ""}
                    >
                      ${escapeHtml(formatCompactSlot(slot.startTime))}
                    </button>
                  `
                )
                .join("")}
            </div>
          `;

        let actionButtonHtml = "";
        if (isOwnOffer) {
          actionButtonHtml = `
            <button type="button" class="btn btn-outline btn-sm" disabled>
              Your Offer
            </button>
          `;
        } else if (isFullyBooked) {
          actionButtonHtml = `
            <button type="button" class="btn btn-outline btn-sm" disabled>
              Fully Booked
            </button>
          `;
        } else {
          actionButtonHtml = `
            <button
              type="button"
              class="btn btn-primary btn-sm book-offer-btn"
              data-offer-id="${escapeHtml(offer.id)}"
            >
              Book Session
            </button>
          `;
        }

        return `
          <article class="offer-card ${isFullyBooked ? "is-full" : ""}" data-offer-card="${escapeHtml(
            offer.id
          )}">
            <div class="offer-top-meta">
              <div class="offer-meta-left">
                <span class="offer-meta-text">${escapeHtml(offer.category)} · ${escapeHtml(
          offer.duration
        )}</span>
                <span class="level-badge ${levelClass}">${escapeHtml(offer.level)}</span>
              </div>
              <span class="offer-rating">${ratingLabel}</span>
            </div>

            <h3 class="offer-title">${escapeHtml(offer.title)}</h3>

            <div class="offer-mentor-row">
              ${renderAvatarHtml(mentor, true)}
              <span class="offer-mentor-name">${escapeHtml(offer.mentorName)}</span>
            </div>

            ${slotChipsHtml}

            <div class="offer-stats-row">
              <span class="offer-cost">${offer.creditCost} ${
          offer.creditCost === 1 ? "credit" : "credits"
        }</span>
              ${slotStatusHtml}
            </div>

            <div class="offer-card-footer">
              <span class="offer-id-label">${escapeHtml(offer.id)}</span>
              ${actionButtonHtml}
            </div>
          </article>
        `;
      })
      .join("");

    wireImageFallbacks(grid);

    // Bind Book Session buttons
    grid.querySelectorAll(".book-offer-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        openBookingModal(btn.dataset.offerId);
      });
    });

    // Bind quick open time-slot chips so clicking a chip opens the booking modal with that slot selected
    grid.querySelectorAll(".card-slot-chip:not(:disabled)").forEach((chip) => {
      chip.addEventListener("click", () => {
        openBookingModal(chip.dataset.chipOffer, chip.dataset.chipSlot);
      });
    });
  }

  /* MODULE 3: Open Slot Picker Modal for Booking an Offer */
  function openBookingModal(offerId, preselectedSlotId = null) {
    const user = getCurrentUser();
    const offer = appState.offers.find((o) => o.id === offerId);
    if (!offer) return;

    const nowMs = Date.now();
    const balance = calculateBalance(appState, user.id);
    const activeBookedCount = appState.sessions.filter(
      (s) => s.learnerId === user.id && s.status === "Booked"
    ).length;

    const sortedSlots = [...offer.slots].sort(
      (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
    const openSlots = sortedSlots.filter(
      (s) => s.status === "open" && new Date(s.startTime).getTime() > nowMs
    );

    const hasPreselected = openSlots.some((s) => s.id === preselectedSlotId);
    let selectedSlotId = hasPreselected
      ? preselectedSlotId
      : openSlots.length > 0
      ? openSlots[0].id
      : null;

    const slotsHtml = sortedSlots
      .map((slot) => {
        const isPast = new Date(slot.startTime).getTime() <= nowMs;
        const isAvailable = slot.status === "open" && !isPast;
        const isSelected = slot.id === selectedSlotId;
        const stateText = isAvailable
          ? formatRelativeTiming(slot.startTime, nowMs)
          : isPast
          ? "Past slot"
          : "Already booked";

        return `
          <button
            type="button"
            class="slot-option-btn ${isSelected ? "is-selected" : ""}"
            data-slot-id="${escapeHtml(slot.id)}"
            ${!isAvailable ? "disabled" : ""}
          >
            <span class="mono-num">${escapeHtml(formatDateTime(slot.startTime))}</span>
            <span>${escapeHtml(stateText)}</span>
          </button>
        `;
      })
      .join("");

    const bodyHtml = `
      <p style="margin:0 0 6px; font-weight:700; color:var(--text-main);">
        ${escapeHtml(offer.title)}
      </p>
      <p style="margin:0 0 14px; font-size:0.88rem; color:var(--text-secondary);">
        Mentor: ${escapeHtml(offer.mentorName)} · ${escapeHtml(offer.duration)} ·
        <strong>${offer.creditCost} ${offer.creditCost === 1 ? "credit" : "credits"}</strong>
      </p>
      <div class="modal-summary-list" style="margin-top:0; margin-bottom:14px;">
        <li><span>Your Wallet Balance</span><strong class="mono-num">${balance} credits</strong></li>
        <li><span>Active Bookings</span><strong class="mono-num">${activeBookedCount} / ${MAX_ACTIVE_BOOKINGS}</strong></li>
      </div>
      <div class="field-label">Select an Open Time Slot</div>
      <div class="slot-option-list" id="booking-slot-list">${slotsHtml}</div>
      <div id="booking-modal-error" class="form-error" style="margin-top:12px;" role="alert" hidden></div>
    `;

    openModal({
      title: "Book Skill Session",
      bodyHtml,
      footerButtons: [
        { label: "Cancel", className: "btn btn-outline", onClick: closeModal },
        {
          label: `Confirm Booking (${offer.creditCost} ${
            offer.creditCost === 1 ? "credit" : "credits"
          })`,
          id: "confirm-booking-btn",
          className: "btn btn-primary",
          onClick: () => {
            const errBox = document.getElementById("booking-modal-error");
            if (!selectedSlotId) {
              errBox.textContent = "Time slot is no longer available.";
              errBox.hidden = false;
              return;
            }

            const result = bookSession(appState, {
              learnerId: user.id,
              offerId: offer.id,
              slotId: selectedSlotId,
              nowMs: Date.now(),
            });

            if (!result.ok) {
              errBox.textContent = result.error;
              errBox.hidden = false;
              showToast(result.error, "error");
              return;
            }

            commitState(result.state);
            const updatedBalance = calculateBalance(result.state, user.id);

            openModal({
              title: "Booking Confirmed",
              bodyHtml: `
                <div class="modal-alert is-success">
                  Session reserved! Booking ID: <strong class="mono-code">${escapeHtml(
                    result.session.id
                  )}</strong>
                </div>
                <ul class="modal-summary-list">
                  <li><span>Booking ID</span><strong class="mono-code">${escapeHtml(
                    result.session.id
                  )}</strong></li>
                  <li><span>Skill</span><strong>${escapeHtml(
                    result.session.skillTitle
                  )}</strong></li>
                  <li><span>Mentor</span><strong>${escapeHtml(
                    result.session.mentorName
                  )}</strong></li>
                  <li><span>Scheduled Time</span><strong class="mono-num">${escapeHtml(
                    formatDateTime(result.session.startTime)
                  )}</strong></li>
                  <li><span>Credits Deducted</span><strong class="amount-negative">-${
                    result.session.creditCost
                  } credits</strong></li>
                  <li><span>Updated Balance</span><strong class="mono-num">${updatedBalance} credits</strong></li>
                </ul>
              `,
              footerButtons: [
                {
                  label: "View My Sessions",
                  className: "btn btn-secondary",
                  onClick: () => {
                    closeModal();
                    setActiveTab("sessions");
                  },
                },
                { label: "Done", className: "btn btn-primary", onClick: closeModal },
              ],
            });
            showToast(`Booked ${result.session.id} successfully!`, "success");
          },
        },
      ],
    });

    // Handle clicking a slot button inside the modal
    modalBodyEl.querySelectorAll(".slot-option-btn:not(:disabled)").forEach((slotBtn) => {
      slotBtn.addEventListener("click", () => {
        selectedSlotId = slotBtn.dataset.slotId;
        modalBodyEl
          .querySelectorAll(".slot-option-btn")
          .forEach((b) => b.classList.toggle("is-selected", b === slotBtn));
        const errBox = document.getElementById("booking-modal-error");
        if (errBox) errBox.hidden = true;
      });
    });
  }

  /* MODULE 2: Render Credit Wallet & Ledger */
  function renderWallet() {
    const user = getCurrentUser();
    const summary = getLedgerSummary(appState, user.id);

    const summaryEl = document.getElementById("wallet-summary");
    if (summaryEl) {
      summaryEl.innerHTML = `
        <div class="stat-card is-primary">
          <p class="stat-label">Current Live Balance</p>
          <p class="stat-figure" data-testid="wallet-balance">${summary.balance} credits</p>
          <p class="stat-note">Verified from ${summary.entries.length} ledger transactions</p>
        </div>
        <div class="stat-card">
          <p class="stat-label">Initial Credits</p>
          <p class="stat-figure">+${summary.initialBonus}</p>
          <p class="stat-note">Starting member balance</p>
        </div>
        <div class="stat-card">
          <p class="stat-label">Credits Earned &amp; Refunded</p>
          <p class="stat-figure" style="color:var(--green);">+${summary.totalEarned}</p>
          <p class="stat-note">Mentor earnings &amp; refunds</p>
        </div>
        <div class="stat-card">
          <p class="stat-label">Credits Spent</p>
          <p class="stat-figure" style="color:var(--red);">-${summary.totalSpent}</p>
          <p class="stat-note">Session booking deductions</p>
        </div>
      `;
    }

    const formulaEl = document.getElementById("ledger-math-check");
    if (formulaEl) {
      const sign = summary.nonInitialNet >= 0 ? "+" : "-";
      formulaEl.textContent = `Math check: ${summary.initialBonus} ${sign} ${Math.abs(
        summary.nonInitialNet
      )} = ${summary.balance} credits`;
    }

    const tbody = document.getElementById("ledger-tbody");
    if (!tbody) return;

    tbody.innerHTML = summary.entries
      .map((entry) => {
        const amt = Number(entry.amount || 0);
        const amountClass =
          amt > 0 ? "amount-positive" : amt < 0 ? "amount-negative" : "amount-zero";
        const amountFormatted = amt > 0 ? `+${amt}` : `${amt}`;

        return `
          <tr>
            <td class="mono-num">${escapeHtml(formatDateTime(entry.timestamp))}</td>
            <td><strong>${escapeHtml(entry.type)}</strong></td>
            <td>${escapeHtml(entry.skillName)}</td>
            <td class="col-num ${amountClass}">${amountFormatted} credits</td>
          </tr>
        `;
      })
      .join("");
  }

  /* MODULE 4: Render My Sessions & Cancellation / Rating Engine */
  function renderMySessions() {
    const user = getCurrentUser();
    const nowMs = Date.now();
    const listEl = document.getElementById("my-sessions-list");
    if (!listEl) return;

    const mySessions = appState.sessions
      .filter((s) => s.learnerId === user.id)
      .filter(
        (s) =>
          uiState.sessionStatusFilter === "All" || s.status === uiState.sessionStatusFilter
      )
      .sort((a, b) => {
        const order = { Booked: 0, Completed: 1, Cancelled: 2 };
        if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
        return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
      });

    if (mySessions.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <h3>No sessions in this view</h3>
          <p>Browse the Skill Marketplace to reserve your next peer learning session.</p>
          <button type="button" class="btn btn-primary" id="sessions-go-market-btn">
            Explore Marketplace
          </button>
        </div>
      `;
      const goBtn = document.getElementById("sessions-go-market-btn");
      if (goBtn) goBtn.addEventListener("click", () => setActiveTab("marketplace"));
      return;
    }

    listEl.innerHTML = mySessions
      .map((session) => {
        const statusClass =
          session.status === "Booked"
            ? "status-booked"
            : session.status === "Completed"
            ? "status-completed"
            : "status-cancelled";

        let actionAreaHtml = "";
        if (session.status === "Booked") {
          const preview = calculateRefund(session.creditCost, session.startTime, nowMs);
          actionAreaHtml = `
            <span style="font-size:0.78rem; color:var(--text-muted); text-align:right;">
              ${escapeHtml(formatRelativeTiming(session.startTime, nowMs))} · Refund if cancelled:
              <strong class="mono-num">+${preview.refundAmount}</strong>
            </span>
            <button
              type="button"
              class="btn btn-danger-outline btn-sm cancel-session-btn"
              data-booking-id="${escapeHtml(session.id)}"
            >
              Cancel Session
            </button>
          `;
        } else if (session.status === "Completed") {
          if (session.rated) {
            actionAreaHtml = `
              <span class="rated-confirmation">Rated ${session.givenRating}/5 ★</span>
            `;
          } else {
            const selected = uiState.selectedStarsByBooking[session.id] || 5;
            const starsHtml = [1, 2, 3, 4, 5]
              .map(
                (num) => `
                  <button
                    type="button"
                    class="star-btn ${num <= selected ? "is-selected" : ""}"
                    data-star-booking="${escapeHtml(session.id)}"
                    data-star-value="${num}"
                    aria-label="Rate ${num} out of 5 stars for ${escapeHtml(session.skillTitle)}"
                  >★</button>
                `
              )
              .join("");

            actionAreaHtml = `
              <div class="rating-box">
                <div class="star-group" role="group" aria-label="Select rating">${starsHtml}</div>
                <button
                  type="button"
                  class="btn btn-primary btn-sm submit-rating-btn"
                  data-booking-id="${escapeHtml(session.id)}"
                >
                  Submit Rating
                </button>
              </div>
            `;
          }
        } else {
          actionAreaHtml = `<span style="font-size:0.82rem; color:var(--text-muted);">Slot reopened</span>`;
        }

        return `
          <article class="session-card" data-session-id="${escapeHtml(session.id)}">
            <div>
              <div class="session-meta-line">
                <strong class="mono-code">${escapeHtml(session.id)}</strong>
                <span aria-hidden="true">·</span>
                <span class="status-tag ${statusClass}">${escapeHtml(session.status)}</span>
                <span aria-hidden="true">·</span>
                <span class="mono-num">${session.creditCost} ${
          session.creditCost === 1 ? "credit" : "credits"
        }</span>
              </div>
              <h3 class="session-title">${escapeHtml(session.skillTitle)}</h3>
              <p class="session-details-line">
                Mentor: <strong>${escapeHtml(session.mentorName)}</strong> ·
                <span class="mono-num">${escapeHtml(formatDateTime(session.startTime))}</span>
              </p>
            </div>
            <div class="session-actions">${actionAreaHtml}</div>
          </article>
        `;
      })
      .join("");

    // Wire Cancel Session buttons
    listEl.querySelectorAll(".cancel-session-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        openCancelConfirmModal(btn.dataset.bookingId);
      });
    });

    // Wire Star Selector buttons
    listEl.querySelectorAll(".star-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bookingId = btn.dataset.starBooking;
        const stars = Number(btn.dataset.starValue);
        uiState.selectedStarsByBooking[bookingId] = stars;
        renderMySessions();
      });
    });

    // Wire Submit Rating buttons
    listEl.querySelectorAll(".submit-rating-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bookingId = btn.dataset.bookingId;
        const stars = uiState.selectedStarsByBooking[bookingId] || 5;
        const result = submitRating(appState, {
          learnerId: user.id,
          bookingId,
          stars,
        });
        if (!result.ok) {
          showErrorModal("Rating Error", result.error);
          return;
        }
        commitState(result.state);
        showToast(
          `Rated ${stars}/5 ★! Offer rating updated to ${result.offer.rating.toFixed(1)}.`,
          "success"
        );
      });
    });
  }

  /* Open 2-Hour Cancellation Refund Confirmation Modal */
  function openCancelConfirmModal(bookingId) {
    const user = getCurrentUser();
    const session = appState.sessions.find((s) => s.id === bookingId);
    if (!session) return;

    const refundInfo = calculateRefund(session.creditCost, session.startTime, Date.now());
    const alertClass = refundInfo.isFullRefund ? "is-success" : "is-warning";

    openModal({
      title: "Cancel Booked Session",
      bodyHtml: `
        <div class="modal-alert ${alertClass}">
          ${escapeHtml(refundInfo.ruleText)}
        </div>
        <p style="margin:0 0 10px; color:var(--text-secondary); font-size:0.9rem;">
          Cancelling reopens this time slot in the Marketplace and credits your wallet immediately.
        </p>
        <ul class="modal-summary-list">
          <li><span>Booking ID</span><strong class="mono-code">${escapeHtml(
            session.id
          )}</strong></li>
          <li><span>Skill</span><strong>${escapeHtml(session.skillTitle)}</strong></li>
          <li><span>Scheduled Time</span><strong class="mono-num">${escapeHtml(
            formatDateTime(session.startTime)
          )}</strong></li>
          <li><span>Original Cost</span><strong class="mono-num">${
            session.creditCost
          } credits</strong></li>
          <li><span>Refund Amount</span><strong class="amount-positive">+${
            refundInfo.refundAmount
          } credits</strong></li>
        </ul>
      `,
      footerButtons: [
        { label: "Keep Booking", className: "btn btn-outline", onClick: closeModal },
        {
          label: `Confirm Cancel (+${refundInfo.refundAmount} credits)`,
          id: "confirm-cancel-btn",
          className: "btn btn-danger-outline",
          onClick: () => {
            const result = cancelSession(appState, {
              learnerId: user.id,
              bookingId: session.id,
              nowMs: Date.now(),
            });
            if (!result.ok) {
              closeModal();
              showErrorModal("Cancellation Error", result.error);
              return;
            }
            closeModal();
            commitState(result.state);
            showToast(
              `Cancelled ${session.id}. Refunded +${result.refundInfo.refundAmount} credits.`,
              "success"
            );
          },
        },
      ],
    });
  }

  /* MODULE 5: Render Mentor Desk (Draft Slots, Incoming Bookings, Own Offers) */
  function renderDraftSlots() {
    const listEl = document.getElementById("draft-slots-list");
    if (!listEl) return;

    if (uiState.draftSlots.length === 0) {
      listEl.innerHTML = `<li class="draft-slot-empty">No time slots added yet. Add at least 1 future slot.</li>`;
      return;
    }

    listEl.innerHTML = uiState.draftSlots
      .map(
        (iso, index) => `
          <li class="draft-slot-item">
            <span class="mono-num">${escapeHtml(formatDateTime(iso))}</span>
            <button
              type="button"
              class="link-btn remove-draft-slot-btn"
              data-slot-index="${index}"
              style="color:var(--red);"
            >
              Remove
            </button>
          </li>
        `
      )
      .join("");

    listEl.querySelectorAll(".remove-draft-slot-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.slotIndex);
        uiState.draftSlots.splice(idx, 1);
        renderDraftSlots();
      });
    });
  }

  function renderMentorDesk() {
    const user = getCurrentUser();
    const nowMs = Date.now();

    renderDraftSlots();

    // 1. Incoming Learner Bookings on current mentor's offers
    const incomingBookings = appState.sessions
      .filter((s) => s.mentorId === user.id)
      .sort((a, b) => {
        const order = { Booked: 0, Completed: 1, Cancelled: 2 };
        if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
        return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
      });

    const countEl = document.getElementById("mentor-bookings-count");
    if (countEl) {
      countEl.textContent = `${incomingBookings.length} total`;
    }

    const bookingsListEl = document.getElementById("mentor-bookings-list");
    if (bookingsListEl) {
      if (incomingBookings.length === 0) {
        bookingsListEl.innerHTML = `<div class="mentor-empty">No learner bookings on your offers yet.</div>`;
      } else {
        bookingsListEl.innerHTML = incomingBookings
          .map((session) => {
            const statusClass =
              session.status === "Booked"
                ? "status-booked"
                : session.status === "Completed"
                ? "status-completed"
                : "status-cancelled";

            const actionHtml =
              session.status === "Booked"
                ? `
                  <button
                    type="button"
                    class="btn btn-success btn-sm mark-completed-btn"
                    data-booking-id="${escapeHtml(session.id)}"
                  >
                    Mark Completed
                  </button>
                `
                : `<span class="status-tag ${statusClass}">${escapeHtml(session.status)}</span>`;

            return `
              <div class="mentor-booking-row" data-mentor-booking="${escapeHtml(session.id)}">
                <div>
                  <div class="session-meta-line" style="margin-bottom:4px;">
                    <strong class="mono-code">${escapeHtml(session.id)}</strong>
                    <span aria-hidden="true">·</span>
                    <span class="status-tag ${statusClass}">${escapeHtml(session.status)}</span>
                    <span aria-hidden="true">·</span>
                    <span class="mono-num">+${session.creditCost} credits</span>
                  </div>
                  <p class="mentor-row-title">${escapeHtml(session.skillTitle)}</p>
                  <p class="mentor-row-sub">
                    Learner: <strong>${escapeHtml(session.learnerName)}</strong> ·
                    <span class="mono-num">${escapeHtml(formatDateTime(session.startTime))}</span>
                    (${escapeHtml(formatRelativeTiming(session.startTime, nowMs))})
                  </p>
                </div>
                <div>${actionHtml}</div>
              </div>
            `;
          })
          .join("");

        bookingsListEl.querySelectorAll(".mark-completed-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const result = completeSession(appState, {
              mentorId: user.id,
              bookingId: btn.dataset.bookingId,
              nowMs: Date.now(),
            });
            if (!result.ok) {
              showErrorModal("Cannot Complete Session Yet", result.error);
              showToast(result.error, "error");
              return;
            }
            commitState(result.state);
            showToast(
              `Session ${result.session.id} completed! +${result.session.creditCost} credits earned.`,
              "success"
            );
          });
        });
      }
    }

    // 2. Mentor's Own Published Offers
    const myOffers = appState.offers.filter((o) => o.mentorId === user.id);
    const offersCountEl = document.getElementById("mentor-offers-count");
    if (offersCountEl) offersCountEl.textContent = `${myOffers.length} offers`;

    const offersListEl = document.getElementById("mentor-offers-list");
    if (offersListEl) {
      if (myOffers.length === 0) {
        offersListEl.innerHTML = `<div class="mentor-empty">You have not published any offers yet.</div>`;
      } else {
        offersListEl.innerHTML = myOffers
          .map((offer) => {
            const openCount = getOpenSlots(offer, nowMs).length;
            const slotBadge =
              openCount === 0
                ? `<span class="fully-booked-tag">FULLY BOOKED</span>`
                : `<span class="offer-slots-text">${openCount} open</span>`;

            return `
              <div class="mentor-offer-row">
                <div>
                  <p class="mentor-row-title">${escapeHtml(offer.title)}</p>
                  <p class="mentor-row-sub">
                    ${escapeHtml(offer.category)} · ${escapeHtml(offer.level)} ·
                    ${escapeHtml(offer.duration)} · ${offer.creditCost} credits ·
                    ★ ${Number(offer.rating).toFixed(1)}
                  </p>
                </div>
                <div>${slotBadge}</div>
              </div>
            `;
          })
          .join("");
      }
    }
  }

  /* Render all parts of the page cleanly */
  function renderAll() {
    renderMemberSwitcher();
    renderMemberStrip();
    renderMarketplace();
    renderWallet();
    renderMySessions();
    renderMentorDesk();
    window.requestAnimationFrame(updateTabIndicator);
  }

  /* Reset marketplace filters to defaults */
  function clearMarketplaceFilters() {
    uiState.searchQuery = "";
    uiState.categoryFilter = "All";
    uiState.levelFilter = "All";
    uiState.sortBy = "rating-desc";

    document.getElementById("search-input").value = "";
    document.getElementById("category-filter").value = "All";
    document.getElementById("level-filter").value = "All";
    document.getElementById("sort-filter").value = "rating-desc";
    renderMarketplace();
  }

  /* ------------------------------------------------------------------------
     EVENT LISTENERS
     ------------------------------------------------------------------------ */

  // Header Member Switcher
  document.getElementById("member-switcher").addEventListener("change", (event) => {
    const next = cloneState(appState);
    next.currentUserId = event.target.value;
    uiState.draftSlots = [];
    commitState(next);
    const active = getCurrentUser();
    showToast(`Switched active member to ${active.name}`, "default");
  });

  // Header Reset Demo Button (uses accessible modal instead of window.confirm)
  document.getElementById("reset-demo-btn").addEventListener("click", () => {
    openModal({
      title: "Reset Demo Data",
      bodyHtml: `
        <p style="margin:0; color:var(--text-secondary);">
          This will clear saved browser storage and restore all 4 demo members, 13 skill offers,
          default sessions, and 10-credit ledgers back to their starting state.
        </p>
      `,
      footerButtons: [
        { label: "Cancel", className: "btn btn-outline", onClick: closeModal },
        {
          label: "Reset to Default",
          id: "confirm-reset-demo-btn",
          className: "btn btn-primary",
          onClick: () => {
            localStorage.removeItem(STORAGE_KEY);
            uiState.draftSlots = [];
            uiState.selectedStarsByBooking = {};
            clearMarketplaceFilters();
            commitState(createSeedState());
            closeModal();
            showToast("Demo data has been reset to default.", "success");
          },
        },
      ],
    });
  });

  // Hero CTAs
  document.getElementById("explore-marketplace-btn").addEventListener("click", () => {
    setActiveTab("marketplace", true);
  });

  document.getElementById("how-it-works-btn").addEventListener("click", () => {
    openModal({
      title: "How SkillSwap Works",
      bodyHtml: `
        <ol class="how-steps">
          <li>
            <strong>Start with 10 Time Credits:</strong> Every member begins with 10 credits tracked in a transparent ledger.
          </li>
          <li>
            <strong>Book Conflict-Free Sessions:</strong> Pick any open slot on another peer's offer. The booking engine checks your credit balance, 3-active-booking limit, and prevents overlapping times.
          </li>
          <li>
            <strong>Fair 2-Hour Cancellation Refunds:</strong> Cancel 2+ hours ahead for a 100% refund, or under 2 hours for a 50% refund (rounded down).
          </li>
          <li>
            <strong>Teach &amp; Earn Credits:</strong> Publish offers on your Mentor Desk. Once a booked session's start time arrives, mark it completed to transfer credits into your wallet.
          </li>
        </ol>
      `,
      footerButtons: [
        {
          label: "Go to Marketplace",
          className: "btn btn-primary",
          onClick: () => {
            closeModal();
            setActiveTab("marketplace", true);
          },
        },
      ],
    });
  });

  // Bento Grid Module Jump Cards
  document.querySelectorAll(".bento-card[data-jump-tab]").forEach((card) => {
    card.addEventListener("click", () => {
      setActiveTab(card.dataset.jumpTab, true);
    });
  });

  // Workspace Tab Navigation
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      setActiveTab(btn.dataset.tab);
    });
  });

  // Marketplace Search, Filter & Sort Controls
  document.getElementById("search-input").addEventListener("input", (event) => {
    uiState.searchQuery = event.target.value;
    renderMarketplace();
  });

  document.getElementById("category-filter").addEventListener("change", (event) => {
    uiState.categoryFilter = event.target.value;
    renderMarketplace();
  });

  document.getElementById("level-filter").addEventListener("change", (event) => {
    uiState.levelFilter = event.target.value;
    renderMarketplace();
  });

  document.getElementById("sort-filter").addEventListener("change", (event) => {
    uiState.sortBy = event.target.value;
    renderMarketplace();
  });

  document
    .getElementById("clear-filters-btn")
    .addEventListener("click", clearMarketplaceFilters);

  // My Sessions Status Filter Segmented Buttons
  document.querySelectorAll(".seg-btn[data-session-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      uiState.sessionStatusFilter = btn.dataset.sessionFilter;
      document
        .querySelectorAll(".seg-btn[data-session-filter]")
        .forEach((b) => b.classList.toggle("is-active", b === btn));
      renderMySessions();
    });
  });

  // Mentor Desk: Add Time Slot from datetime-local input
  const offerErrorEl = document.getElementById("offer-form-error");
  const slotInputEl = document.getElementById("slot-datetime-input");

  function showOfferFormError(msg) {
    offerErrorEl.textContent = msg;
    offerErrorEl.hidden = false;
  }

  function clearOfferFormError() {
    offerErrorEl.textContent = "";
    offerErrorEl.hidden = true;
  }

  document.getElementById("add-slot-btn").addEventListener("click", () => {
    clearOfferFormError();
    const rawValue = slotInputEl.value;
    if (!rawValue) {
      showOfferFormError("Please pick a future date and time before adding a slot.");
      return;
    }
    const parsed = new Date(rawValue);
    if (Number.isNaN(parsed.getTime()) || parsed.getTime() <= Date.now()) {
      showOfferFormError("Please choose a date and time in the future.");
      return;
    }
    const iso = parsed.toISOString();
    if (!uiState.draftSlots.includes(iso)) {
      uiState.draftSlots.push(iso);
      uiState.draftSlots.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    }
    slotInputEl.value = "";
    renderDraftSlots();
  });

  // Convenience button: Add Tomorrow 10:00 (or shift by 1 hour if already added)
  document.getElementById("quick-slot-btn").addEventListener("click", () => {
    clearOfferFormError();
    let hour = 10;
    let candidate = futureDaySlotIso(Date.now(), 1, hour, 0);
    while (uiState.draftSlots.includes(candidate) && hour < 20) {
      hour += 1;
      candidate = futureDaySlotIso(Date.now(), 1, hour, 0);
    }
    uiState.draftSlots.push(candidate);
    uiState.draftSlots.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    renderDraftSlots();
  });

  // Mentor Desk: Offer Creation Form Submit
  document.getElementById("create-offer-form").addEventListener("submit", (event) => {
    event.preventDefault();
    clearOfferFormError();

    const user = getCurrentUser();
    const title = document.getElementById("offer-title").value;
    const category = document.getElementById("offer-category").value;
    const level = document.getElementById("offer-level").value;
    const duration = document.getElementById("offer-duration").value;
    const creditCost = document.getElementById("offer-cost").value;

    const result = createOffer(appState, {
      mentorId: user.id,
      title,
      category,
      level,
      duration,
      creditCost,
      slotTimes: uiState.draftSlots,
      nowMs: Date.now(),
    });

    if (!result.ok) {
      showOfferFormError(result.error);
      return;
    }

    // Clear form and save new offer
    event.target.reset();
    document.getElementById("offer-cost").value = "2";
    uiState.draftSlots = [];
    commitState(result.state);
    showToast(`Published "${result.offer.title}" to the Marketplace!`, "success");
  });

  // Modal Close Controls (Button, Backdrop Click, Escape Key)
  modalCloseBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (event) => {
    if (event.target === modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modalBackdrop.hidden) {
      closeModal();
    }
  });

  /* ------------------------------------------------------------------------
     3D CARD TILT & BUTTON RIPPLE MICRO-INTERACTIONS
     ------------------------------------------------------------------------ */
  const TILT_CARD_SELECTOR = ".bento-card, .offer-card, .stat-card, .session-card";
  let activeTiltCard = null;

  // Track mouse movement on cards to update 3D perspective tilt angles
  document.addEventListener("pointermove", (event) => {
    const card = event.target.closest(TILT_CARD_SELECTOR);
    if (activeTiltCard && activeTiltCard !== card) {
      activeTiltCard.style.removeProperty("--rx");
      activeTiltCard.style.removeProperty("--ry");
      activeTiltCard = null;
    }
    if (!card) return;
    activeTiltCard = card;
    const rect = card.getBoundingClientRect();
    const xRatio = (event.clientX - rect.left) / rect.width - 0.5;
    const yRatio = (event.clientY - rect.top) / rect.height - 0.5;
    const rotateX = (-yRatio * 10).toFixed(2);
    const rotateY = (xRatio * 10).toFixed(2);
    card.style.setProperty("--rx", `${rotateX}deg`);
    card.style.setProperty("--ry", `${rotateY}deg`);
  });

  document.addEventListener("pointerleave", () => {
    if (activeTiltCard) {
      activeTiltCard.style.removeProperty("--rx");
      activeTiltCard.style.removeProperty("--ry");
      activeTiltCard = null;
    }
  });

  // Create a smooth ripple wave when clicking any active button
  document.addEventListener("pointerdown", (event) => {
    const btn = event.target.closest(".btn:not(:disabled)");
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement("span");
    ripple.className = "btn-ripple";
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
    btn.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 550);
  });

  /* ------------------------------------------------------------------------
     3D SCROLL-DRIVEN REVEAL FOR COURSE / SKILL EXPLORER (#app-3d-container)
     ------------------------------------------------------------------------ */
  const scrollContainerEl = document.getElementById("app-3d-container");
  let scrollTicking = false;

  function updateScroll3dReveal() {
    scrollTicking = false;
    if (!scrollContainerEl) return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      scrollContainerEl.classList.add("is-settled");
      return;
    }

    const rect = scrollContainerEl.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    // Start revealing as the explorer enters viewport, fully flat once near top/center
    const rawProgress = (vh * 0.92 - rect.top) / (vh * 0.58);
    const progress = Math.max(0, Math.min(1, rawProgress));
    // Smooth ease-out curve for natural settling
    const eased = 1 - Math.pow(1 - progress, 3);

    const rotateX = (25 * (1 - eased)).toFixed(2);
    const scale = (0.9 + 0.1 * eased).toFixed(4);
    const translateZ = (-100 * (1 - eased)).toFixed(1);
    const borderAlpha = (0.38 - 0.16 * eased).toFixed(2);
    const glowAlpha = (0.34 - 0.18 * eased).toFixed(2);

    scrollContainerEl.style.setProperty("--scroll-rx", `${rotateX}deg`);
    scrollContainerEl.style.setProperty("--scroll-scale", scale);
    scrollContainerEl.style.setProperty("--scroll-tz", `${translateZ}px`);
    scrollContainerEl.style.setProperty("--scroll-border-alpha", borderAlpha);
    scrollContainerEl.style.setProperty("--scroll-glow-alpha", glowAlpha);
    scrollContainerEl.classList.toggle("is-settled", progress >= 0.99);
  }

  function onScroll3d() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScroll3dReveal);
    }
  }

  window.addEventListener("scroll", onScroll3d, { passive: true });
  window.addEventListener("resize", () => {
    updateTabIndicator();
    updateScroll3dReveal();
  });

  // Wire Hero image fallback, initial render, and initial 3D scroll state
  wireImageFallbacks(document.body);
  renderAll();
  updateScroll3dReveal();
}
