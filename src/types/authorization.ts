export enum AuthorizationStatus {
  Unknown = 'UNKNOWN',
  Authorized = 'AUTHORIZED',
  NotAuthorized = 'NOT_AUTHORIZED',
}

export type AuthInfo = {
  token: string;
  email: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};
