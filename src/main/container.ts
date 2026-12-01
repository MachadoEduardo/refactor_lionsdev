import { Db } from 'mongodb';
import { Clock } from '../shared/application/clock';
import { EmailSender } from '../shared/application/email-sender';
import { SystemClock } from '../shared/infra/clock/system-clock';
import { ConsoleEmailSender } from '../shared/infra/email/console-email-sender';
import { createLegacyRouter } from '../legacy/legacy-router';

export interface ContainerOverrides {
  emailSender?: EmailSender;
  clock?: Clock;
}

export function buildContainer(database: Db, overrides: ContainerOverrides = {}) {
  const emailSender = overrides.emailSender ?? new ConsoleEmailSender();
  const clock = overrides.clock ?? new SystemClock();

  return {
    clock,
    legacyRouter: createLegacyRouter(database, emailSender),
  };
}

export type Container = ReturnType<typeof buildContainer>;
