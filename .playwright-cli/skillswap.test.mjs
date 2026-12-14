import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

// Extract and run the inline <script id="skillswap-script"> directly from /index.html
const html = fs.readFileSync(path.resolve("index.html"), "utf8");
const match = html.match(/<script id="skillswap-script">([\s\S]*?)<\/script>/);
assert.ok(match, "Could not find <script id=\"skillswap-script\"> inside index.html");

const sandbox = {
  globalThis: {},
  Date,
  Math,
  Number,
  String,
  Array,
  Set,
  JSON,
  parseInt,
};
sandbox.globalThis = sandbox;
vm.runInNewContext(match[1], sandbox);

const {
  STORAGE_KEY,
  INITIAL_CREDITS,
  createSeedState,
  calculateBalance,
  getLedgerSummary,
  getOpenSlots,
  bookSession,
  calculateRefund,
  cancelSession,
  submitRating,
  completeSession,
  createOffer,
  filterAndSortOffers,
} = sandbox.__SkillSwapCore;

const BASE_NOW = new Date("2026-12-14T10:00:00.000Z").getTime();

test("seed state has exact storage key, 4 users, >=12 offers across 5 categories, 1 fully booked, and exact ledger math", () => {
  assert.equal(STORAGE_KEY, "skillswap_platform_state_v1");
  const state = createSeedState(BASE_NOW);
  assert.equal(state.users.length, 4);
  assert.ok(state.offers.length >= 12);

  const categories = new Set(state.offers.map((o) => o.category));
  assert.equal(categories.size, 5);

  const fullOffers = state.offers.filter((o) => getOpenSlots(o, BASE_NOW).length === 0);
  assert.equal(fullOffers.length, 1);

  for (const user of state.users) {
    const balance = calculateBalance(state, user.id);
    const totalSum = state.ledger
      .filter((e) => e.userId === user.id)
      .reduce((acc, e) => acc + e.amount, 0);
    assert.equal(balance, totalSum);
    const summary = getLedgerSummary(state, user.id);
    assert.equal(summary.balance, INITIAL_CREDITS + summary.nonInitialNet);
  }
});

test("booking validation enforces all 5 strict rules with exact error messages", () => {
  const state = createSeedState(BASE_NOW);

  // Rule 5: Self-booking
  const selfRes = bookSession(state, {
    learnerId: "usr-alex",
    offerId: "OFF-101",
    slotId: "SL-101-2",
    nowMs: BASE_NOW,
  });
  assert.equal(selfRes.ok, false);
  assert.equal(selfRes.error, "You cannot book your own offer.");

  // Rule 1: Insufficient credits (Alex has 3 credits; OFF-106 costs 5)
  const lowCreditRes = bookSession(state, {
    learnerId: "usr-alex",
    offerId: "OFF-106",
    slotId: "SL-106-1",
    nowMs: BASE_NOW,
  });
  assert.equal(lowCreditRes.ok, false);
  assert.equal(lowCreditRes.error, "Insufficient credits in wallet.");

  // Rule 2: Slot taken or in the past
  const takenRes = bookSession(state, {
    learnerId: "usr-priya",
    offerId: "OFF-103",
    slotId: "SL-103-1",
    nowMs: BASE_NOW,
  });
  assert.equal(takenRes.ok, false);
  assert.equal(takenRes.error, "Time slot is no longer available.");

  const pastRes = bookSession(state, {
    learnerId: "usr-david",
    offerId: "OFF-104",
    slotId: "SL-104-1",
    nowMs: BASE_NOW,
  });
  assert.equal(pastRes.ok, false);
  assert.equal(pastRes.error, "Time slot is no longer available.");

  // Rule 4: Time overlap
  const overlapRes = bookSession(state, {
    learnerId: "usr-alex",
    offerId: "OFF-105",
    slotId: "SL-105-1",
    nowMs: BASE_NOW,
  });
  assert.equal(overlapRes.ok, false);
  assert.equal(
    overlapRes.error,
    "Time conflict! You already have another session booked at this time."
  );

  // Valid booking succeeds
  const okRes = bookSession(state, {
    learnerId: "usr-alex",
    offerId: "OFF-107",
    slotId: "SL-107-1",
    nowMs: BASE_NOW,
  });
  assert.equal(okRes.ok, true);
  assert.match(okRes.session.id, /^SK-\d{4}$/);
  assert.equal(calculateBalance(okRes.state, "usr-alex"), 2);

  // Rule 3: Active bookings limit (>= 3)
  const limitRes = bookSession(okRes.state, {
    learnerId: "usr-alex",
    offerId: "OFF-110",
    slotId: "SL-110-2",
    nowMs: BASE_NOW,
  });
  assert.equal(limitRes.ok, false);
  assert.equal(
    limitRes.error,
    "Booking limit reached! You can have a maximum of 3 active bookings at a time."
  );
});

test("2-hour cancellation engine calculates 100% vs 50% floor refunds and reopens slots", () => {
  const state = createSeedState(BASE_NOW);

  const calcShort = calculateRefund(
    3,
    state.sessions.find((s) => s.id === "SK-4219").startTime,
    BASE_NOW
  );
  assert.equal(calcShort.refundAmount, 1);

  const cancelShort = cancelSession(state, {
    learnerId: "usr-alex",
    bookingId: "SK-4219",
    nowMs: BASE_NOW,
  });
  assert.equal(cancelShort.ok, true);
  assert.equal(cancelShort.refundInfo.refundAmount, 1);
  assert.equal(calculateBalance(cancelShort.state, "usr-alex"), 4);

  const reopenedSlot1 = cancelShort.state.offers
    .find((o) => o.id === "OFF-108")
    .slots.find((sl) => sl.id === "SL-108-1");
  assert.equal(reopenedSlot1.status, "open");

  const cancelFull = cancelSession(cancelShort.state, {
    learnerId: "usr-alex",
    bookingId: "SK-4388",
    nowMs: BASE_NOW,
  });
  assert.equal(cancelFull.ok, true);
  assert.equal(cancelFull.refundInfo.refundAmount, 2);
  assert.equal(calculateBalance(cancelFull.state, "usr-alex"), 6);
});

test("rating engine works once on Completed sessions and recalculates offer average", () => {
  const state = createSeedState(BASE_NOW);

  const badRes = submitRating(state, {
    learnerId: "usr-alex",
    bookingId: "SK-4219",
    stars: 5,
  });
  assert.equal(badRes.ok, false);

  const rateRes = submitRating(state, {
    learnerId: "usr-alex",
    bookingId: "SK-4102",
    stars: 1,
  });
  assert.equal(rateRes.ok, true);
  assert.equal(rateRes.offer.ratingCount, 12);
  assert.equal(rateRes.offer.rating, 4.6);

  const dupRes = submitRating(rateRes.state, {
    learnerId: "usr-alex",
    bookingId: "SK-4102",
    stars: 5,
  });
  assert.equal(dupRes.ok, false);
});

test("mentor desk completion engine enforces start time and credits mentor wallet", () => {
  const state = createSeedState(BASE_NOW);

  const earlyRes = completeSession(state, {
    mentorId: "usr-alex",
    bookingId: "SK-4507",
    nowMs: BASE_NOW,
  });
  assert.equal(earlyRes.ok, false);
  assert.equal(earlyRes.error, "Cannot complete session before its scheduled start time.");

  const beforeBal = calculateBalance(state, "usr-alex");
  const doneRes = completeSession(state, {
    mentorId: "usr-alex",
    bookingId: "SK-4451",
    nowMs: BASE_NOW,
  });
  assert.equal(doneRes.ok, true);
  assert.equal(doneRes.session.status, "Completed");
  assert.equal(calculateBalance(doneRes.state, "usr-alex"), beforeBal + 3);
});

test("mentor offer creation validates inputs and marketplace filter/sort works", () => {
  const state = createSeedState(BASE_NOW);

  const emptyErr = createOffer(state, {
    mentorId: "usr-alex",
    title: "",
    category: "Design",
    level: "Beginner",
    duration: "30m",
    creditCost: 2,
    slotTimes: [],
    nowMs: BASE_NOW,
  });
  assert.equal(emptyErr.ok, false);

  const validRes = createOffer(state, {
    mentorId: "usr-alex",
    title: "CSS Grid & Flexbox Layout Clinic",
    category: "Design",
    level: "Beginner",
    duration: "60m",
    creditCost: 2,
    slotTimes: [new Date(BASE_NOW + 48 * 3600 * 1000).toISOString()],
    nowMs: BASE_NOW,
  });
  assert.equal(validRes.ok, true);
  assert.equal(validRes.state.offers.length, state.offers.length + 1);

  const filtered = filterAndSortOffers(validRes.state.offers, {
    query: "Python",
    category: "Programming",
    level: "Intermediate",
    sortBy: "cost-asc",
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, "OFF-105");
});

test("UX helpers map all 5 booking rules, compute <2h amber countdowns, and export valid CSV & ICS", () => {
  const ux = sandbox.__SkillSwapUxHelpers;
  assert.ok(ux, "Expected __SkillSwapUxHelpers on globalThis");

  assert.equal(ux.FAVORITES_STORAGE_KEY, "skillswap_favorites_v1");
  assert.equal(ux.ONBOARDING_STORAGE_KEY, "skillswap_onboarding_done_v1");
  assert.equal(ux.STREAK_STORAGE_KEY, "skillswap_daily_streak_v1");
  assert.equal(ux.DISPUTES_STORAGE_KEY, "skillswap_disputes_v1");
  assert.equal(ux.REQUESTS_STORAGE_KEY, "skillswap_skill_requests_v1");

  // All 5 booking rules map accurately
  assert.equal(ux.identifyBookingRule("Insufficient credits in wallet.").ruleNumber, 1);
  assert.equal(ux.identifyBookingRule("Time slot is no longer available.").ruleNumber, 2);
  assert.equal(
    ux.identifyBookingRule("Booking limit reached! You can have a maximum of 3 active bookings at a time.").ruleNumber,
    3
  );
  assert.equal(
    ux.identifyBookingRule("Time conflict! You already have another session booked at this time.").ruleNumber,
    4
  );
  assert.equal(ux.identifyBookingRule("You cannot book your own offer.").ruleNumber, 5);

  // Countdown formatting + <2h amber window detection
  const cdAmber = ux.formatCountdown(new Date(BASE_NOW + 95 * 60 * 1000).toISOString(), BASE_NOW);
  assert.equal(cdAmber.label, "starts in 1h 35m");
  assert.equal(cdAmber.isAmberWindow, true);
  assert.equal(cdAmber.isPast, false);

  const cdNormal = ux.formatCountdown(new Date(BASE_NOW + 192 * 60 * 1000).toISOString(), BASE_NOW);
  assert.equal(cdNormal.label, "starts in 3h 12m");
  assert.equal(cdNormal.isAmberWindow, false);
  assert.equal(cdNormal.isPast, false);

  const cdPast = ux.formatCountdown(new Date(BASE_NOW - 10 * 60 * 1000).toISOString(), BASE_NOW);
  assert.equal(cdPast.isPast, true);
  assert.equal(cdPast.isAmberWindow, false);

  // Ledger CSV export
  const csv = ux.buildLedgerCsv([
    { timestamp: "2026-12-14T10:00:00.000Z", type: "Initial Bonus", skillName: 'Welcome, "Starter"', amount: 10 },
    { timestamp: "2026-12-14T11:00:00.000Z", type: "Booking Deduction", skillName: "Python Clinic", amount: -3 },
  ]);
  const lines = csv.split("\r\n");
  assert.equal(lines[0], "Date,Type,Session,Amount");
  assert.equal(lines[1], '2026-12-14T10:00:00.000Z,Initial Bonus,"Welcome, ""Starter""",+10');
  assert.equal(lines[2], "2026-12-14T11:00:00.000Z,Booking Deduction,Python Clinic,-3");

  // Calendar .ics export
  const ics = ux.buildSessionIcs(
    {
      id: "SK-4219",
      skillTitle: "Python, Data & AI",
      mentorName: "Sarah Chen",
      learnerName: "Alex Johnson",
      creditCost: 3,
      startTime: "2026-12-14T11:30:00.000Z",
    },
    "60m",
    BASE_NOW
  );
  assert.ok(ics.includes("BEGIN:VCALENDAR"));
  assert.ok(ics.includes("BEGIN:VEVENT"));
  assert.ok(ics.includes("UID:SK-4219@skillswap.local"));
  assert.ok(ics.includes("DTSTART:20261214T113000Z"));
  assert.ok(ics.includes("DTEND:20261214T123000Z"));
  assert.ok(ics.includes("SUMMARY:SkillSwap: Python\\, Data & AI"));
  assert.ok(ics.includes("END:VCALENDAR"));
});

