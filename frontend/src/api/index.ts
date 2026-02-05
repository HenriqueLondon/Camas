export { apiGet, apiPost, apiPut, apiPatch, apiDelete } from './apiClient';

export * as roomApi from './roomApi';
export * as bedApi from './bedApi';
export * as allocationApi from './allocationApi';
export * as paymentApi from './paymentApi';
export * as receptionApi from './receptionApi';
export * as userApi from './userApi';
export * as studentApi from './studentApi';

export type { CreateAllocationRequest } from './allocationApi';
export type { CreatePaymentRequest } from './paymentApi';
export type { CreateReceptionRequest } from './receptionApi';
export type { ApiUser, CreateUserRequest, UpdateUserRequest } from './userApi';
