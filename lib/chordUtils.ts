// Ukulele chord fingerings [G, C, E, A strings] - 0 = open, -1 = muted
export const chordDatabase: Record<string, number[]> = {
  // Major chords
  "C": [0, 0, 0, 3],
  "D": [2, 2, 2, 0],
  "E": [4, 4, 4, 2],
  "F": [2, 0, 1, 0],
  "G": [0, 2, 3, 2],
  "A": [2, 1, 0, 0],
  "B": [4, 3, 2, 2],
  "Bb": [3, 2, 1, 1],
  "Eb": [0, 3, 3, 1],
  "Ab": [5, 3, 4, 3],
  "Db": [1, 1, 1, 4],
  "Gb": [3, 1, 2, 1],

  // Minor chords
  "Cm": [0, 3, 3, 3],
  "Dm": [2, 2, 1, 0],
  "Em": [0, 4, 3, 2],
  "Fm": [1, 0, 1, 3],
  "Gm": [0, 2, 3, 1],
  "Am": [2, 0, 0, 0],
  "Bm": [4, 2, 2, 2],
  "Bbm": [3, 1, 1, 1],
  "Ebm": [3, 3, 2, 1],
  "Abm": [4, 3, 4, 2],
  "Dbm": [6, 4, 4, 4],
  "Gbm": [2, 1, 2, 0],

  // 7th chords
  "C7": [0, 0, 0, 1],
  "D7": [2, 2, 2, 3],
  "E7": [1, 2, 0, 2],
  "F7": [2, 3, 1, 0],
  "G7": [0, 2, 1, 2],
  "A7": [0, 1, 0, 0],
  "B7": [2, 3, 2, 2],
  "Bb7": [1, 2, 1, 1],
  "Ab7": [1, 3, 2, 3],
  "Db7": [1, 1, 1, 2],
  "Eb7": [3, 3, 3, 4],
  "Gb7": [3, 1, 2, 0],

  // Major 7th chords
  "Cmaj7": [0, 0, 0, 2],
  "Dmaj7": [2, 2, 2, 4],
  "Fmaj7": [2, 4, 1, 0],
  "Gmaj7": [0, 2, 2, 2],
  "Amaj7": [1, 1, 0, 0],

  // Minor 7th chords
  "Cm7": [3, 3, 3, 3],
  "Dm7": [2, 2, 1, 3],
  "Em7": [0, 2, 0, 2],
  "Fm7": [1, 3, 1, 3],
  "Gm7": [0, 2, 1, 1],
  "Am7": [0, 0, 0, 0],
  "Bm7": [2, 2, 2, 2],

  // Sus chords
  "Csus4": [0, 0, 1, 3],
  "Dsus4": [2, 2, 3, 0],
  "Gsus4": [0, 2, 3, 3],
  "Asus4": [2, 2, 0, 0],
  "Dsus2": [2, 2, 0, 0],
  "Asus2": [2, 4, 0, 2],

  // Add chords
  "Cadd9": [0, 2, 0, 3],
  "Gadd9": [0, 2, 5, 2],

  // Diminished
  "Cdim": [2, 3, 2, 3],
  "Ddim": [1, 2, 1, 2],
  "Edim": [0, 1, 0, 1],
  "Fdim": [1, 2, 1, 2],
  "Gdim": [0, 1, 0, 1],
  "Adim": [2, 3, 2, 3],
  "Bdim": [1, 2, 1, 2],
};

// Chord categories for UI organization
export const chordCategories: Record<string, string[]> = {
  "Major": ["C", "D", "E", "F", "G", "A", "B", "Bb", "Eb", "Ab", "Db", "Gb"],
  "Minor": ["Cm", "Dm", "Em", "Fm", "Gm", "Am", "Bm", "Bbm", "Ebm", "Abm", "Dbm", "Gbm"],
  "7th": ["C7", "D7", "E7", "F7", "G7", "A7", "B7", "Bb7", "Ab7", "Db7", "Eb7", "Gb7"],
  "Major 7th": ["Cmaj7", "Dmaj7", "Fmaj7", "Gmaj7", "Amaj7"],
  "Minor 7th": ["Cm7", "Dm7", "Em7", "Fm7", "Gm7", "Am7", "Bm7"],
  "Sus": ["Csus4", "Dsus4", "Gsus4", "Asus4", "Dsus2", "Asus2"],
  "Add": ["Cadd9", "Gadd9"],
  "Diminished": ["Cdim", "Ddim", "Edim", "Fdim", "Gdim", "Adim", "Bdim"],
};

// Total number of chords in the database
export const TOTAL_CHORDS = Object.keys(chordDatabase).length;

// Normalize chord names (handle sharps/flats and variations)
export function normalizeChordName(chord: string): string {
  return chord
    .replace(/♯/g, "#")
    .replace(/♭/g, "b")
    .replace(/^([A-G])#/, (_, note) => {
      const sharpToFlat: Record<string, string> = {
        "C": "Db", "D": "Eb", "F": "Gb", "G": "Ab", "A": "Bb"
      };
      return sharpToFlat[note] || note + "#";
    });
}

// Extract chords from ChordPro content
export function extractChordsFromContent(content: string): string[] {
  const chordRegex = /\[([^\]]+)\]/g;
  const chords: string[] = [];
  let match;

  while ((match = chordRegex.exec(content)) !== null) {
    chords.push(match[1]);
  }

  return chords;
}

// Get unique normalized chords from content
export function getUniqueChordsFromContent(content: string): Set<string> {
  const chords = extractChordsFromContent(content);
  const uniqueChords = new Set<string>();

  for (const chord of chords) {
    const normalized = normalizeChordName(chord);
    if (chordDatabase[normalized]) {
      uniqueChords.add(normalized);
    }
  }

  return uniqueChords;
}
