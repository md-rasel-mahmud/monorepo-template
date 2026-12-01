import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User } from "../modules/user/schema/user.schema";
import { RolesEnum, collectionsName } from "../constant";

@Injectable()
export class DatabaseSeederService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseSeederService.name);

  constructor(
    @InjectModel(collectionsName.user)
    private readonly userModel: Model<User>,
  ) {}

  async onModuleInit() {
    await this.seedAdmins();
  }

  private async seedAdmins() {
    const superAdminExists = await this.userModel.exists({
      role: RolesEnum.SUPER_ADMIN,
    });

    const adminExists = await this.userModel.exists({ role: RolesEnum.ADMIN });

    if (!superAdminExists) {
      await this.userModel.create({
        name: "Super Admin",
        email: "superadmin@example.com",
        phone: "01700000000",
        password: "superadmin123",
        role: RolesEnum.SUPER_ADMIN,
        isActive: true,
      });
      this.logger.log("Super Admin created successfully!");
    }

    if (!adminExists) {
      await this.userModel.create({
        name: "Admin",
        email: "admin@example.com",
        phone: "01800000000",
        password: "admin123",
        role: RolesEnum.ADMIN,
        isActive: true,
      });
      this.logger.log("Admin created successfully!");
    }
  }
}
