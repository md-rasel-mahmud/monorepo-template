import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectConnection, InjectModel } from "@nestjs/mongoose";
import { ClientSession, Connection, Model, Types } from "mongoose";

import { CreateMerchantDto } from "./dto/create-merchant.dto";
import { UpdateMerchantDto } from "./dto/update-merchant.dto";
import { AssignMerchantSubscriptionDto } from "./dto/merchant-admin.dto";
import { CreateClinicDto } from "../clinic/dto/create-clinic.dto";
import { UpdateClinicDto } from "../clinic/dto/update-clinic.dto";
import { collectionsName, RolesEnum, Status } from "../../constant";
import { Merchant, MerchantDocument } from "./schema/merchant.schema";
import { SubscriptionStatus } from "../../constant/enums/status.enum";
import { SubscriptionDocument } from "../subscription/subscription.schema";
import { User } from "../user/schema/user.schema";

const CYCLE_DURATION_DAYS: Record<string, number> = {
  demo: 3,
  monthly: 30,
  half_yearly: 180,
  yearly: 365,
};

@Injectable()
export class MerchantService {
  constructor(
    @InjectConnection()
    private readonly connection: Connection,
    @InjectModel(collectionsName.merchant)
    private merchantModel: Model<MerchantDocument>,
    @InjectModel(collectionsName.user)
    private userModel: Model<User>,
    @InjectModel(collectionsName.doctor)
    private doctorModel: Model<any>,
    @InjectModel(collectionsName.patient)
    private patientModel: Model<any>,
    @InjectModel(collectionsName.staff)
    private staffModel: Model<any>,
    @InjectModel(collectionsName.subscription)
    private subscriptionModel: Model<SubscriptionDocument>,
    @InjectModel(collectionsName.clinic)
    private clinicModel: Model<any>,
    @InjectModel(collectionsName.appointment)
    private appointmentModel: Model<any>,
    @InjectModel(collectionsName.invoice)
    private invoiceModel: Model<any>
  ) {}

  private normalizeDomainFields(input: {
    subdomain?: string;
    domain?: string;
    customDomain?: string;
  }) {
    const subdomain = input.subdomain
      ? input.subdomain.trim().toLowerCase().replace(/[^a-z0-9-]/g, "")
      : undefined;
    const domain = input.domain
      ? input.domain.trim().toLowerCase()
      : subdomain
      ? `${subdomain}.localhost`
      : undefined;
    const customDomain = input.customDomain
      ? input.customDomain.trim().toLowerCase()
      : undefined;

    return {
      subdomain: subdomain || undefined,
      domain: domain || undefined,
      customDomain: customDomain || undefined,
    };
  }

  private async ensureUniqueDomainFields(
    fields: { subdomain?: string; domain?: string; customDomain?: string },
    excludeMerchantId?: string
  ) {
    const checks: any[] = [];
    if (fields.subdomain) checks.push({ subdomain: fields.subdomain });
    if (fields.domain) checks.push({ domain: fields.domain });
    if (fields.customDomain) checks.push({ customDomain: fields.customDomain });
    if (checks.length === 0) return;

    const query: any = { $or: checks };
    if (excludeMerchantId) {
      query._id = { $ne: new Types.ObjectId(excludeMerchantId) };
    }
    const existing = await this.merchantModel.findOne(query);
    if (existing) {
      throw new BadRequestException(
        "Subdomain, domain, or custom domain is already in use by another merchant"
      );
    }
  }

  private computeSubscriptionWindow(options: {
    billingCycle?: string;
    subscriptionStartDate?: string;
    subscriptionEndDate?: string;
  }) {
    const startDate = options.subscriptionStartDate
      ? new Date(options.subscriptionStartDate)
      : new Date();
    const durationDays = CYCLE_DURATION_DAYS[options.billingCycle || "demo"] ?? 3;
    const endDate = options.subscriptionEndDate
      ? new Date(options.subscriptionEndDate)
      : new Date(startDate.getTime() + durationDays * 24 * 60 * 60 * 1000);

    return { startDate, endDate };
  }

  async create(
    createMerchantDto: CreateMerchantDto,
    session?: ClientSession
  ): Promise<Merchant> {
    const now = new Date();
    // 3-day demo subscription by default
    const demoEndDate = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    const { subdomain, domain, customDomain } = this.normalizeDomainFields(createMerchantDto);
    const cleanEmail = createMerchantDto.email?.trim() || undefined;
    const cleanMobile = (createMerchantDto.mobile || createMerchantDto.phone)?.trim() || undefined;

    const merchant = new this.merchantModel({
      ...createMerchantDto,
      email: cleanEmail,
      mobile: cleanMobile,
      licenseNumber: createMerchantDto.licenseNumber || `LIC-${Date.now()}`,
      subdomain,
      domain,
      customDomain,
      status: createMerchantDto.status || Status.ACTIVE,
      subscriptionStatus:
        createMerchantDto.subscriptionStatus || SubscriptionStatus.DEMO,
      subscriptionStartDate: createMerchantDto.subscriptionStartDate
        ? new Date(createMerchantDto.subscriptionStartDate)
        : now,
      subscriptionEndDate: createMerchantDto.subscriptionEndDate
        ? new Date(createMerchantDto.subscriptionEndDate)
        : demoEndDate,
    });
    return merchant.save({ session });
  }

  /**
   * Create a merchant with its owner User account and main Clinic branch atomically.
   */
  async createByAdmin(dto: CreateMerchantDto) {
    const phone = dto.phone?.trim();
    const email = dto.email?.trim() || undefined;
    const status = dto.status || Status.ACTIVE;

    const existingPhone = await this.userModel.findOne({ phone });
    if (existingPhone) {
      throw new BadRequestException("A user with this phone number already exists");
    }

    if (email) {
      const existingEmail = await this.userModel.findOne({ email });
      if (existingEmail) {
        throw new BadRequestException("A user with this email address already exists");
      }
    }

    const domainFields = this.normalizeDomainFields(dto);
    await this.ensureUniqueDomainFields(domainFields);

    if (dto.subscriptionPackage) {
      const plan = await this.subscriptionModel.findById(dto.subscriptionPackage);
      if (!plan) {
        throw new NotFoundException("Selected subscription plan not found");
      }
    }

    const { startDate, endDate } = this.computeSubscriptionWindow({
      billingCycle: dto.billingCycle || (dto.subscriptionPackage ? "monthly" : "demo"),
      subscriptionStartDate: dto.subscriptionStartDate,
      subscriptionEndDate: dto.subscriptionEndDate,
    });

    const subscriptionStatus =
      dto.subscriptionStatus ||
      (dto.subscriptionPackage ? SubscriptionStatus.ACTIVE : SubscriptionStatus.DEMO);

    const session = await this.connection.startSession();
    session.startTransaction();

    try {
      const ownerUser = new this.userModel({
        name: dto.name,
        phone,
        email,
        password: dto.password,
        role: RolesEnum.MERCHANT,
        status,
        isActive: status === Status.ACTIVE,
      });
      await ownerUser.save({ session });

      const merchantRecord = await this.create(
        {
          ...dto,
          phone,
          mobile: phone,
          email,
          role: RolesEnum.MERCHANT,
          user: ownerUser._id as any,
          licenseNumber: dto.licenseNumber?.trim() || `LIC-${Date.now()}`,
          ...domainFields,
          status,
          subscriptionStatus,
          subscriptionStartDate: startDate.toISOString(),
          subscriptionEndDate: endDate.toISOString(),
        },
        session
      );

      const initialClinic = new this.clinicModel({
        merchant: (merchantRecord as any)._id,
        name: dto.clinicName,
        address: dto.clinicAddress,
        contactNumber: phone,
        isMainBranch: true,
        active: status === Status.ACTIVE,
      });
      await initialClinic.save({ session });

      await this.userModel.findByIdAndUpdate(
        ownerUser._id,
        {
          merchant: (merchantRecord as any)._id,
          clinic: initialClinic._id,
        },
        { session }
      );

      await session.commitTransaction();
      return this.findOneDetails((merchantRecord as any)._id.toString());
    } catch (error) {
      await session.abortTransaction();
      if (error?.["name"] === "ValidationError") {
        throw new BadRequestException(error?.["message"] || "Failed to create merchant");
      }
      throw error;
    } finally {
      session.endSession();
    }
  }

  async findAll(): Promise<Merchant[]> {
    return this.merchantModel.find().populate("subscriptionPackage").sort({ createdAt: -1 }).exec();
  }

  async getMerchantsWithAggregates() {
    return this.merchantModel.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "userInfo",
        },
      },
      {
        $lookup: {
          from: "subscriptions",
          localField: "subscriptionPackage",
          foreignField: "_id",
          as: "subscriptionInfo",
        },
      },
      {
        $lookup: {
          from: "clinics",
          let: { mId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$merchant", "$$mId"] } } },
            { $count: "count" },
          ],
          as: "clinicsCount",
        },
      },
      {
        $lookup: {
          from: "doctors",
          let: { mId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$merchant", "$$mId"] } } },
            { $count: "count" },
          ],
          as: "doctorsCount",
        },
      },
      {
        $lookup: {
          from: "patients",
          let: { mId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$merchant", "$$mId"] } } },
            { $count: "count" },
          ],
          as: "patientsCount",
        },
      },
      {
        $lookup: {
          from: "staffs",
          let: { mId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$merchant", "$$mId"] } } },
            { $count: "count" },
          ],
          as: "staffCount",
        },
      },
      {
        $addFields: {
          user: { $arrayElemAt: ["$userInfo", 0] },
          subscriptionPackage: { $arrayElemAt: ["$subscriptionInfo", 0] },
          totalClinics: {
            $ifNull: [{ $arrayElemAt: ["$clinicsCount.count", 0] }, 0],
          },
          totalDoctors: {
            $ifNull: [{ $arrayElemAt: ["$doctorsCount.count", 0] }, 0],
          },
          totalPatients: {
            $ifNull: [{ $arrayElemAt: ["$patientsCount.count", 0] }, 0],
          },
          totalStaff: {
            $ifNull: [{ $arrayElemAt: ["$staffCount.count", 0] }, 0],
          },
        },
      },
      {
        $project: {
          userInfo: 0,
          subscriptionInfo: 0,
          clinicsCount: 0,
          doctorsCount: 0,
          patientsCount: 0,
          staffCount: 0,
          "user.password": 0,
        },
      },
      { $sort: { createdAt: -1 } },
    ]);
  }

  async findOneById(id: string): Promise<Merchant> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException("Invalid merchant ID");
    }
    const merchant = await this.merchantModel
      .findById(id)
      .populate("user", "-password")
      .populate("subscriptionPackage");

    if (!merchant) {
      throw new NotFoundException("Merchant not found");
    }
    return merchant;
  }

  async findOneDetails(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException("Invalid merchant ID");
    }
    const merchant = await this.merchantModel
      .findById(id)
      .populate("user", "-password")
      .populate("subscriptionPackage");

    if (!merchant) {
      throw new NotFoundException("Merchant not found");
    }

    const mId = merchant._id;
    const [
      clinics,
      totalDoctors,
      totalPatients,
      totalStaff,
      totalAppointments,
      totalInvoices,
    ] = await Promise.all([
      this.clinicModel.find({ merchant: mId }).sort({ isMainBranch: -1, createdAt: 1 }),
      this.doctorModel.countDocuments({ merchant: mId }),
      this.patientModel.countDocuments({ merchant: mId }),
      this.staffModel.countDocuments({ merchant: mId }),
      this.appointmentModel.countDocuments({ merchant: mId }),
      this.invoiceModel.countDocuments({ merchant: mId }),
    ]);

    return {
      ...merchant.toObject(),
      clinics,
      stats: {
        totalClinics: clinics.length,
        totalDoctors,
        totalPatients,
        totalStaff,
        totalAppointments,
        totalInvoices,
      },
    };
  }

  async findOneByUser(userId: Types.ObjectId): Promise<Merchant> {
    const merchant = await this.merchantModel
      .findOne({ user: userId })
      .populate(
        "user subscriptionPackage",
        "-password -createdAt -updatedAt"
      );
    if (!merchant) {
      throw new NotFoundException("Merchant not found");
    }
    return merchant;
  }

  async getMerchantByUser(userID: string): Promise<MerchantDocument> {
    const merchant = await this.merchantModel
      .findOne({ user: userID })
      .populate("user subscriptionPackage");
    if (!merchant) {
      throw new NotFoundException("Merchant not found");
    }
    return merchant;
  }

  async update(
    id: string,
    updateMerchantDto: UpdateMerchantDto,
    session?: ClientSession
  ): Promise<Merchant> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException("Invalid merchant ID");
    }

    const existing = await this.merchantModel.findById(id);
    if (!existing) {
      throw new NotFoundException("Merchant not found for update");
    }

    const domainFields = this.normalizeDomainFields({
      subdomain:
        updateMerchantDto.subdomain !== undefined
          ? updateMerchantDto.subdomain
          : existing.subdomain,
      domain:
        updateMerchantDto.domain !== undefined
          ? updateMerchantDto.domain
          : updateMerchantDto.subdomain !== undefined
          ? undefined
          : existing.domain,
      customDomain:
        updateMerchantDto.customDomain !== undefined
          ? updateMerchantDto.customDomain
          : existing.customDomain,
    });

    await this.ensureUniqueDomainFields(domainFields, id);

    const { password, ...restDto } = updateMerchantDto as any;
    const cleanPhone = updateMerchantDto.phone?.trim();
    const cleanEmail = updateMerchantDto.email?.trim();

    if (cleanPhone && cleanPhone !== existing.mobile) {
      const duplicatePhone = await this.userModel.findOne({
        phone: cleanPhone,
        ...(existing.user ? { _id: { $ne: existing.user } } : {}),
      });
      if (duplicatePhone) {
        throw new BadRequestException("A user with this phone number already exists");
      }
    }

    if (cleanEmail && cleanEmail !== existing.email) {
      const duplicateEmail = await this.userModel.findOne({
        email: cleanEmail,
        ...(existing.user ? { _id: { $ne: existing.user } } : {}),
      });
      if (duplicateEmail) {
        throw new BadRequestException("A user with this email address already exists");
      }
    }

    const updatePayload: any = { ...restDto };
    const unsetPayload: Record<string, 1> = {};
    delete updatePayload.email;

    if (cleanPhone) {
      updatePayload.mobile = cleanPhone;
    }
    if (updateMerchantDto.email !== undefined) {
      if (cleanEmail) {
        updatePayload.email = cleanEmail;
      } else {
        unsetPayload.email = 1;
      }
    }
    if (updateMerchantDto.subdomain !== undefined || updateMerchantDto.domain !== undefined) {
      if (domainFields.subdomain) {
        updatePayload.subdomain = domainFields.subdomain;
      } else {
        delete updatePayload.subdomain;
        unsetPayload.subdomain = 1;
      }
      if (domainFields.domain) {
        updatePayload.domain = domainFields.domain;
      } else {
        delete updatePayload.domain;
        unsetPayload.domain = 1;
      }
    }
    if (updateMerchantDto.customDomain !== undefined) {
      if (domainFields.customDomain) {
        updatePayload.customDomain = domainFields.customDomain;
      } else {
        delete updatePayload.customDomain;
        unsetPayload.customDomain = 1;
      }
    }

    const updateOp: any = { $set: updatePayload };
    if (Object.keys(unsetPayload).length > 0) {
      updateOp.$unset = unsetPayload;
    }

    const updated = await this.merchantModel
      .findByIdAndUpdate(id, updateOp, { new: true })
      .populate("user", "-password")
      .populate("subscriptionPackage")
      .session(session || null);

    if (!updated) {
      throw new NotFoundException("Merchant not found for update");
    }

    // Synchronize owner User account
    if (existing.user) {
      const userDoc = await this.userModel.findById(existing.user);
      if (userDoc) {
        if (updateMerchantDto.name !== undefined) userDoc.name = updateMerchantDto.name;
        if (updateMerchantDto.phone !== undefined) userDoc.phone = updateMerchantDto.phone.trim();
        if (updateMerchantDto.email !== undefined) {
          userDoc.email = updateMerchantDto.email?.trim() || undefined;
        }
        if (updateMerchantDto.status !== undefined) {
          userDoc.status = updateMerchantDto.status;
          userDoc.isActive = updateMerchantDto.status === Status.ACTIVE;
        }
        if (typeof password === "string" && password.trim().length > 0) {
          userDoc.password = password.trim();
        }
        await userDoc.save({ session: session || undefined });
      }
    }

    return updated;
  }

  async assignSubscription(id: string, dto: AssignMerchantSubscriptionDto) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException("Invalid merchant ID");
    }

    const merchant = await this.merchantModel.findById(id);
    if (!merchant) {
      throw new NotFoundException("Merchant not found");
    }

    if (dto.subscriptionPackage) {
      const plan = await this.subscriptionModel.findById(dto.subscriptionPackage);
      if (!plan) {
        throw new NotFoundException("Subscription plan not found");
      }
    }

    const { startDate, endDate } = this.computeSubscriptionWindow({
      billingCycle: dto.billingCycle || (dto.subscriptionPackage ? "monthly" : "demo"),
      subscriptionStartDate: dto.subscriptionStartDate,
      subscriptionEndDate: dto.subscriptionEndDate,
    });

    const updated = await this.merchantModel
      .findByIdAndUpdate(
        id,
        {
          subscriptionPackage: dto.subscriptionPackage
            ? new Types.ObjectId(dto.subscriptionPackage)
            : null,
          subscriptionStatus: dto.subscriptionStatus,
          subscriptionStartDate: startDate,
          subscriptionEndDate: endDate,
        },
        { new: true }
      )
      .populate("user", "-password")
      .populate("subscriptionPackage");

    return updated;
  }

  async resetPassword(id: string, newPassword: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException("Invalid merchant ID");
    }
    const merchant = await this.merchantModel.findById(id);
    if (!merchant) {
      throw new NotFoundException("Merchant not found");
    }
    if (!merchant.user) {
      throw new BadRequestException("This merchant has no linked owner user account");
    }
    const user = await this.userModel.findById(merchant.user);
    if (!user) {
      throw new NotFoundException("Linked owner user account not found");
    }
    user.password = newPassword.trim();
    await user.save();
    return { message: "Merchant password reset successfully" };
  }

  async listClinics(merchantId: string) {
    if (!Types.ObjectId.isValid(merchantId)) {
      throw new BadRequestException("Invalid merchant ID");
    }
    return this.clinicModel
      .find({ merchant: new Types.ObjectId(merchantId) })
      .sort({ isMainBranch: -1, createdAt: 1 });
  }

  async createClinic(merchantId: string, dto: CreateClinicDto) {
    if (!Types.ObjectId.isValid(merchantId)) {
      throw new BadRequestException("Invalid merchant ID");
    }
    const merchant = await this.merchantModel.findById(merchantId);
    if (!merchant) {
      throw new NotFoundException("Merchant not found");
    }
    if (dto.isMainBranch) {
      await this.clinicModel.updateMany(
        { merchant: merchant._id },
        { $set: { isMainBranch: false } }
      );
    }
    const created = new this.clinicModel({
      ...dto,
      merchant: merchant._id,
      active: dto.active ?? true,
    });
    return created.save();
  }

  async updateClinic(merchantId: string, clinicId: string, dto: UpdateClinicDto) {
    if (!Types.ObjectId.isValid(merchantId) || !Types.ObjectId.isValid(clinicId)) {
      throw new BadRequestException("Invalid merchant or clinic ID");
    }
    const mObjId = new Types.ObjectId(merchantId);
    const cObjId = new Types.ObjectId(clinicId);
    if (dto.isMainBranch) {
      await this.clinicModel.updateMany(
        { merchant: mObjId, _id: { $ne: cObjId } },
        { $set: { isMainBranch: false } }
      );
    }
    const updated = await this.clinicModel.findOneAndUpdate(
      { _id: cObjId, merchant: mObjId },
      dto,
      { new: true }
    );
    if (!updated) {
      throw new NotFoundException("Clinic branch not found");
    }
    return updated;
  }

  async deleteClinic(merchantId: string, clinicId: string) {
    if (!Types.ObjectId.isValid(merchantId) || !Types.ObjectId.isValid(clinicId)) {
      throw new BadRequestException("Invalid merchant or clinic ID");
    }
    const mObjId = new Types.ObjectId(merchantId);
    const cObjId = new Types.ObjectId(clinicId);
    const clinic = await this.clinicModel.findOne({ _id: cObjId, merchant: mObjId });
    if (!clinic) {
      throw new NotFoundException("Clinic branch not found");
    }
    const total = await this.clinicModel.countDocuments({ merchant: mObjId });
    if (total <= 1) {
      throw new BadRequestException("Cannot delete the only clinic branch of a merchant");
    }
    await this.clinicModel.deleteOne({ _id: cObjId, merchant: mObjId });
    return { message: "Clinic branch deleted successfully" };
  }

  async updateStatus(id: string, status: Status): Promise<Merchant> {
    if (![Status.ACTIVE, Status.INACTIVE, Status.BANNED].includes(status)) {
      throw new BadRequestException("Invalid merchant status provided");
    }

    const merchant = await this.merchantModel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!merchant) {
      throw new NotFoundException("Merchant not found");
    }

    // Synchronize associated user account status
    if (merchant.user) {
      await this.userModel.findByIdAndUpdate(merchant.user, {
        status,
        isActive: status === Status.ACTIVE,
      });
    }

    return merchant;
  }

  async checkQuotaLimit(
    merchantId: Types.ObjectId,
    type: "doctor" | "patient" | "staff"
  ): Promise<void> {
    const merchant = await this.merchantModel
      .findById(merchantId)
      .populate("subscriptionPackage");

    if (!merchant || !merchant.subscriptionPackage) {
      // If no subscription package assigned (e.g. demo), allow default reasonable quota (e.g. 5)
      return;
    }

    const plan = merchant.subscriptionPackage as any;

    if (type === "doctor") {
      const limit = plan.doctorLimit;
      if (typeof limit === "number" && limit > 0) {
        const count = await this.doctorModel.countDocuments({
          merchant: merchantId,
        });
        if (count >= limit) {
          throw new BadRequestException(
            `Doctor limit reached: Your current plan allows up to ${limit} doctors. Please upgrade your subscription to add more.`
          );
        }
      }
    } else if (type === "patient") {
      const limit = plan.patientLimit;
      if (typeof limit === "number" && limit > 0) {
        const count = await this.patientModel.countDocuments({
          merchant: merchantId,
        });
        if (count >= limit) {
          throw new BadRequestException(
            `Patient limit reached: Your current plan allows up to ${limit} patients. Please upgrade your subscription to add more.`
          );
        }
      }
    } else if (type === "staff") {
      const limit = plan.staffLimit;
      if (typeof limit === "number" && limit > 0) {
        const count = await this.staffModel.countDocuments({
          merchant: merchantId,
        });
        if (count >= limit) {
          throw new BadRequestException(
            `Staff limit reached: Your current plan allows up to ${limit} staff members. Please upgrade your subscription to add more.`
          );
        }
      }
    }
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException("Invalid merchant ID");
    }
    const existing = await this.merchantModel.findById(id);
    if (!existing) {
      throw new NotFoundException("Merchant not found for delete");
    }

    const session = await this.connection.startSession();
    session.startTransaction();
    try {
      await this.clinicModel.deleteMany({ merchant: existing._id }, { session });
      if (existing.user) {
        await this.userModel.findByIdAndDelete(existing.user, { session });
      }
      await this.merchantModel.findByIdAndDelete(id, { session });
      await session.commitTransaction();
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  // cron
  async expireAllMerchantSubscription(): Promise<void> {
    const now = new Date();

    const result = await this.merchantModel.updateMany(
      {
        subscriptionEndDate: { $lt: now },
        subscriptionStatus: { $in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.DEMO] },
      },
      {
        $set: {
          subscriptionStatus: SubscriptionStatus.EXPIRED,
        },
      }
    );

    if (result.modifiedCount > 0) {
      console.warn(
        `${result.modifiedCount} merchant subscriptions expired successfully.`
      );
    }
  }

  async verifyPaymentAndActivateMerchantSubscription(
    merchantId: Types.ObjectId,
    subscriptionId: Types.ObjectId,
    durationInDays: number
  ) {
    const currentMerchant = await this.merchantModel.findById(merchantId);
    if (!currentMerchant) {
      throw new NotFoundException("Merchant not found");
    }

    const now = new Date();
    let baseDate = now;

    // If merchant has a valid unexpired subscription, extend from existing expiry date
    if (
      currentMerchant.subscriptionEndDate &&
      new Date(currentMerchant.subscriptionEndDate) > now &&
      currentMerchant.subscriptionStatus === SubscriptionStatus.ACTIVE
    ) {
      baseDate = new Date(currentMerchant.subscriptionEndDate);
    }

    const newEndDate = new Date(
      baseDate.getTime() + durationInDays * 24 * 60 * 60 * 1000
    );

    const activatedMerchant = await this.merchantModel.findByIdAndUpdate(
      merchantId,
      {
        subscriptionPackage: subscriptionId,
        subscriptionStatus: SubscriptionStatus.ACTIVE,
        subscriptionStartDate: now,
        subscriptionEndDate: newEndDate,
      },
      { new: true }
    );

    return activatedMerchant;
  }
}
