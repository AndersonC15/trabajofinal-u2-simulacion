import { z } from 'zod';
import { distributionSchema } from './project';

const nonNegative = z.number().finite().nonnegative();
const probability = z.number().finite().min(0).max(1);
const id = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/);
const close = (left: number, right: number) =>
  Math.abs(left - right) <= 1e-9 * Math.max(1, Math.abs(left), Math.abs(right));

export const activityResultSchema = z
  .strictObject({
    id,
    name: z.string().trim().min(1).max(120),
    visual_key: z
      .string()
      .trim()
      .regex(/^[a-z][a-z0-9_]{0,63}$/),
    duration: nonNegative,
    start: nonNegative,
    end: nonNegative,
    slack: nonNegative,
    critical: z.boolean(),
  })
  .refine(
    (activity) =>
      activity.end >= activity.start &&
      close(activity.end - activity.start, activity.duration) &&
      activity.critical === close(activity.slack, 0),
    'Cronograma de actividad inconsistente.',
  );

export const replicationSchema = z
  .strictObject({
    replication_index: z.number().int().nonnegative(),
    seed: z
      .number()
      .int()
      .min(0)
      .max(2 ** 32 - 1),
    distribution: distributionSchema,
    total_duration: nonNegative,
    deadline: nonNegative.max(1_000_000),
    compliant: z.boolean(),
    delay_days: nonNegative,
    penalty: nonNegative,
    activities: z.array(activityResultSchema).min(1).max(20),
    critical_activity_ids: z.array(id),
    representative_critical_path: z.array(id),
    is_demo: z.boolean(),
  })
  .superRefine((result, context) => {
    if (
      result.compliant !== result.total_duration <= result.deadline ||
      !close(result.delay_days, Math.max(0, result.total_duration - result.deadline))
    ) {
      context.addIssue({ code: 'custom', message: 'Cumplimiento o retraso inconsistente.' });
    }
    const ids = new Set(result.activities.map((activity) => activity.id));
    const critical = new Set(
      result.activities.filter((activity) => activity.critical).map((activity) => activity.id),
    );
    if (
      ids.size !== result.activities.length ||
      new Set(result.critical_activity_ids).size !== result.critical_activity_ids.length ||
      critical.size !== result.critical_activity_ids.length ||
      result.critical_activity_ids.some((value) => !critical.has(value)) ||
      new Set(result.representative_critical_path).size !==
        result.representative_critical_path.length ||
      result.representative_critical_path.some((value) => !critical.has(value)) ||
      !close(Math.max(...result.activities.map((activity) => activity.end)), result.total_duration)
    ) {
      context.addIssue({
        code: 'custom',
        message: 'Cronograma o identificadores críticos inconsistentes.',
      });
    }
  });

export const monteCarloSchema = z
  .strictObject({
    replications: z.number().int().min(2).max(50000),
    seed: z
      .number()
      .int()
      .min(0)
      .max(2 ** 32 - 1),
    distribution: distributionSchema,
    mean_duration: nonNegative,
    sample_variance: nonNegative,
    standard_deviation: nonNegative,
    min_duration: nonNegative,
    max_duration: nonNegative,
    compliance_probability: probability,
    noncompliance_probability: probability,
    expected_penalty: nonNegative,
    histogram: z
      .array(
        z
          .strictObject({
            lower: nonNegative,
            upper: nonNegative,
            count: z.number().int().nonnegative(),
          })
          .refine((bin) => bin.upper > bin.lower),
      )
      .min(1)
      .max(200),
    criticality_index: z.record(id, probability),
    deterministic_critical_path: z.array(id),
    deterministic_critical_activity_ids: z.array(id),
    is_demo: z.boolean(),
  })
  .refine(
    (result) =>
      close(result.compliance_probability + result.noncompliance_probability, 1) &&
      result.min_duration <= result.mean_duration &&
      result.mean_duration <= result.max_duration &&
      result.histogram.reduce((count, bin) => count + bin.count, 0) === result.replications,
    'Resumen estadístico inconsistente.',
  );

export const errorSchema = z.strictObject({
  error: z.strictObject({ code: z.string().min(1), message: z.string().min(1) }),
});
