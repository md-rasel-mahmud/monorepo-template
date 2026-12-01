import { ExtractJwt, Strategy } from "passport-jwt";
import { PassportStrategy } from "@nestjs/passport";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { UserService } from "../user/user.service";
import { IAuthUser } from "../../common";
import { appConfig } from "../../config";
import { Status } from "../../constant";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly userService: UserService) {
    const config = appConfig();
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.jwt_secret,
    });
  }

  async validate(payload: IAuthUser): Promise<IAuthUser> {
    const user = await this.userService.getUserById(payload._id);

    if (!user) {
      throw new UnauthorizedException();
    }

    if (user.status === Status.BANNED) {
      throw new UnauthorizedException("Your account has been banned.");
    }

    if (user.status === Status.INACTIVE) {
      throw new UnauthorizedException("Your account is currently inactive.");
    }

    return {
      _id: user._id,
      role: user.role,
      name: user.name,
      phone: user.phone,
      email: user.email,
    };
  }
}
