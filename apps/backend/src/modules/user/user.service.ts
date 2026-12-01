import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { ClientSession, Model, Types } from "mongoose";
import { RolesEnum, Status, collectionsName } from "../../constant";
import { AppConfigType } from "../../config/app.config";
import { User } from "./schema/user.schema";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";

interface RequestedUserType {
  _id?: Types.ObjectId;
  role?: RolesEnum;
  phone?: string;
}

@Injectable()
export class UserService {
  constructor(
    @InjectModel(collectionsName.user)
    private readonly userModel: Model<User>,
    private readonly configService: ConfigService<AppConfigType>,
    private readonly jwtService: JwtService,
  ) {}

  async generateJwtToken(payload: Record<string, any>) {
    return this.jwtService.sign(payload, {
      secret: this.configService.get<string>("jwt_secret"),
      expiresIn: `${this.configService.get<number>(
        "access_token_expiration_days",
      ) || 15}d`,
    });
  }

  async create(
    createUserDto: CreateUserDto,
    session?: ClientSession,
  ): Promise<User> {
    const user = new this.userModel(createUserDto);
    return user.save({ session });
  }

  async createUserAndRole(
    createUserDto: CreateUserDto,
    session?: ClientSession,
  ): Promise<User> {
    const phone = createUserDto.phone?.trim();
    const existingUser = await this.userModel.findOne({ phone });

    if (existingUser) {
      throw new BadRequestException(
        "A user with this phone number already exists",
      );
    }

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

  async listPlatformAdmins(): Promise<User[]> {
    return this.userModel
      .find({ role: { $in: [RolesEnum.ADMIN, RolesEnum.SUPER_ADMIN] } })
      .select("-password")
      .sort({ createdAt: -1 });
  }

  async updateAdminStatus(
    adminId: Types.ObjectId,
    status: Status,
  ): Promise<User> {
    const admin = await this.userModel.findById(adminId);
    if (!admin) {
      throw new BadRequestException("Admin account not found");
    }
    if (admin.role === RolesEnum.SUPER_ADMIN) {
      throw new BadRequestException("Super Admin status cannot be altered");
    }
    admin.status = status;
    admin.isActive = status === Status.ACTIVE;
    return admin.save();
  }

  async getUserCurrentUser(
    requestUser: RequestedUserType,
  ): Promise<{ user: User }> {
    const user = await this.userModel
      .findById(requestUser._id)
      .select("-password");
    if (!user) {
      throw new BadRequestException("User not found");
    }
    return { user };
  }

  async getAllUser(query: { role?: RolesEnum }): Promise<User[]> {
    const filter = { role: { $ne: RolesEnum.SUPER_ADMIN }, ...query };
    return this.userModel.find(filter).select("-password");
  }

  async createAdmin(createUserDto: CreateUserDto): Promise<User> {
    const admin = new this.userModel({
      ...createUserDto,
      role: RolesEnum.ADMIN,
    });
    const saved = await admin.save();
    saved.password = undefined;
    return saved;
  }

  async updateCurrentUser(
    requestUser: RequestedUserType,
    updateUserDto: UpdateUserDto,
  ): Promise<{ user: User }> {
    const user = await this.userModel.findById(requestUser._id);
    if (!user) {
      throw new BadRequestException("User not found");
    }

    if (updateUserDto.name !== undefined) user.name = updateUserDto.name;
    if (updateUserDto.email !== undefined) user.email = updateUserDto.email;
    if (updateUserDto.gender !== undefined) user.gender = updateUserDto.gender;
    if (updateUserDto.address !== undefined) user.address = updateUserDto.address;
    if (updateUserDto.avatar !== undefined) user.avatar = updateUserDto.avatar;
    if (updateUserDto.password) user.password = updateUserDto.password;

    const updated = await user.save();
    updated.password = undefined;
    return { user: updated };
  }

  async updateUserById(
    userId: Types.ObjectId,
    updateUserDto: UpdateUserDto,
    session?: ClientSession,
  ): Promise<User | null> {
    return this.userModel
      .findByIdAndUpdate(userId, updateUserDto, { new: true })
      .session(session || null)
      .select("-password");
  }

  async deleteUser(userId: Types.ObjectId): Promise<User | null> {
    return this.userModel.findByIdAndDelete(userId);
  }
}
