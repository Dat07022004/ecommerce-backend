import {
  applyDecorators,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Query,
  Req,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCookieAuth,
  ApiExtraModels,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiSecurity,
  ApiTags,
  ApiTooManyRequestsResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';
import { SESSION_COOKIE_NAMES } from '../../shared/utils/request-session.utils';
import { ResEx } from '../../swagger/response-examples';
import { UserResponseDto } from '../user/dto/user-response.dto';
import { User } from '../user/entities/user.entity';
import { UserService } from '../user/user.service';
import { AuthService } from './auth.service';
import { SessionAuthService } from './session-auth/session-auth.service';

const trueFlag = { type: 'boolean' as const, enum: [true] };
const falseFlag = { type: 'boolean' as const, enum: [false] };
const nullUser = { type: 'object' as const, nullable: true, enum: [null] };
const userSchema = { $ref: getSchemaPath(UserResponseDto) };

const apiErrorSchema = {
  type: 'object' as const,
  required: [
    'success',
    'statusCode',
    'message',
    'error',
    'requestId',
    'timestamp',
    'path',
  ],
  properties: {
    success: falseFlag,
    statusCode: { type: 'integer' as const },
    message: { type: 'string' as const },
    error: { type: 'string' as const },
    requestId: { type: 'string' as const },
    timestamp: { type: 'string' as const, format: 'date-time' },
    path: { type: 'string' as const },
  },
};

function ApiOptionalSessionAuth() {
  return applyDecorators(
    ApiBearerAuth(),
    ...SESSION_COOKIE_NAMES.map((name) => ApiCookieAuth(name)),
    ApiSecurity({}),
  );
}

@ApiTags('Xác thực (Auth)')
@ApiExtraModels(UserResponseDto)
@ApiTooManyRequestsResponse({
  description: 'Đã vượt quá giới hạn số lần gọi API.',
  schema: apiErrorSchema,
})
@ApiInternalServerErrorResponse({
  description: 'Lỗi máy chủ.',
  schema: apiErrorSchema,
})
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
    private readonly sessionAuth: SessionAuthService,
  ) {}

  private mapUserResponse(user: User) {
    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });
  }

  private async sessionFromRequest(req: { headers: any }) {
    const ctx = await this.sessionAuth.resolveSessionContext(req.headers);

    if (!ctx) return null;

    return {
      user: this.mapUserResponse(ctx.user),
      session: {
        token: ctx.session.token,
        expiresAt: ctx.session.expiresAt,
      },
    };
  }

  @Get('verify-email')
  @ApiOperation({
    summary: 'Kiểm tra token xác minh email',
    operationId: 'auth_verify_email',
  })
  @ApiQuery({
    name: 'token',
    required: true,
    description: 'Token trong liên kết xác minh email.',
    schema: { type: 'string', example: 'example-verification-token' },
  })
  @ApiQuery({
    name: 'email',
    required: true,
    description: 'Địa chỉ email gắn với token xác minh.',
    schema: { type: 'string', format: 'email', example: 'user@example.com' },
  })
  @ApiOkResponse({
    description: 'Token còn hiệu lực và khớp với email.',
    schema: {
      type: 'object',
      required: ['success', 'message', 'user'],
      properties: {
        success: trueFlag,
        message: { type: 'string' },
        user: nullUser,
      },
    },
    example: ResEx.auth.verifyEmail,
  })
  @ApiBadRequestResponse({
    description: 'Token không hợp lệ, hết hạn hoặc không khớp với email.',
    schema: apiErrorSchema,
    examples: ResEx.auth.verifyEmailErrors,
  })
  async verifyEmail(
    @Query('token') token: string,
    @Query('email') email: string,
  ) {
    return this.authService.verifyEmailCustom(token, email);
  }

  @Get('me')
  @ApiOperation({
    summary: 'Lấy thông tin người dùng hiện tại',
    operationId: 'auth_get_me',
  })
  @ApiOptionalSessionAuth()
  @ApiOkResponse({
    description:
      'Thông tin người dùng khi có phiên hợp lệ, hoặc trạng thái chưa xác thực.',
    schema: {
      oneOf: [
        {
          type: 'object',
          required: ['success', 'authenticated', 'user'],
          properties: {
            success: trueFlag,
            authenticated: trueFlag,
            user: userSchema,
          },
        },
        {
          type: 'object',
          required: ['success', 'authenticated', 'message', 'user'],
          properties: {
            success: falseFlag,
            authenticated: falseFlag,
            message: { type: 'string' },
            user: nullUser,
          },
        },
      ],
    },
    examples: {
      authenticated: { summary: 'Có phiên hợp lệ', value: ResEx.auth.me },
      unauthenticated: {
        summary: 'Chưa xác thực',
        value: ResEx.auth.meUnauthenticated,
      },
    },
  })
  async getCurrentUser(@Req() req: any) {
    const session = await this.sessionFromRequest(req);

    if (!session?.user) {
      return {
        success: false,
        authenticated: false,
        message: 'Not authenticated',
        user: null,
      };
    }

    const fullUser = await this.userService.getUser(session.user.id);

    return {
      success: true,
      authenticated: true,
      user: fullUser ? this.mapUserResponse(fullUser) : session.user,
    };
  }

  @Get('session')
  @ApiOperation({
    summary: 'Lấy phiên đăng nhập hiện tại',
    operationId: 'auth_get_session',
  })
  @ApiOptionalSessionAuth()
  @ApiOkResponse({
    description:
      'Thông tin phiên hợp lệ và người dùng, hoặc trạng thái chưa xác thực.',
    schema: {
      oneOf: [
        {
          type: 'object',
          required: ['success', 'authenticated', 'session', 'user'],
          properties: {
            success: trueFlag,
            authenticated: trueFlag,
            session: {
              type: 'object',
              required: ['token', 'expiresAt'],
              properties: {
                token: { type: 'string' },
                expiresAt: { type: 'string', format: 'date-time' },
              },
            },
            user: userSchema,
          },
        },
        {
          type: 'object',
          required: ['success', 'authenticated'],
          properties: { success: falseFlag, authenticated: falseFlag },
        },
      ],
    },
    examples: {
      authenticated: { summary: 'Có phiên hợp lệ', value: ResEx.auth.session },
      unauthenticated: {
        summary: 'Chưa xác thực',
        value: ResEx.auth.sessionUnauthenticated,
      },
    },
  })
  async getSession(@Req() req: any) {
    const session = await this.sessionFromRequest(req);

    if (!session?.session) {
      return {
        success: false,
        authenticated: false,
      };
    }

    return {
      success: true,
      authenticated: true,
      session: {
        token: session.session.token,
        expiresAt: session.session.expiresAt,
      },
      user: session.user,
    };
  }

  @Get('check')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Kiểm tra trạng thái xác thực',
    operationId: 'auth_check',
  })
  @ApiOptionalSessionAuth()
  @ApiOkResponse({
    description:
      'Trạng thái xác thực và thông tin người dùng nếu có phiên hợp lệ.',
    schema: {
      oneOf: [
        {
          type: 'object',
          required: ['authenticated', 'user'],
          properties: { authenticated: trueFlag, user: userSchema },
        },
        {
          type: 'object',
          required: ['authenticated', 'user'],
          properties: { authenticated: falseFlag, user: nullUser },
        },
      ],
    },
    examples: {
      authenticated: { summary: 'Có phiên hợp lệ', value: ResEx.auth.check },
      unauthenticated: {
        summary: 'Chưa xác thực',
        value: ResEx.auth.checkUnauthenticated,
      },
    },
  })
  async checkAuth(@Req() req: any) {
    const session = await this.sessionFromRequest(req);

    if (!session?.user) {
      return {
        authenticated: false,
        user: null,
      };
    }

    return {
      authenticated: true,
      user: session.user,
    };
  }
}
