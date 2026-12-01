import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { RolesEnum, Status } from "../../constant";
import { Roles } from "../../common/decorators/roles.decorator";
import { UserService } from "./user.service";
import { CreateUserDto } from "./dto/create-user.dto";
import {
  ChangePasswordDto,
  UpdateProfileDto,
  UpdateUserDto,
  UpdateUserStatusDto,
} from "./dto/update-user.dto";

@ApiTags("Users")
@ApiBearerAuth("jwt")
@Controller("users")
export class UserController {
  constructor(private readonly userService: UserService) {}

  // ==================== Own Profile & Password (All Roles) ====================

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
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    const requestUser = req.user;
    if (!requestUser?._id) {
      throw new BadRequestException("User not found");
    }

    const user = await this.userService.updateCurrentUser(
      requestUser,
      updateProfileDto,
    );
    return { data: user, message: "Profile updated successfully" };
  }

  @Patch("/profile/password")
  async changeCurrentUserPassword(
    @Request() req: any,
    @Body() dto: ChangePasswordDto,
  ) {
    const requestUser = req.user;
    if (!requestUser?._id) {
      throw new BadRequestException("User not found");
    }

    const data = await this.userService.changeCurrentUserPassword(
      requestUser,
      dto,
    );
    return { data, message: "Password changed successfully" };
  }

  // ==================== SUPER_ADMIN: Admin Management ====================

  @Get("/admins")
  @Roles(RolesEnum.SUPER_ADMIN)
  async getPlatformAdmins(
    @Query("search") search?: string,
    @Query("status") status?: Status,
    @Query("page") page?: string,
    @Query("limit") limit?: string,
    @Query("sortBy") sortBy?: string,
    @Query("sortOrder") sortOrder?: string,
  ) {
    const data = await this.userService.listPlatformAdmins({
      search,
      status,
      page,
      limit,
      sortBy,
      sortOrder,
    });
    return { data, message: "Admins retrieved successfully" };
  }

  @Post("/admins")
  @Roles(RolesEnum.SUPER_ADMIN)
  async createPlatformAdmin(@Body() dto: CreateUserDto) {
    const data = await this.userService.createAdmin(dto);
    return { data, message: "Admin created successfully" };
  }

  @Patch("/admins/:id")
  @Roles(RolesEnum.SUPER_ADMIN)
  async updatePlatformAdmin(
    @Param("id") id: string,
    @Body() dto: UpdateUserDto,
  ) {
    const data = await this.userService.updateAdmin(id, dto);
    return { data, message: "Admin updated successfully" };
  }

  @Patch("/admins/:id/status")
  @Roles(RolesEnum.SUPER_ADMIN)
  async updateAdminStatus(
    @Param("id") id: string,
    @Body() dto: UpdateUserStatusDto,
  ) {
    const data = await this.userService.updateAdminStatus(id, dto.status);
    return { data, message: "Admin status updated successfully" };
  }

  @Delete("/admins/:id")
  @Roles(RolesEnum.SUPER_ADMIN)
  async deletePlatformAdmin(@Param("id") id: string) {
    const data = await this.userService.deleteAdmin(id);
    return { data, message: "Admin deleted successfully" };
  }

  // ==================== SUPER_ADMIN & ADMIN: User Management ====================

  @Get()
  @Roles(RolesEnum.SUPER_ADMIN, RolesEnum.ADMIN)
  async getUsers(
    @Query("search") search?: string,
    @Query("status") status?: Status,
    @Query("page") page?: string,
    @Query("limit") limit?: string,
    @Query("sortBy") sortBy?: string,
    @Query("sortOrder") sortOrder?: string,
  ) {
    const data = await this.userService.listUsers({
      search,
      status,
      page,
      limit,
      sortBy,
      sortOrder,
    });
    return { data, message: "Users retrieved successfully" };
  }

  @Post()
  @Roles(RolesEnum.SUPER_ADMIN, RolesEnum.ADMIN)
  async createUser(@Body() dto: CreateUserDto) {
    const data = await this.userService.createManagedUser(dto);
    return { data, message: "User created successfully" };
  }

  @Patch("/:id")
  @Roles(RolesEnum.SUPER_ADMIN, RolesEnum.ADMIN)
  async updateUser(@Param("id") id: string, @Body() dto: UpdateUserDto) {
    const data = await this.userService.updateManagedUser(id, dto);
    return { data, message: "User updated successfully" };
  }

  @Patch("/:id/status")
  @Roles(RolesEnum.SUPER_ADMIN, RolesEnum.ADMIN)
  async updateUserStatus(
    @Param("id") id: string,
    @Body() dto: UpdateUserStatusDto,
  ) {
    const data = await this.userService.updateManagedUserStatus(id, dto.status);
    return { data, message: "User status updated successfully" };
  }

  @Delete("/:id")
  @Roles(RolesEnum.SUPER_ADMIN, RolesEnum.ADMIN)
  async deleteUser(@Param("id") id: string) {
    const data = await this.userService.deleteManagedUser(id);
    return { data, message: "User deleted successfully" };
  }
}
