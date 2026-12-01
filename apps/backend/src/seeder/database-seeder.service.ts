import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User } from "../modules/user/schema/user.schema";
import { RolesEnum, Status, collectionsName } from "../constant";
import { APP_INFO, SeedUserInfo } from "../config";

@Injectable()
export class DatabaseSeederService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseSeederService.name);

  constructor(
    @InjectModel(collectionsName.user)
    private readonly userModel: Model<User>,
  ) {}

  async onModuleInit() {
    await this.seedUsers();
  }

  private async seedUsers() {
    for (const seedUser of APP_INFO.seedUsers) {
      await this.seedUser(seedUser);
    }
  }

  private async seedUser(seedUser: SeedUserInfo) {
    const role = this.resolveRole(seedUser.role);

    const exists = await this.userModel.exists({
      $or: [{ phone: seedUser.phone }, { email: seedUser.email }],
    });

    if (exists) {
      return;
    }

    await this.userModel.create({
      name: seedUser.name,
      email: seedUser.email,
      phone: seedUser.phone,
      password: seedUser.password,
      role,
      status: Status.ACTIVE,
    });

    this.logger.log(`${seedUser.label} created successfully!`);
  }

  private resolveRole(role: string): RolesEnum {
    const value = role.toUpperCase();
    const knownRole = Object.values(RolesEnum).find(
      (candidate) => candidate === value,
    );

    if (!knownRole) {
      throw new Error(`Unsupported seed role "${role}" in app.config.json`);
    }

    return knownRole;
  }
}
