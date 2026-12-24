/** Músicas do Tocador: três peças curtas escritas para este projeto, em notas MIDI. 0 é silêncio. */
export interface Tune {
  name: [string, string];
  bpm: number;
  lead: number[];
  bass: number[];
  chords: number[][];
  wave: OscillatorType;
}

export const TUNES: Tune[] = [
  {
    name: ["Colina de manhã", "Morning hill"], bpm: 104, wave: "triangle",
    lead: [76, 0, 79, 81, 83, 0, 81, 79, 76, 0, 74, 76, 79, 0, 0, 0, 72, 0, 76, 79, 81, 0, 79, 76, 74, 0, 71, 74, 76, 0, 0, 0],
    bass: [52, 0, 59, 0, 52, 0, 59, 0, 48, 0, 55, 0, 48, 0, 55, 0, 45, 0, 52, 0, 45, 0, 52, 0, 47, 0, 54, 0, 47, 0, 54, 0],
    chords: [[64, 67, 71], [60, 64, 67], [57, 60, 64], [59, 62, 66]],
  },
  {
    name: ["Lan house, 3 da manhã", "Internet café, 3 a.m."], bpm: 132, wave: "square",
    lead: [69, 0, 72, 0, 76, 74, 72, 0, 74, 0, 71, 0, 67, 0, 69, 71, 72, 0, 76, 0, 79, 77, 76, 0, 74, 76, 74, 71, 69, 0, 0, 0],
    bass: [45, 45, 0, 45, 45, 0, 45, 0, 43, 43, 0, 43, 43, 0, 43, 0, 41, 41, 0, 41, 41, 0, 41, 0, 40, 40, 0, 40, 40, 0, 40, 40],
    chords: [[57, 60, 64], [55, 59, 62], [53, 57, 60], [52, 56, 59]],
  },
  {
    name: ["Domingo chuvoso", "Rainy Sunday"], bpm: 78, wave: "sine",
    lead: [74, 0, 0, 77, 0, 76, 72, 0, 69, 0, 0, 72, 0, 0, 0, 0, 70, 0, 0, 74, 0, 72, 69, 0, 67, 0, 69, 67, 65, 0, 0, 0],
    bass: [50, 0, 57, 0, 0, 0, 57, 0, 53, 0, 60, 0, 0, 0, 60, 0, 46, 0, 53, 0, 0, 0, 53, 0, 48, 0, 55, 0, 0, 0, 55, 0],
    chords: [[62, 65, 69], [65, 69, 72], [58, 62, 65], [60, 64, 67]],
  },
];

export const STEPS = 32;
export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
