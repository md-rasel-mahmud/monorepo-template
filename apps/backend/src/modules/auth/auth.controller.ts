import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { Public } from "../../common";
import { APP_INFO } from "../../config";
import { RolesEnum } from "../../constant";
import { AuthService } from "./auth.service";
import { AuthDto, RegisterDto } from "./dto/auth.dto";

@ApiTags("Authentication")
@Controller("auth")
@UseGuards(ThrottlerGuard)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("/login")
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "User login" })
  @ApiBody({
    type: AuthDto,
    description: "Login credentials for user authentication",
  })
  @ApiResponse({
    status: 200,
    description: "Login successful, returns user data and token",
  })
  @ApiResponse({
    status: 401,
    description: "Invalid credentials",
  })
  async login(@Body() authDto: AuthDto) {
    const res = await this.authService.logIn(authDto);
    return { data: res, message: "Login success" };
  }

  @Post("/signup")
  @Public()
  @ApiOperation({ summary: "User registration" })
  @ApiBody({
    type: RegisterDto,
    description: "Registration details for creating a new user account",
  })
  @ApiResponse({
    status: 201,
    description: "User registration successful",
  })
  @ApiResponse({
    status: 400,
    description: "Invalid registration data",
  })
  async signup(@Body() createUserDto: RegisterDto) {
    if (createUserDto.role && createUserDto.role !== RolesEnum.USER) {
      throw new BadRequestException(
        "Self-registration is only allowed for standard users",
      );
    }

    const result = await this.authService.signup({
      ...createUserDto,
      role: RolesEnum.USER,
    });

    return {
      data: result,
      message: `Welcome to ${APP_INFO.appName}, Signup successful`,
    };
  }
}
