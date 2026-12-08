import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import {
  type ChangePasswordInput,
  ChangePasswordInputSchema,
  CustomerDashboardSchema,
  CustomerMeSchema,
  DeliveryViewSchema,
  DownloadItemSchema,
  LicenseInstallerSchema,
  OrderDetailSchema,
  OrderSummarySchema,
  type ManualPaymentSubmit,
  ManualPaymentSubmitSchema,
  OwnedProductSchema,
  type ProfileInput,
  ProfileInputSchema,
  SignedUrlSchema,
} from '@shimanto/types';
import type { Response } from 'express';
import { z } from 'zod';
import { CustomerSessionService } from '../auth/customer-session.service.js';
import { CurrentCustomerId, CustomerAuth } from '../auth/guards.js';
import { PROOF_MAX_BYTES, ManualPaymentsService } from '../commerce/manual-payments.service.js';
import { ApiZodResponse, ZodBody, ZodPipe } from '../common/zod.js';
import { AccountService } from './account.service.js';
import { CustomerAuthService } from './customer-auth.service.js';

/** The signed-in customer's own account, orders, products and downloads. */
@ApiTags('customer · portal')
@CustomerAuth()
@Controller('account')
export class AccountController {
  constructor(
    private readonly account: AccountService,
    private readonly auth: CustomerAuthService,
    private readonly sessions: CustomerSessionService,
    private readonly manual: ManualPaymentsService,
  ) {}

  @Get('me')
  @ApiZodResponse(CustomerMeSchema)
  me(@CurrentCustomerId() customerId: string) {
    return this.auth.me(customerId);
  }

  @Patch('profile')
  @ApiZodResponse(CustomerMeSchema)
  profile(
    @CurrentCustomerId() customerId: string,
    @ZodBody(ProfileInputSchema) body: ProfileInput,
  ) {
    return this.auth.updateProfile(customerId, body);
  }

  /** Changes (or first sets) the password. Other devices are signed out; this one stays in. */
  @Post('password')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiZodResponse(CustomerMeSchema)
  async password(
    @CurrentCustomerId() customerId: string,
    @ZodBody(ChangePasswordInputSchema) body: ChangePasswordInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    const customer = await this.auth.changePassword(customerId, body);
    await this.sessions.start(res, customer);
    return this.auth.toMe(customer);
  }

  @Get('dashboard')
  @ApiZodResponse(CustomerDashboardSchema)
  dashboard(@CurrentCustomerId() customerId: string) {
    return this.account.dashboard(customerId);
  }

  @Get('orders')
  @ApiZodResponse(z.array(OrderSummarySchema))
  orders(@CurrentCustomerId() customerId: string) {
    return this.account.orders(customerId);
  }

  @Get('orders/:number')
  @ApiZodResponse(OrderDetailSchema)
  order(@CurrentCustomerId() customerId: string, @Param('number', ParseIntPipe) number: number) {
    return this.account.order(customerId, number);
  }

  /**
   * Manual payment: the transaction reference, the account it came from and (field `proof`) a
   * screenshot or receipt. An admin checks it; nothing is granted until they confirm.
   */
  @Post('orders/:number/manual-payment')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseInterceptors(FileInterceptor('proof', { limits: { fileSize: PROOF_MAX_BYTES, files: 1 } }))
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['reference'],
      properties: {
        reference: { type: 'string' },
        senderAccount: { type: 'string' },
        proof: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiZodResponse(OrderDetailSchema)
  async manualPayment(
    @CurrentCustomerId() customerId: string,
    @Param('number', ParseIntPipe) number: number,
    @Body(new ZodPipe(ManualPaymentSubmitSchema)) body: ManualPaymentSubmit,
    @UploadedFile() proof?: Express.Multer.File,
  ) {
    await this.manual.submit(customerId, number, body, proof);
    return this.account.order(customerId, number);
  }

  @Get('products')
  @ApiZodResponse(z.array(OwnedProductSchema))
  products(@CurrentCustomerId() customerId: string) {
    return this.account.products(customerId, { live: true });
  }

  @Get('downloads')
  @ApiZodResponse(z.array(DownloadItemSchema))
  downloads(@CurrentCustomerId() customerId: string) {
    return this.account.downloads(customerId);
  }

  /** A fresh 5-minute download link, checked against the customer's entitlement every time. */
  @Post('downloads/:deliveryId/:fileId')
  @HttpCode(200)
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiZodResponse(SignedUrlSchema)
  download(
    @CurrentCustomerId() customerId: string,
    @Param('deliveryId') deliveryId: string,
    @Param('fileId') fileId: string,
  ) {
    return this.account.downloadUrl(customerId, deliveryId, fileId);
  }

  /** Re-send a GitHub invitation that failed or expired. */
  @Post('deliveries/:id/retry')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiZodResponse(DeliveryViewSchema)
  retry(@CurrentCustomerId() customerId: string, @Param('id') id: string) {
    return this.account.retryDelivery(customerId, id);
  }

  /**
   * Free a license key from the domain it is active on, to activate it on another server. The
   * license server counts the move when the key activates elsewhere.
   */
  @Post('deliveries/:id/release')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiZodResponse(DeliveryViewSchema)
  release(@CurrentCustomerId() customerId: string, @Param('id') id: string) {
    return this.account.releaseLicense(customerId, id);
  }

  /**
   * The installer kit for a license key: a fresh 30-minute link to the newest release the key's
   * updates include, asked of the license server every time.
   */
  @Post('deliveries/:id/installer')
  @HttpCode(200)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @ApiZodResponse(LicenseInstallerSchema)
  installer(@CurrentCustomerId() customerId: string, @Param('id') id: string) {
    return this.account.licenseInstaller(customerId, id);
  }

  /** Check GitHub for the invitation state now (e.g. right after accepting it). */
  @Post('deliveries/:id/refresh')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiZodResponse(DeliveryViewSchema)
  refresh(@CurrentCustomerId() customerId: string, @Param('id') id: string) {
    return this.account.refreshDelivery(customerId, id);
  }
}
