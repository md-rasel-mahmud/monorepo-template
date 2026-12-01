import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { compare } from "bcrypt";
import { ClientSession, FilterQuery, Model, Types } from "mongoose";
import { RolesEnum, Status, collectionsName } from "../../constant";
import { AppConfigType } from "../../config/app.config";
import { User } from "./schema/user.schema";
import { CreateUserDto } from "./dto/create-user.dto";
import {
  ChangePasswordDto,
  UpdateProfileDto,
  UpdateUserDto,
} from "./dto/update-user.dto";

interface RequestedUserType {
  _id?: Types.ObjectId;
  role?: RolesEnum;
  phone?: string;
}

interface ListUsersQuery {
  search?: string;
  status?: Status;
  page?: number | string;
  limit?: number | string;
  sortBy?: string;
  sortOrder?: "asc" | "desc" | string;
}

export interface PaginatedUsersResponse {
  items: User[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  stats: {
    total: number;
    active: number;
    inactive: number;
    banned: number;
  };
}

const ALLOWED_SORT_FIELDS = new Set([
  "name",
  "phone",
  "email",
  "status",
  "createdAt",
]);

@Injectable()
export class UserService {
  constructor(
    @InjectModel(collectionsName.user)
    private readonly userModel: Model<User>,
    private readonly configService: ConfigService<AppConfigType>,
    private readonly jwtService: JwtService,
  ) {}

  private parseObjectId(id: string, label = "User"): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`Invalid ${label.toLowerCase()} ID`);
    }
    return new Types.ObjectId(id);
  }

  private normalizeEmail(email?: string): string | undefined {
    const trimmed = email?.trim().toLowerCase();
    return trimmed ? trimmed : undefined;
  }

  private async ensureUniqueContact(
    phone?: string,
    email?: string,
    excludeId?: Types.ObjectId,
  ) {
    const normalizedPhone = phone?.trim();
    const normalizedEmail = this.normalizeEmail(email);

    if (normalizedPhone) {
      const phoneFilter: FilterQuery<User> = { phone: normalizedPhone };
      if (excludeId) phoneFilter._id = { $ne: excludeId };
      const existingPhone = await this.userModel.exists(phoneFilter);
      if (existingPhone) {
        throw new BadRequestException(
          "A user with this phone number already exists",
        );
      }
    }

    if (normalizedEmail) {
      const emailFilter: FilterQuery<User> = { email: normalizedEmail };
      if (excludeId) emailFilter._id = { $ne: excludeId };
      const existingEmail = await this.userModel.exists(emailFilter);
      if (existingEmail) {
        throw new BadRequestException("A user with this email already exists");
      }
    }
  }

  private buildListFilter(
    role: RolesEnum,
    query?: ListUsersQuery,
  ): FilterQuery<User> {
    const filter: FilterQuery<User> = { role };

    if (query?.status && Object.values(Status).includes(query.status)) {
      filter.status = query.status;
    }

    const search = query?.search?.trim();
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: regex }, { phone: regex }, { email: regex }];
    }

    return filter;
  }

  async generateJwtToken(payload: Record<string, any>) {
    return this.jwtService.sign(payload, {
      secret: this.configService.get<string>("jwt_secret"),
      expiresIn: `${
        this.configService.get<number>("access_token_expiration_days") || 15
      }d`,
    });
  }

  async create(
    createUserDto: CreateUserDto,
    session?: ClientSession,
  ): Promise<User> {
    const user = new this.userModel({
      ...createUserDto,
      phone: createUserDto.phone?.trim(),
      email: this.normalizeEmail(createUserDto.email),
      status: createUserDto.status || Status.ACTIVE,
    });
    return user.save({ session });
  }

  async createUserAndRole(
    createUserDto: CreateUserDto,
    session?: ClientSession,
  ): Promise<User> {
    await this.ensureUniqueContact(createUserDto.phone, createUserDto.email);

    const user = await this.create(createUserDto, session);
    user.password = undefined;
    return user;
  }

  async getUserById(userId: Types.ObjectId): Promise<User | null> {
    return this.userModel.findById(userId).select("-password");
  }

  async getUserByMobile(phone: string): Promise<User | null> {
    return this.userModel.findOne({ phone: phone?.trim() });
  }

  async getUserCurrentUser(
    requestUser: RequestedUserType,
  ): Promise<{ user: User }> {
    const user = await this.userModel
      .findById(requestUser._id)
      .select("-password");
    if (!user) {
      throw new NotFoundException("User not found");
    }
    return { user };
  }

  async updateCurrentUser(
    requestUser: RequestedUserType,
    updateProfileDto: UpdateProfileDto,
  ): Promise<{ user: User }> {
    const user = await this.userModel.findById(requestUser._id);
    if (!user) {
      throw new NotFoundException("User not found");
    }

    if (updateProfileDto.email !== undefined) {
      const normalizedEmail = this.normalizeEmail(updateProfileDto.email);
      await this.ensureUniqueContact(undefined, normalizedEmail, user._id);
      user.email = normalizedEmail;
    }

    if (updateProfileDto.name !== undefined) {
      user.name = updateProfileDto.name.trim();
    }
    if (updateProfileDto.gender !== undefined) {
      user.gender = updateProfileDto.gender;
    }
    if (updateProfileDto.address !== undefined) {
      user.address = updateProfileDto.address.trim();
    }
    if (updateProfileDto.avatar !== undefined) {
      user.avatar = updateProfileDto.avatar;
    }

    const updated = await user.save();
    updated.password = undefined;
    return { user: updated };
  }

  async changeCurrentUserPassword(
    requestUser: RequestedUserType,
    dto: ChangePasswordDto,
  ): Promise<{ changed: boolean }> {
    const user = await this.userModel.findById(requestUser._id);
    if (!user) {
      throw new NotFoundException("User not found");
    }

    const isMatch = await compare(dto.currentPassword, user.password);
    if (!isMatch) {
      throw new BadRequestException("Current password is incorrect");
    }

    user.password = dto.newPassword;
    await user.save();
    return { changed: true };
  }

  private async listByRolePaginated(
    role: RolesEnum,
    query?: ListUsersQuery,
  ): Promise<PaginatedUsersResponse> {
    const page = Math.max(1, Number(query?.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query?.limit) || 10));
    const skip = (page - 1) * limit;

    const sortField =
      query?.sortBy && ALLOWED_SORT_FIELDS.has(query.sortBy)
        ? query.sortBy
        : "createdAt";
    const sortDirection: 1 | -1 =
      String(query?.sortOrder).toLowerCase() === "asc" ? 1 : -1;

    const filter = this.buildListFilter(role, query);

    const [items, total, totalRoleCount, activeCount, inactiveCount, bannedCount] =
      await Promise.all([
        this.userModel
          .find(filter)
          .select("-password")
          .sort({ [sortField]: sortDirection })
          .skip(skip)
          .limit(limit),
        this.userModel.countDocuments(filter),
        this.userModel.countDocuments({ role }),
        this.userModel.countDocuments({ role, status: Status.ACTIVE }),
        this.userModel.countDocuments({ role, status: Status.INACTIVE }),
        this.userModel.countDocuments({ role, status: Status.BANNED }),
      ]);

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      stats: {
        total: totalRoleCount,
        active: activeCount,
        inactive: inactiveCount,
        banned: bannedCount,
      },
    };
  }

  // ==================== SUPER_ADMIN: Admin CRUD & Status ====================

  async listPlatformAdmins(
    query?: ListUsersQuery,
  ): Promise<PaginatedUsersResponse> {
    return this.listByRolePaginated(RolesEnum.ADMIN, query);
  }

  async createAdmin(createUserDto: CreateUserDto): Promise<User> {
    await this.ensureUniqueContact(createUserDto.phone, createUserDto.email);

    const admin = new this.userModel({
      ...createUserDto,
      phone: createUserDto.phone.trim(),
      email: this.normalizeEmail(createUserDto.email),
      role: RolesEnum.ADMIN,
      status: createUserDto.status || Status.ACTIVE,
    });
    const saved = await admin.save();
    saved.password = undefined;
    return saved;
  }

  async updateAdmin(id: string, dto: UpdateUserDto): Promise<User> {
    const adminId = this.parseObjectId(id, "Admin");
    const admin = await this.userModel.findById(adminId);
    if (!admin) {
      throw new NotFoundException("Admin account not found");
    }
    if (admin.role !== RolesEnum.ADMIN) {
      throw new ForbiddenException("Only Admin accounts can be updated here");
    }

    await this.ensureUniqueContact(dto.phone, dto.email, admin._id);

    if (dto.name !== undefined) admin.name = dto.name.trim();
    if (dto.phone !== undefined) admin.phone = dto.phone.trim();
    if (dto.email !== undefined) admin.email = this.normalizeEmail(dto.email);
    if (dto.gender !== undefined) admin.gender = dto.gender;
    if (dto.address !== undefined) admin.address = dto.address.trim();
    if (dto.avatar !== undefined) admin.avatar = dto.avatar;
    if (dto.status !== undefined) admin.status = dto.status;
    if (dto.password) admin.password = dto.password;

    const saved = await admin.save();
    saved.password = undefined;
    return saved;
  }

  async updateAdminStatus(id: string, status: Status): Promise<User> {
    const adminId = this.parseObjectId(id, "Admin");
    const admin = await this.userModel.findById(adminId);
    if (!admin) {
      throw new NotFoundException("Admin account not found");
    }
    if (admin.role !== RolesEnum.ADMIN) {
      throw new ForbiddenException("Only Admin status can be altered here");
    }

    admin.status = status;
    const saved = await admin.save();
    saved.password = undefined;
    return saved;
  }

  async deleteAdmin(id: string): Promise<User> {
    const adminId = this.parseObjectId(id, "Admin");
    const admin = await this.userModel.findById(adminId);
    if (!admin) {
      throw new NotFoundException("Admin account not found");
    }
    if (admin.role !== RolesEnum.ADMIN) {
      throw new ForbiddenException("Only Admin accounts can be deleted here");
    }

    await this.userModel.findByIdAndDelete(adminId);
    admin.password = undefined;
    return admin;
  }

  // ==================== SUPER_ADMIN & ADMIN: User CRUD & Status ====================

  async listUsers(query?: ListUsersQuery): Promise<PaginatedUsersResponse> {
    return this.listByRolePaginated(RolesEnum.USER, query);
  }

  async createManagedUser(createUserDto: CreateUserDto): Promise<User> {
    if (createUserDto.role && createUserDto.role !== RolesEnum.USER) {
      throw new ForbiddenException(
        "Only standard users can be created through user management",
      );
    }

    await this.ensureUniqueContact(createUserDto.phone, createUserDto.email);

    const user = new this.userModel({
      ...createUserDto,
      phone: createUserDto.phone.trim(),
      email: this.normalizeEmail(createUserDto.email),
      role: RolesEnum.USER,
      status: createUserDto.status || Status.ACTIVE,
    });

    const saved = await user.save();
    saved.password = undefined;
    return saved;
  }

  async updateManagedUser(id: string, dto: UpdateUserDto): Promise<User> {
    const userId = this.parseObjectId(id, "User");
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    if (user.role !== RolesEnum.USER) {
      throw new ForbiddenException(
        "Only standard user accounts can be updated here",
      );
    }

    await this.ensureUniqueContact(dto.phone, dto.email, user._id);

    if (dto.name !== undefined) user.name = dto.name.trim();
    if (dto.phone !== undefined) user.phone = dto.phone.trim();
    if (dto.email !== undefined) user.email = this.normalizeEmail(dto.email);
    if (dto.gender !== undefined) user.gender = dto.gender;
    if (dto.address !== undefined) user.address = dto.address.trim();
    if (dto.avatar !== undefined) user.avatar = dto.avatar;
    if (dto.status !== undefined) user.status = dto.status;
    if (dto.password) user.password = dto.password;

    const saved = await user.save();
    saved.password = undefined;
    return saved;
  }

  async updateManagedUserStatus(id: string, status: Status): Promise<User> {
    const userId = this.parseObjectId(id, "User");
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    if (user.role !== RolesEnum.USER) {
      throw new ForbiddenException(
        "Only standard user status can be altered here",
      );
    }

    user.status = status;
    const saved = await user.save();
    saved.password = undefined;
    return saved;
  }

  async deleteManagedUser(id: string): Promise<User> {
    const userId = this.parseObjectId(id, "User");
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    if (user.role !== RolesEnum.USER) {
      throw new ForbiddenException(
        "Only standard user accounts can be deleted here",
      );
    }

    await this.userModel.findByIdAndDelete(userId);
    user.password = undefined;
    return user;
  }
}
