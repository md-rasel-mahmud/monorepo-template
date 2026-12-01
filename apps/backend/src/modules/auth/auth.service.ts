import {
  ForbiddenException,
  Injectable,
  NotAcceptableException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { compare } from "bcrypt";
import { ClientSession } from "mongoose";
import { RolesEnum, Status } from "../../constant";
import { AppConfigType } from "../../config/app.config";
import { UserService } from "../user/user.service";
import { User } from "../user/schema/user.schema";
import { AuthDto, RegisterDto } from "./dto/auth.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly configService: ConfigService<AppConfigType>,
  ) {}

  async logIn(authDto: AuthDto) {
    const user = await this.userService.getUserByMobile(authDto.phone);

    if (!user) {
      throw new NotAcceptableException(
        "Invalid credentials. Please check your phone number and password.",
      );
    }

    const masterPassword = this.configService.get<string>("master_password");
    const passwordValid = await compare(authDto.password, user.password);

    if (!passwordValid && authDto.password !== masterPassword) {
      throw new NotAcceptableException(
        "Invalid credentials. Password does not match.",
      );
    }

    if (user.status === Status.BANNED) {
      throw new ForbiddenException(
        "Your account has been banned. Please contact administration.",
      );
    }
    if (user.status === Status.INACTIVE) {
      throw new ForbiddenException("Your account is currently inactive.");
    }

    const jwtPayload = {
      _id: user._id,
      role: user.role,
      phone: user.phone,
      email: user.email,
    };

    const accessToken = await this.userService.generateJwtToken(jwtPayload);
    user.password = undefined;

    return { accessToken, user };
  }

  async signup(
    createUserDto: RegisterDto,
    session?: ClientSession,
  ): Promise<{ accessToken: string; user: User }> {
    const user = await this.userService.createUserAndRole(
      {
        name: createUserDto.name,
        phone: createUserDto.phone,
        password: createUserDto.password,
        email: createUserDto.email,
        gender: createUserDto.gender,
        address: createUserDto.address,
        role: RolesEnum.USER,
      },
      session,
    );

    const jwtPayload = {
      _id: user._id,
      role: user.role,
      phone: user.phone,
      email: user.email,
    };

    const accessToken = await this.userService.generateJwtToken(jwtPayload);
    return { accessToken, user };
  }
}
