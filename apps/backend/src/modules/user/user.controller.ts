import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Request,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Types } from "mongoose";
import { RolesEnum, Status } from "../../constant";
import { Roles } from "../../common/decorators/roles.decorator";
import { UserService } from "./user.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";

@ApiTags("Users")
@ApiBearerAuth("jwt")
@Controller("users")
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get("/profile")
  async getCurrentUser(@Request() req: any) {
    const requestUser = req.user;
    if (!requestUser?._id) {
      throw new BadRequestException("User not found");
    }

    const user = await this.userService.getUserCurrentUser(requestUser);
    return { data: user, message: "User fetched successfully" };
  }

  @Patch("/profile")
  async updateCurrentUser(
    @Request() req: any,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const requestUser = req.user;
    if (!requestUser?._id) {
      throw new BadRequestException("User not found");
    }

    const user = await this.userService.updateCurrentUser(
      requestUser,
      updateUserDto,
    );
    return { data: user, message: "User updated successfully" };
  }

  @Get("/admins")
  @Roles(RolesEnum.SUPER_ADMIN)
  async getPlatformAdmins() {
    const data = await this.userService.listPlatformAdmins();
    return { data, message: "Platform admins retrieved successfully" };
  }

  @Post("/admins")
  @Roles(RolesEnum.SUPER_ADMIN)
  async createPlatformAdmin(@Body() dto: CreateUserDto) {
    const data = await this.userService.createAdmin(dto);
    return { data, message: "Platform admin created successfully" };
  }

  @Patch("/admins/:id/status")
  @Roles(RolesEnum.SUPER_ADMIN)
  async updateAdminStatus(
    @Param("id") id: string,
    @Body("status") status: Status,
  ) {
    const data = await this.userService.updateAdminStatus(
      new Types.ObjectId(id),
      status,
    );
    return { data, message: "Platform admin status updated successfully" };
  }
}
