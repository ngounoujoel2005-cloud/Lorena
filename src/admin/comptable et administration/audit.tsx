import { AuditObservabilityPage } from './auditObservability';

export function AuditPage() {
  return <AuditObservabilityPage />;
}

export function AccountantAuditPage() {
  return <AuditObservabilityPage readOnly />;
}
