import { Global, Module } from '@nestjs/common';
import { AuditService } from '../audit/audit.service.js';

/** Shared services every feature module can inject. */
@Global()
@Module({
  providers: [AuditService],
  exports: [AuditService],
})
export class CommonModule {}
