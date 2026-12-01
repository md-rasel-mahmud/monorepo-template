import { ExtractJwt, Strategy } from "passport-jwt";
import { PassportStrategy } from "@nestjs/passport";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { UserService } from "../user/user.service";
import { IAuthUser } from "../../common";
import { appConfig } from "../../config";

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

    return {
      _id: user._id,
      role: user.role,
      name: user.name,
      phone: user.phone,
      email: user.email,
    };
  }
}
