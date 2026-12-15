(function (global) {
  'use strict';

  /* ============================================
     ALL-SKY J2000 STAR CATALOG & CONSTELLATION LORE
     ============================================ */

  const CAT = [
    // — Leo (0–9) —
    { n: 'Regulus',      ra: 10.1395, dec:  11.9672, mag:  1.36, c: 'Leo', t: 'blue' },    // 0
    { n: 'Denebola',     ra: 11.8177, dec:  14.5721, mag:  2.14, c: 'Leo', t: 'white' },   // 1
    { n: 'Algieba',      ra: 10.3329, dec:  19.8415, mag:  2.01, c: 'Leo', t: 'gold' },    // 2
    { n: 'Zosma',        ra: 11.2351, dec:  20.5237, mag:  2.56, c: 'Leo', t: 'white' },   // 3
    { n: 'Chertan',      ra: 11.2373, dec:  15.4296, mag:  3.34, c: 'Leo', t: 'white' },   // 4
    { n: 'Adhafera',     ra: 10.2782, dec:  23.4173, mag:  3.44, c: 'Leo', t: 'white' },   // 5
    { n: 'Rasalas',      ra:  9.8794, dec:  26.0070, mag:  3.88, c: 'Leo', t: 'gold' },    // 6
    { n: 'Alterf',       ra:  9.5283, dec:  22.9679, mag:  4.31, c: 'Leo', t: 'gold' },    // 7
    { n: 'η Leo',        ra: 10.1223, dec:  16.7627, mag:  3.52, c: 'Leo', t: 'white' },   // 8
    { n: 'ε Leo',        ra:  9.7642, dec:  23.7743, mag:  2.98, c: 'Leo', t: 'gold' },    // 9

    // — Cancer (10–13) —
    { n: 'Al Tarf',      ra:  8.2752, dec:   9.1855, mag:  3.52, c: 'Cancer', t: 'gold' },  // 10
    { n: 'Acubens',      ra:  8.9748, dec:  11.8577, mag:  4.25, c: 'Cancer', t: 'white' }, // 11
    { n: 'δ Cnc',        ra:  8.7448, dec:  18.1543, mag:  3.94, c: 'Cancer', t: 'gold' },  // 12
    { n: 'γ Cnc',        ra:  8.7219, dec:  21.4685, mag:  4.66, c: 'Cancer', t: 'white' }, // 13

    // — Virgo (14–19) —
    { n: 'Spica',        ra: 13.4199, dec: -11.1613, mag:  0.97, c: 'Virgo', t: 'blue' },   // 14
    { n: 'Zavijava',     ra: 11.8449, dec:   1.7647, mag:  3.60, c: 'Virgo', t: 'white' },  // 15
    { n: 'Porrima',      ra: 12.6943, dec:  -1.4494, mag:  2.74, c: 'Virgo', t: 'white' },  // 16
    { n: 'Vindemiatrix', ra: 13.0363, dec:  10.9591, mag:  2.83, c: 'Virgo', t: 'gold' },   // 17
    { n: 'Auva',         ra: 12.9267, dec:   3.3975, mag:  3.38, c: 'Virgo', t: 'warm' },   // 18
    { n: 'Heze',         ra: 13.5782, dec:  -0.5958, mag:  3.37, c: 'Virgo', t: 'white' },  // 19

    // — Gemini (20–25) —
    { n: 'Pollux',       ra:  7.7553, dec:  28.0262, mag:  1.14, c: 'Gemini', t: 'gold' },  // 20
    { n: 'Castor',       ra:  7.5767, dec:  31.8883, mag:  1.58, c: 'Gemini', t: 'white' }, // 21
    { n: 'Alhena',       ra:  6.6285, dec:  16.3993, mag:  1.93, c: 'Gemini', t: 'white' }, // 22
    { n: 'Mebsuta',      ra:  6.7322, dec:  25.1311, mag:  2.98, c: 'Gemini', t: 'gold' },  // 23
    { n: 'Tejat',        ra:  6.3827, dec:  22.5136, mag:  2.88, c: 'Gemini', t: 'warm' },  // 24
    { n: 'Propus',       ra:  6.2477, dec:  22.5068, mag:  3.28, c: 'Gemini', t: 'warm' },  // 25

    // — Orion (26–33) —
    { n: 'Betelgeuse',   ra:  5.9195, dec:   7.4071, mag:  0.42, c: 'Orion', t: 'warm' },   // 26
    { n: 'Rigel',        ra:  5.2423, dec:  -8.2016, mag:  0.13, c: 'Orion', t: 'blue' },   // 27
    { n: 'Bellatrix',    ra:  5.4189, dec:   6.3497, mag:  1.64, c: 'Orion', t: 'blue' },   // 28
    { n: 'Mintaka',      ra:  5.5334, dec:  -0.2991, mag:  2.23, c: 'Orion', t: 'blue' },   // 29
    { n: 'Alnilam',      ra:  5.6036, dec:  -1.2019, mag:  1.69, c: 'Orion', t: 'blue' },   // 30
    { n: 'Alnitak',      ra:  5.6793, dec:  -1.9426, mag:  1.77, c: 'Orion', t: 'blue' },   // 31
    { n: 'Saiph',        ra:  5.7959, dec:  -9.6696, mag:  2.09, c: 'Orion', t: 'blue' },   // 32
    { n: 'Meissa',       ra:  5.5856, dec:   9.9342, mag:  3.54, c: 'Orion', t: 'blue' },   // 33

    // — Canis Major (34–40) —
    { n: 'Sirius',       ra:  6.7525, dec: -16.7161, mag: -1.44, c: 'CanisMajor', t: 'blue' }, // 34
    { n: 'Mirzam',       ra:  6.3783, dec: -17.9559, mag:  1.98, c: 'CanisMajor', t: 'blue' }, // 35
    { n: 'Wezen',        ra:  7.1399, dec: -26.3932, mag:  1.84, c: 'CanisMajor', t: 'gold' }, // 36
    { n: 'Aludra',       ra:  7.4016, dec: -29.3031, mag:  2.45, c: 'CanisMajor', t: 'blue' }, // 37
    { n: 'Adhara',       ra:  6.9771, dec: -28.9721, mag:  1.50, c: 'CanisMajor', t: 'blue' }, // 38
    { n: 'Furud',        ra:  6.3389, dec: -30.0634, mag:  3.02, c: 'CanisMajor', t: 'blue' }, // 39
    { n: 'Muliphein',    ra:  7.0626, dec: -15.6333, mag:  4.12, c: 'CanisMajor', t: 'blue' }, // 40

    // — Canis Minor (41–42) —
    { n: 'Procyon',      ra:  7.6550, dec:   5.2250, mag:  0.34, c: 'CanisMinor', t: 'white' }, // 41
    { n: 'Gomeisa',      ra:  7.4525, dec:   8.2893, mag:  2.90, c: 'CanisMinor', t: 'blue' },  // 42

    // — Taurus (43–46) —
    { n: 'Aldebaran',    ra:  4.5987, dec:  16.5093, mag:  0.86, c: 'Taurus', t: 'warm' },  // 43
    { n: 'Elnath',       ra:  5.4382, dec:  28.6075, mag:  1.65, c: 'Taurus', t: 'blue' },  // 44
    { n: 'Alcyone',      ra:  3.7914, dec:  24.1051, mag:  2.87, c: 'Taurus', t: 'blue' },  // 45
    { n: 'ζ Tau',        ra:  5.6274, dec:  21.1425, mag:  3.03, c: 'Taurus', t: 'blue' },  // 46

    // — Auriga (47–48) —
    { n: 'Capella',      ra:  5.2782, dec:  45.9980, mag:  0.08, c: 'Auriga', t: 'gold' },  // 47
    { n: 'Menkalinan',   ra:  5.9921, dec:  44.9475, mag:  1.90, c: 'Auriga', t: 'white' }, // 48

    // — Ursa Major (49–55) —
    { n: 'Dubhe',        ra: 11.0621, dec:  61.7511, mag:  1.79, c: 'UrsaMajor', t: 'gold' },  // 49
    { n: 'Merak',        ra: 11.0307, dec:  56.3825, mag:  2.37, c: 'UrsaMajor', t: 'white' }, // 50
    { n: 'Phecda',       ra: 11.8972, dec:  53.6947, mag:  2.44, c: 'UrsaMajor', t: 'white' }, // 51
    { n: 'Megrez',       ra: 12.2571, dec:  57.0325, mag:  3.31, c: 'UrsaMajor', t: 'white' }, // 52
    { n: 'Alioth',       ra: 12.9005, dec:  55.9597, mag:  1.77, c: 'UrsaMajor', t: 'white' }, // 53
    { n: 'Mizar',        ra: 13.3988, dec:  54.9253, mag:  2.27, c: 'UrsaMajor', t: 'white' }, // 54
    { n: 'Alkaid',       ra: 13.7923, dec:  49.3133, mag:  1.86, c: 'UrsaMajor', t: 'blue' },  // 55

    // — Capricornus (56–62) —
    { n: 'Algedi',       ra: 20.3009, dec: -12.5450, mag:  3.58, c: 'Capricornus', t: 'gold' },  // 56
    { n: 'Dabih',        ra: 20.3502, dec: -14.7814, mag:  3.05, c: 'Capricornus', t: 'gold' },  // 57
    { n: 'θ Cap',        ra: 21.0991, dec: -17.2328, mag:  4.08, c: 'Capricornus', t: 'white' }, // 58
    { n: 'Nashira',      ra: 21.6681, dec: -16.6622, mag:  3.69, c: 'Capricornus', t: 'white' }, // 59
    { n: 'Deneb Algedi', ra: 21.7840, dec: -16.1267, mag:  2.85, c: 'Capricornus', t: 'white' }, // 60
    { n: 'ζ Cap',        ra: 21.4444, dec: -22.4114, mag:  3.77, c: 'Capricornus', t: 'gold' },  // 61
    { n: 'ψ Cap',        ra: 20.7683, dec: -25.2706, mag:  4.13, c: 'Capricornus', t: 'white' }, // 62

    // — Aries (63–64) —
    { n: 'Hamal',        ra:  2.1194, dec:  23.4622, mag:  2.01, c: 'Aries', t: 'gold' },   // 63
    { n: 'Sheratan',     ra:  1.9106, dec:  20.8083, mag:  2.64, c: 'Aries', t: 'white' },  // 64

    // — Pisces (65–67) —
    { n: 'Alrescha',     ra:  2.0342, dec:   2.7636, mag:  3.82, c: 'Pisces', t: 'white' }, // 65
    { n: 'Fumalsamakah', ra: 23.2858, dec:   3.2822, mag:  4.49, c: 'Pisces', t: 'blue' },  // 66
    { n: 'η Psc',        ra:  1.5247, dec:  15.3458, mag:  3.62, c: 'Pisces', t: 'gold' },  // 67

    // — Aquarius (68–70) —
    { n: 'Sadalmelik',   ra: 22.0964, dec:  -0.3197, mag:  2.94, c: 'Aquarius', t: 'gold' }, // 68
    { n: 'Sadalsuud',    ra: 21.5261, dec:  -5.5711, mag:  2.90, c: 'Aquarius', t: 'gold' }, // 69
    { n: 'Skat',         ra: 22.9108, dec: -15.8208, mag:  3.27, c: 'Aquarius', t: 'white' },// 70

    // — Libra (71–72) —
    { n: 'Zubenelgenubi',ra: 14.8481, dec: -16.0417, mag:  2.75, c: 'Libra', t: 'white' },  // 71
    { n: 'Zubeneschamali',ra:15.2833, dec:  -9.3828, mag:  2.61, c: 'Libra', t: 'blue' },   // 72

    // — Scorpius (73–77) —
    { n: 'Antares',      ra: 16.4900, dec: -26.4319, mag:  0.96, c: 'Scorpius', t: 'warm' }, // 73
    { n: 'Shaula',       ra: 17.5600, dec: -37.1039, mag:  1.62, c: 'Scorpius', t: 'blue' }, // 74
    { n: 'Dschubba',     ra: 16.0056, dec: -22.6217, mag:  2.29, c: 'Scorpius', t: 'blue' }, // 75
    { n: 'Graffias',     ra: 16.0906, dec: -19.8053, mag:  2.62, c: 'Scorpius', t: 'blue' }, // 76
    { n: 'Sargas',       ra: 17.6219, dec: -42.9978, mag:  1.86, c: 'Scorpius', t: 'gold' }, // 77

    // — Sagittarius (78–81) —
    { n: 'Kaus Australis',ra:18.4028, dec: -34.3847, mag:  1.79, c: 'Sagittarius', t: 'blue' }, // 78
    { n: 'Nunki',        ra: 18.9211, dec: -26.2967, mag:  2.02, c: 'Sagittarius', t: 'blue' }, // 79
    { n: 'Kaus Media',   ra: 18.3497, dec: -29.8281, mag:  2.70, c: 'Sagittarius', t: 'gold' }, // 80
    { n: 'Ascella',      ra: 19.0436, dec: -29.8800, mag:  2.59, c: 'Sagittarius', t: 'white' },// 81

    // — Boötes (82–84) —
    { n: 'Arcturus',     ra: 14.2611, dec:  19.1822, mag: -0.05, c: 'Bootes', t: 'warm' },  // 82
    { n: 'Izar',         ra: 14.7497, dec:  27.0742, mag:  2.35, c: 'Bootes', t: 'gold' },  // 83
    { n: 'Muphrid',      ra: 13.9114, dec:  18.3978, mag:  2.68, c: 'Bootes', t: 'white' }, // 84

    // — Lyra (85–87) —
    { n: 'Vega',         ra: 18.6156, dec:  38.7836, mag:  0.03, c: 'Lyra', t: 'blue' },    // 85
    { n: 'Sheliak',      ra: 18.8347, dec:  33.3628, mag:  3.52, c: 'Lyra', t: 'white' },   // 86
    { n: 'Sulafat',      ra: 18.9822, dec:  32.6894, mag:  3.25, c: 'Lyra', t: 'blue' },    // 87

    // — Cygnus (88–90) —
    { n: 'Deneb',        ra: 20.6906, dec:  45.2803, mag:  1.25, c: 'Cygnus', t: 'white' }, // 88
    { n: 'Sadr',         ra: 20.3706, dec:  40.2567, mag:  2.23, c: 'Cygnus', t: 'gold' },  // 89
    { n: 'Albireo',      ra: 19.5119, dec:  27.9597, mag:  3.08, c: 'Cygnus', t: 'gold' },  // 90

    // — Aquila (91) —
    { n: 'Altair',       ra: 19.8464, dec:   8.8683, mag:  0.77, c: 'Aquila', t: 'white' }, // 91

    // — Pegasus (92–95) —
    { n: 'Markab',       ra: 23.0794, dec:  15.2053, mag:  2.48, c: 'Pegasus', t: 'blue' }, // 92
    { n: 'Scheat',       ra: 23.0628, dec:  28.0828, mag:  2.44, c: 'Pegasus', t: 'warm' }, // 93
    { n: 'Algenib',      ra:  0.2206, dec:  15.1836, mag:  2.84, c: 'Pegasus', t: 'blue' }, // 94
    { n: 'Alpheratz',    ra:  0.1397, dec:  29.0906, mag:  2.06, c: 'Pegasus', t: 'blue' }, // 95
    { n: 'Enif',         ra: 21.7364, dec:   9.8750, mag:  2.39, c: 'Pegasus', t: 'gold' }, // 96

    // — Cassiopeia (97–101) —
    { n: 'Schedar',      ra:  0.6750, dec:  56.5372, mag:  2.24, c: 'Cassiopeia', t: 'gold' },  // 97
    { n: 'Caph',         ra:  0.1528, dec:  59.1500, mag:  2.28, c: 'Cassiopeia', t: 'white' }, // 98
    { n: 'γ Cas',        ra:  0.9453, dec:  60.7167, mag:  2.47, c: 'Cassiopeia', t: 'blue' },  // 99
    { n: 'Ruchbah',      ra:  1.4303, dec:  60.2356, mag:  2.68, c: 'Cassiopeia', t: 'white' }, // 100
    { n: 'Segin',        ra:  1.9067, dec:  63.6703, mag:  3.35, c: 'Cassiopeia', t: 'blue' },  // 101

    // — Perseus (102–103) —
    { n: 'Mirfak',       ra:  3.4053, dec:  49.8611, mag:  1.79, c: 'Perseus', t: 'gold' }, // 102
    { n: 'Algol',        ra:  3.1361, dec:  40.9556, mag:  2.12, c: 'Perseus', t: 'blue' }, // 103

    // — Ursa Minor / Crux / Hydra / Lepus (104–108) —
    { n: 'Polaris',      ra:  2.5303, dec:  89.2642, mag:  1.98, c: 'UrsaMinor', t: 'gold' }, // 104
    { n: 'Acrux',        ra: 12.4433, dec: -63.0992, mag:  0.76, c: 'Crux', t: 'blue' },      // 105
    { n: 'Alphard',      ra:  9.4598, dec:  -8.6586, mag:  1.98, c: 'Hydra', t: 'warm' },     // 106
    { n: 'Arneb',        ra:  5.5455, dec: -17.8223, mag:  2.58, c: 'Lepus', t: 'white' },    // 107
    { n: 'Nihal',        ra:  5.4708, dec: -20.7594, mag:  2.84, c: 'Lepus', t: 'gold' },     // 108
  ];

  const CONS = {
    Aries: {
      lines: [[63, 64]],
      lra: 2.02, ldec: 25.5, label: 'ARIES', title: 'Aries · The Spark',
      represents: 'Courageous beginnings, initiative, and an undaunted flame.',
      road: (who) => `Ignited ${who}'s earliest chapters with bold momentum and the fearless drive to chase what matters.`,
    },
    Taurus: {
      lines: [[43, 44], [43, 46], [43, 45]],
      lra: 4.8, ldec: 23.0, label: 'TAURUS', title: 'Taurus · The Anchor',
      represents: 'Enduring devotion, patience, and grounded warmth.',
      road: (who) => `Steadied ${who}'s path with quiet resilience—the patience that turns fleeting moments into lasting roots.`,
    },
    Gemini: {
      lines: [[21, 20], [20, 22], [21, 23], [23, 24], [24, 25]],
      lra: 7.05, ldec: 33.8, label: 'GEMINI', title: 'Gemini · The Twin Stars',
      represents: 'Kindred minds, laughter, and two spirits moving in harmony.',
      road: (who) => `Wove curiosity and effortless conversation into ${who}'s story, mirroring two souls finishing each other's thoughts.`,
    },
    Cancer: {
      lines: [[10, 11], [11, 12], [12, 13]],
      lra: 8.65, ldec: 23.8, label: 'CANCER', title: 'Cancer · The Hearth',
      represents: 'Tenderness, emotional depth, and a sheltering home.',
      road: (who) => `Wrapped ${who}'s sky in warmth and gentle protection—the feeling of finally arriving home.`,
    },
    Leo: {
      lines: [[9, 6], [6, 5], [5, 2], [2, 8], [8, 0], [2, 3], [3, 1], [3, 4], [4, 0], [6, 7]],
      lra: 10.65, ldec: 22.8, label: 'LEO', title: 'Leo · The Lion',
      represents: 'Radiant warmth, fierce loyalty, and an open heart.',
      road: (who) => `Blessed ${who}'s horizon with golden generosity and the courage to love wholeheartedly.`,
    },
    Virgo: {
      lines: [[15, 16], [16, 18], [18, 17], [18, 19], [16, 14], [19, 14]],
      lra: 12.85, ldec: -6.5, label: 'VIRGO', title: 'Virgo · The Harvest',
      represents: 'Grace, mindfulness, and quiet devotion in small details.',
      road: (who) => `Taught ${who}'s timeline gentle patience—allowing every small kindness to ripen into something eternal.`,
    },
    Libra: {
      lines: [[71, 72]],
      lra: 15.06, ldec: -7.0, label: 'LIBRA', title: 'Libra · The Balance',
      represents: 'Harmony, fairness, and mirrored beauty between two lives.',
      road: (who) => `Held the scales steady for ${who}, balancing strength with softness so neither walks alone.`,
    },
    Scorpius: {
      lines: [[76, 75], [75, 73], [73, 77], [77, 74]],
      lra: 16.85, ldec: -27.5, label: 'SCORPIUS', title: 'Scorpius · The Deep Flame',
      represents: 'Transformative passion, depth, and unbreakable loyalty.',
      road: (who) => `Guarded ${who}'s nights with fierce depth—reminding them that true devotion survives every season.`,
    },
    Sagittarius: {
      lines: [[80, 78], [78, 81], [81, 79], [79, 80]],
      lra: 18.68, ldec: -24.5, label: 'SAGITTARIUS', title: 'Sagittarius · The Horizon',
      represents: 'Adventure, optimism, and aiming toward distant stars.',
      road: (who) => `Aimed ${who}'s compass toward bright horizons, inviting shared adventures across every mile ahead.`,
    },
    Capricornus: {
      lines: [[56, 57], [57, 58], [58, 59], [59, 60], [60, 61], [61, 62], [62, 57]],
      lra: 21.05, ldec: -10.5, label: 'CAPRICORNUS', title: 'Capricornus · The Summit',
      represents: 'Steadfast endurance, wisdom, and climbing every peak together.',
      road: (who) => `Built quiet perseverance beneath ${who}'s journey—clearing old chapters to welcome a shared summit.`,
    },
    Aquarius: {
      lines: [[69, 68], [68, 70]],
      lra: 22.15, ldec: -5.5, label: 'AQUARIUS', title: 'Aquarius · The Starlight Stream',
      represents: 'Hope, renewal, and pouring light across the future.',
      road: (who) => `Poured fresh starlight over ${who}'s path, bringing clarity, freedom, and lifelong friendship.`,
    },
    Pisces: {
      lines: [[66, 65], [65, 67]],
      lra: 1.5, ldec: 8.5, label: 'PISCES', title: 'Pisces · The Boundless Sky',
      represents: 'Empathy, wonder, and dreams woven gently together.',
      road: (who) => `Cradled ${who}'s story in quiet intuition and soft wonder—uniting two tides as one ocean.`,
    },
    Orion: {
      lines: [[26, 33], [33, 28], [26, 28], [26, 31], [28, 29], [29, 30], [30, 31], [29, 27], [31, 32], [27, 32]],
      lra: 5.58, ldec: 13.2, label: 'ORION', title: 'Orion · The Guardian',
      represents: 'Fearless resolve, protection, and standing watch through the night.',
      road: (who) => `Stood sentinel in the sky for ${who}, anchoring their journey in courage and lifelong protection.`,
    },
    CanisMajor: {
      lines: [[34, 35], [34, 40], [34, 36], [36, 37], [36, 38], [38, 39], [35, 39]],
      lra: 6.82, ldec: -32.2, label: 'CANIS MAJOR', title: 'Canis Major · The Faithful',
      represents: 'Unwavering companionship, loyalty, and walking side by side.',
      road: (who) => `Followed faithfully across the sky for ${who}—a quiet promise of devoted friendship through every night.`,
    },
    CanisMinor: {
      lines: [[41, 42]],
      lra: 7.58, ldec: 11.2, label: 'CANIS MINOR', title: 'Canis Minor · The Loyal Beacon',
      represents: 'Bright encouragement and faithful presence beside great journeys.',
      road: (who) => `Glowed steadily near the zenith for ${who}, keeping hope bright whenever the night grew late.`,
    },
    UrsaMajor: {
      lines: [[49, 50], [50, 51], [51, 52], [52, 49], [52, 53], [53, 54], [54, 55]],
      lra: 12.2, ldec: 60.0, label: 'URSA MAJOR', title: 'Ursa Major · The Compass',
      represents: 'Timeless direction, shelter, and pointing steadily toward home.',
      road: (who) => `Turned gracefully overhead for ${who}, aligning parallel lives across changing seasons.`,
    },
    UrsaMinor: {
      lines: [[104, 49]],
      lra: 2.53, ldec: 84.0, label: 'URSA MINOR', title: 'Ursa Minor · The Fixed Point',
      represents: 'Constancy while the entire universe revolves around it.',
      road: (who) => `Anchored the northern sky for ${who}—a reminder that true devotion never drifts.`,
    },
    Auriga: {
      lines: [[47, 48], [48, 44], [47, 44]],
      lra: 5.55, ldec: 42.5, label: 'AURIGA', title: 'Auriga · The Charioteer',
      represents: 'Graceful momentum and guiding steady wheels through winter skies.',
      road: (who) => `Lit the northern arch for ${who}, guiding every step forward with calm poise.`,
    },
    Lepus: {
      lines: [[107, 108]],
      lra: 5.52, ldec: -23.0, label: 'LEPUS', title: 'Lepus · The Swift Heart',
      represents: 'Nimble joy, swiftness, and lightness beneath giant constellations.',
      road: (who) => `Added quiet lightness beneath Orion for ${who}, keeping laughter close in every season.`,
    },
    Cygnus: {
      lines: [[88, 89], [89, 90]],
      lra: 20.2, ldec: 41.5, label: 'CYGNUS', title: 'Cygnus · The Celestial Swan',
      represents: 'Graceful flight along the Milky Way and lifelong fidelity.',
      road: (who) => `Soared across the Milky Way above ${who}, tracing grace and devotion across the summer stars.`,
    },
    Lyra: {
      lines: [[85, 86], [86, 87], [87, 85]],
      lra: 18.8, ldec: 35.8, label: 'LYRA', title: 'Lyra · The Celestial Harp',
      represents: 'Poetry, music, and harmony heard across quiet nights.',
      road: (who) => `Strummed quiet celestial harmony above ${who}, turning ordinary evenings into unforgettable memories.`,
    },
    Aquila: {
      lines: [[91, 90]],
      lra: 19.8, ldec: 12.5, label: 'AQUILA', title: 'Aquila · The Eagle',
      represents: 'Soaring vision and crossing starlit rivers to meet.',
      road: (who) => `Bridged the galactic river for ${who}, honoring the courage it takes to reach one another.`,
    },
    Bootes: {
      lines: [[84, 82], [82, 83]],
      lra: 14.35, ldec: 22.8, label: 'BOÖTES', title: 'Boötes · The Shepherd',
      represents: 'Watchful care and tending what grows across seasons.',
      road: (who) => `Kept gentle watch over ${who}'s spring sky, nurturing steady trust day by day.`,
    },
    Pegasus: {
      lines: [[92, 93], [93, 95], [95, 94], [94, 92], [92, 96]],
      lra: 23.6, ldec: 22.0, label: 'PEGASUS', title: 'Pegasus · The Winged Dream',
      represents: 'Boundless imagination and rising above the ordinary.',
      road: (who) => `Framed the autumn heavens for ${who} with a grand square of open sky and big dreams.`,
    },
    Cassiopeia: {
      lines: [[98, 97], [97, 99], [99, 100], [100, 101]],
      lra: 1.0, ldec: 63.5, label: 'CASSIOPEIA', title: 'Cassiopeia · The Crowned Sky',
      represents: 'Dignity, confidence, and shining unmistakably across the north.',
      road: (who) => `Crowned the northern horizon for ${who}, reflecting pride in how far they have come.`,
    },
    Perseus: {
      lines: [[102, 103]],
      lra: 3.3, ldec: 46.0, label: 'PERSEUS', title: 'Perseus · The Rescuer',
      represents: 'Chivalry, rescue, and standing tall in moments of truth.',
      road: (who) => `Stood beside Cassiopeia and Taurus for ${who}, lending courage whenever new doors opened.`,
    },
  };

  // Curated Featured Eternal Stars with verified J2000 coordinates
  const FEATURED_STARS = [
    {
      id: 'sirius', name: 'Sirius', bayer: 'α Canis Majoris · HIP 32349', constellation: 'CanisMajor',
      ra: 6.75248, dec: -16.71612, raStr: '06h 45m 08.92s', decStr: '−16° 42′ 58.02″', mag: '−1.44',
      magNum: -1.44, tint: 'blue',
      tagline: 'Brightest Star in the Night Sky',
      meaning: 'The absolute brightest star in Earth’s night sky—a timeless symbol of brilliance and devotion.',
    },
    {
      id: 'vega', name: 'Vega', bayer: 'α Lyrae · HIP 91262', constellation: 'Lyra',
      ra: 18.6156, dec: 38.7836, raStr: '18h 36m 56.34s', decStr: '+38° 47′ 01.28″', mag: '+0.03',
      magNum: 0.03, tint: 'blue',
      tagline: 'The Sapphire Guiding Star of Summer',
      meaning: 'Once Earth’s North Star and celebrated in folklore as the Weaver Star of lovers across the Milky Way.',
    },
    {
      id: 'arcturus', name: 'Arcturus', bayer: 'α Boötis · HIP 69673', constellation: 'Bootes',
      ra: 14.2611, dec: 19.1822, raStr: '14h 15m 39.67s', decStr: '+19° 10′ 56.67″', mag: '−0.05',
      magNum: -0.05, tint: 'warm',
      tagline: 'Brightest Star of the Northern Celestial Hemisphere',
      meaning: 'A radiant golden-amber beacon revered for millennia as the Guardian of the Heavens.',
    },
    {
      id: 'capella', name: 'Capella', bayer: 'α Aurigae · HIP 24608', constellation: 'Auriga',
      ra: 5.2782, dec: 45.9980, raStr: '05h 16m 41.36s', decStr: '+45° 59′ 52.77″', mag: '+0.08',
      magNum: 0.08, tint: 'gold',
      tagline: 'The Twin Golden Stars Bound in Orbit',
      meaning: 'Actually a binary pair of golden giant stars circling each other forever—two hearts shining as one.',
    },
    {
      id: 'rigel', name: 'Rigel', bayer: 'β Orionis · HIP 24436', constellation: 'Orion',
      ra: 5.2423, dec: -8.2016, raStr: '05h 14m 32.27s', decStr: '−08° 12′ 05.90″', mag: '+0.13',
      magNum: 0.13, tint: 'blue',
      tagline: 'Blue Supergiant Jewel of Orion',
      meaning: 'Shining tens of thousands of times brighter than our Sun at Orion’s foot.',
    },
    {
      id: 'procyon', name: 'Procyon', bayer: 'α Canis Minoris · HIP 37279', constellation: 'CanisMinor',
      ra: 7.6550, dec: 5.2250, raStr: '07h 39m 18.12s', decStr: '+05° 13′ 29.96″', mag: '+0.34',
      magNum: 0.34, tint: 'white',
      tagline: 'The Herald of Winter Dawn',
      meaning: 'One of Earth’s closest stellar neighbors—a warm, faithful beacon of renewal.',
    },
    {
      id: 'betelgeuse', name: 'Betelgeuse', bayer: 'α Orionis · HIP 27989', constellation: 'Orion',
      ra: 5.9195, dec: 7.4071, raStr: '05h 55m 10.31s', decStr: '+07° 24′ 25.43″', mag: '+0.42',
      magNum: 0.42, tint: 'warm',
      tagline: 'The Warm Amber Heart of Orion',
      meaning: 'An unmistakable crimson-gold beacon of warmth, passion, and steady presence.',
    },
    {
      id: 'altair', name: 'Altair', bayer: 'α Aquilae · HIP 97649', constellation: 'Aquila',
      ra: 19.8464, dec: 8.8683, raStr: '19h 50m 47.00s', decStr: '+08° 52′ 05.96″', mag: '+0.77',
      magNum: 0.77, tint: 'white',
      tagline: 'The Star of Reunion Across the Milky Way',
      meaning: 'Celebrated alongside Vega as one half of the legendary celestial reunion across the stars.',
    },
    {
      id: 'aldebaran', name: 'Aldebaran', bayer: 'α Tauri · HIP 21421', constellation: 'Taurus',
      ra: 4.5987, dec: 16.5093, raStr: '04h 35m 55.24s', decStr: '+16° 30′ 33.49″', mag: '+0.86',
      magNum: 0.86, tint: 'warm',
      tagline: 'The Royal Eye of Taurus',
      meaning: 'A luminous orange-gold giant symbolizing steadfast devotion and enduring patience.',
    },
    {
      id: 'spica', name: 'Spica', bayer: 'α Virginis · HIP 65474', constellation: 'Virgo',
      ra: 13.4199, dec: -11.1613, raStr: '13h 25m 11.58s', decStr: '−11° 09′ 40.75″', mag: '+0.97',
      magNum: 0.97, tint: 'blue',
      tagline: 'Twin Blue Giants Orbiting as One',
      meaning: 'A close binary pair of brilliant blue-white stars orbiting in a four-day embrace.',
    },
    {
      id: 'antares', name: 'Antares', bayer: 'α Scorpii · HIP 80763', constellation: 'Scorpius',
      ra: 16.4900, dec: -26.4319, raStr: '16h 29m 24.46s', decStr: '−26° 25′ 55.21″', mag: '+0.96',
      magNum: 0.96, tint: 'warm',
      tagline: 'The Radiant Heart of Scorpius',
      meaning: 'A blazing red supergiant symbolizing fearless depth and lifelong warmth.',
    },
    {
      id: 'polaris', name: 'Polaris', bayer: 'α Ursae Minoris · HIP 11767', constellation: 'UrsaMinor',
      ra: 2.5303, dec: 89.2642, raStr: '02h 31m 49.09s', decStr: '+89° 15′ 50.79″', mag: '+1.98',
      magNum: 1.98, tint: 'gold',
      tagline: 'The Unwavering North Star',
      meaning: 'The steadfast fixed point of the northern sky—unchanging while the whole cosmos turns.',
    },
  ];

  // Return nearest constellations to a given sky coordinate (RA/Dec)
  function getConstellationsNear(raH, decD, primaryCon, maxCount) {
    const entries = Object.keys(CONS).map((key) => {
      const con = CONS[key];
      const dist = global.AstroEphemeris.angularSeparationDeg(raH, decD, con.lra, con.ldec);
      return { key, dist };
    });
    entries.sort((a, b) => a.dist - b.dist);

    const picked = [];
    if (primaryCon && CONS[primaryCon]) picked.push(primaryCon);
    for (let i = 0; i < entries.length && picked.length < (maxCount || 5); i++) {
      if (picked.indexOf(entries[i].key) === -1) {
        picked.push(entries[i].key);
      }
    }
    return picked;
  }

  // Pick constellations genuinely highest above the observer's horizon for a given LST + Latitude
  function getVisibleSkyConstellations(lstH, latD, moonCon, maxCount) {
    const E = global.AstroEphemeris;
    const ranked = Object.keys(CONS).map((key) => {
      const con = CONS[key];
      const aa = E.altAz(con.lra, con.ldec, lstH, latD);
      return { key, alt: aa.alt };
    }).sort((a, b) => b.alt - a.alt);

    const picked = [];
    for (let i = 0; i < ranked.length && picked.length < (maxCount || 6); i++) {
      if (ranked[i].alt > 5 || picked.length < 4) {
        picked.push(ranked[i].key);
      }
    }
    if (moonCon && CONS[moonCon] && picked.indexOf(moonCon) === -1) {
      picked.push(moonCon);
    }
    return {
      cons: picked,
      primary: picked.slice(0, 2),
      topAlt: ranked[0],
    };
  }

  function autoPickBrightestStar(lstH, latD) {
    const E = global.AstroEphemeris;
    let best = FEATURED_STARS[0];
    let bestScore = -999;

    for (let i = 0; i < FEATURED_STARS.length; i++) {
      const st = FEATURED_STARS[i];
      const aa = E.altAz(st.ra, st.dec, lstH, latD);
      // Favor stars well above the horizon with brighter apparent magnitude
      const visBonus = aa.alt > 12 ? 3.5 : (aa.alt > 0 ? 1.0 : -10);
      const score = visBonus - st.magNum * 0.9 + Math.max(0, aa.alt) * 0.02;
      if (score > bestScore) {
        bestScore = score;
        best = st;
      }
    }
    return best;
  }

  global.StarCatalog = {
    CAT,
    CONS,
    FEATURED_STARS,
    getConstellationsNear,
    getVisibleSkyConstellations,
    autoPickBrightestStar,
  };
})(window);
