// [latitude, longitude]
export type OutlinePoint = [number, number];

export type PathPoint = {
  latitude: number;
  longitude: number;
};

// How far, in degrees of latitude, a dropped report may sit from the line the outline draws in its place: about 0.6 nm
export const PATH_OUTLINE_TOLERANCE_DEGREES = 0.01;

// About 11 m, well inside the tolerance
export const PATH_OUTLINE_DECIMALS = 4;
