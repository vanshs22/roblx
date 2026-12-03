// Shared units. The vendored Classic avatar is built in studs: head top at 5.16 studs, legs 2, torso 2 (waist at 2, shoulders at 3.9).
export const STUD_TOP = 5.16;                                  // head top in studs
export const studM = height_m => height_m / STUD_TOP;          // metres per stud for a character of this height
export const LEG = 2, ARM = 2;                                 // rigid limb lengths in studs
