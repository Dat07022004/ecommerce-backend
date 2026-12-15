import { translateApiMessage } from '../shared/helpers/api-i18n';
import { UserRole } from '../shared/types/user.role.enum';

const user = {
  id: '019b76da-7900-7000-8000-000000000001',
  email: 'user@example.com',
  name: 'Nguyễn Văn A',
  image: null,
  emailVerified: true,
  role: UserRole.CUSTOMER,
  isAnonymous: false,
  phone: null,
  gender: null,
  createdAt: '2026-01-01T10:00:00.000Z',
  updatedAt: '2026-04-05T12:00:00.000Z',
};

const verificationError = {
  success: false,
  statusCode: 400,
  error: 'Bad Request',
  requestId: 'e1fb5083-8d83-46ce-939b-c4989dce3104',
  timestamp: '2026-04-05T12:00:00.000Z',
  path: '/api/v1/auth/verify-email?token=example-verification-token&email=user%40example.com',
};

export const ResEx = {
  auth: {
    verifyEmail: {
      success: true,
      message: 'Xác thực email thành công',
      user: null,
    },
    verifyEmailErrors: {
      invalidToken: {
        summary: 'Token không hợp lệ',
        value: {
          ...verificationError,
          message: translateApiMessage('errors.auth.verificationFailed'),
        },
      },
      expiredToken: {
        summary: 'Token đã hết hạn',
        value: {
          ...verificationError,
          message: translateApiMessage('errors.auth.tokenExpired'),
        },
      },
      emailMismatch: {
        summary: 'Email không khớp với token',
        value: {
          ...verificationError,
          message: translateApiMessage('errors.auth.emailMismatch'),
        },
      },
    },

    me: {
      success: true,
      authenticated: true,
      user,
    },
    meUnauthenticated: {
      success: false,
      authenticated: false,
      message: 'Not authenticated',
      user: null,
    },

    session: {
      success: true,
      authenticated: true,
      session: {
        token: 'sess_xxx',
        expiresAt: '2027-04-05T12:00:00.000Z',
      },
      user,
    },
    sessionUnauthenticated: {
      success: false,
      authenticated: false,
    },

    check: {
      authenticated: true,
      user,
    },
    checkUnauthenticated: {
      authenticated: false,
      user: null,
    },
  },
};
