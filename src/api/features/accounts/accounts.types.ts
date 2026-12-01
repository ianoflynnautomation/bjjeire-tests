// Mirrors the app's `AccountDto` and `CompetitorDetailsDto` (bjjeire-api `account/`). The published contract in
// `src/api/generated/` predates the app's accounts slice 1, so these are hand-written until `npm run contract:pull`
// and `npm run gen:api-schemas` bring the account schemas in; then `accounts.schemas.ts` re-exports them.

export type CompetitorDetailsDto = Readonly<{
  middleName: string | null;
  /** ISO 3166-1 alpha-2, e.g. `IE`. */
  nationality: string;
  /** ISO date, `YYYY-MM-DD`. */
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE';
  belt: 'WHITE' | 'BLUE' | 'PURPLE' | 'BROWN' | 'BLACK';
  academy: Readonly<{ gymId: string | null; name: string | null }> | null;
  affiliation: string | null;
  phone: string | null;
  address: Readonly<Record<string, string | null>> | null;
}>;

export type AccountDto = Readonly<{
  email: string;
  firstName: string | null;
  lastName: string | null;
  competitorDetails: CompetitorDetailsDto | null;
  profileComplete: boolean;
  saved: boolean;
}>;
