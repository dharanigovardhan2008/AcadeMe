// AIML R-2025: every course is 4 credits except these.
// shortcut: University Core credits not provided, add any that are not 4.
const CREDITS = { SPIC4: 12, SPIC7: 8 };
const POINTS = { S: 10, A: 9, B: 8, C: 7, D: 6, E: 5, F: 0 };

export const cgpaOf = (subjects) => {
    let points = 0, credits = 0;
    for (const s of subjects || []) {
        if (!(s.grade in POINTS)) continue; // not graded yet
        const c = CREDITS[s.code?.trim().toUpperCase()] || 4;
        points += POINTS[s.grade] * c;
        credits += c;
    }
    return credits ? points / credits : 0;
};
