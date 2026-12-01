import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { IAuthUser } from "../interfaces/auth-user.interface";

export const AuthUser = createParamDecorator(
  (_data, ctx: ExecutionContext): IAuthUser => {
    const req = ctx.switchToHttp().getRequest();
    return {
      _id: req.user._id,
      role: req.user.role,
      name: req.user.name,
      phone: req.user.phone,
      email: req.user.email,
      permissions: req.user.permissions,
    };
  },
);
