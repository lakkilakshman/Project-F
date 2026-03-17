/**
 * Unit tests for handleNotificationResponse (App.tsx)
 * Validates: Requirements 14.6
 */

jest.mock('expo-notifications', () => ({}));
jest.mock('expo-status-bar', () => ({}));
jest.mock('react-native-safe-area-context', () => ({}));
jest.mock('react-native-gesture-handler', () => ({}));
jest.mock('@react-navigation/native', () => ({}));
jest.mock('@react-navigation/stack', () => ({}));
jest.mock('@react-navigation/bottom-tabs', () => ({}));
jest.mock('../../stores/authStore', () => ({ useAuthStore: jest.fn() }));
jest.mock('../../stores/notificationStore', () => ({ useNotificationStore: jest.fn() }));
jest.mock('../../services/NotificationService', () => ({}));
jest.mock('../../../src/navigation/RootNavigator', () => ({}));

import { handleNotificationResponse } from '../../../App';

function makeResponse(type: string, extra: Record<string, string> = {}): any {
  return {
    notification: {
      request: {
        content: {
          data: { type, ...extra },
        },
      },
    },
  };
}

describe('handleNotificationResponse', () => {
  it('PARCEL_ACCEPTED → navigates to ParcelTracking with parcelId', () => {
    const navigate = jest.fn();
    handleNotificationResponse(makeResponse('PARCEL_ACCEPTED', { parcelId: 'p1' }), navigate);
    expect(navigate).toHaveBeenCalledWith('ParcelTracking', { parcelId: 'p1' });
  });

  it('PARCEL_AT_DROP_AGENT → navigates to IncomingParcel with parcelId', () => {
    const navigate = jest.fn();
    handleNotificationResponse(makeResponse('PARCEL_AT_DROP_AGENT', { parcelId: 'p2' }), navigate);
    expect(navigate).toHaveBeenCalledWith('IncomingParcel', { parcelId: 'p2' });
  });

  it('TASK_ASSIGNED → navigates to TaskDetail with taskId and parcelId', () => {
    const navigate = jest.fn();
    handleNotificationResponse(makeResponse('TASK_ASSIGNED', { taskId: 't1', parcelId: 'p3' }), navigate);
    expect(navigate).toHaveBeenCalledWith('TaskDetail', { taskId: 't1', parcelId: 'p3' });
  });

  it('PARCEL_MATCHED → navigates to ParcelTracking with parcelId', () => {
    const navigate = jest.fn();
    handleNotificationResponse(makeResponse('PARCEL_MATCHED', { parcelId: 'p4' }), navigate);
    expect(navigate).toHaveBeenCalledWith('ParcelTracking', { parcelId: 'p4' });
  });

  it('unknown type → does not call navigate', () => {
    const navigate = jest.fn();
    handleNotificationResponse(makeResponse('UNKNOWN_TYPE', { parcelId: 'p5' }), navigate);
    expect(navigate).not.toHaveBeenCalled();
  });
});
