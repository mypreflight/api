export type OceanicTracksErrorCode =
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'NMS_UNAVAILABLE'
  | 'FIX_DIRECTORY_UNAVAILABLE'
  | 'NMS_NOT_CONFIGURED'
  | 'INTERNAL_ERROR';

export type OceanicTracksSystem = 'pacots' | 'nat';

export type OceanicTracksDirection = 'east' | 'west';

export interface OceanicTracksFix {
  ident: string;
  latitude: number;
  longitude: number;
}

export interface OceanicTracksTrack {
  system: OceanicTracksSystem;
  identifier: string;
  direction: OceanicTracksDirection;
  issuingAuthority: string;
  notamNumber: string;
  validFrom: string;
  validTo: string;
  route: string;
  levels: number[];
  fixes: OceanicTracksFix[];
  unresolvedFixes: string[];
  remarks: string | null;
  message: string;
}

export interface OceanicTracksSet {
  fetchedAt: string;
  tracks: OceanicTracksTrack[];
  unreadableMessages: string[];
}

export type FaaNotamClassification = 'international' | 'domestic' | 'fdc';

export interface FaaNotam {
  location: string;
  number: string;
  classification: FaaNotamClassification;
  type: 'new' | 'replacement';
  qcode: string | null;
  issuedAt: string;
  updatedAt: string;
  validFrom: string;
  validTo: string | null;
  isEndEstimated: boolean;
  schedule: string | null;
  text: string;
  message: string;
}

export interface FaaEndedNotam {
  location: string;
  number: string;
}

export interface FaaNotamSet {
  fetchedAt: string;
  notams: FaaNotam[];
}

export interface FaaNotamChanges extends FaaNotamSet {
  readUpTo: string;
  ended: FaaEndedNotam[];
}

export interface OceanicTracksErrorBody {
  error: {
    code: OceanicTracksErrorCode;
    message: string;
    status: number;
  };
}
