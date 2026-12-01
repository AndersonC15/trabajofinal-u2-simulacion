import { z } from 'zod';

const id = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/);
const nonNegative = z.number().finite().min(0).max(1_000_000);
const positive = z.number().finite().positive().max(1_000_000);

export const activitySchema = z
  .strictObject({
    id,
    name: z.string().trim().min(1).max(120),
    optimistic: nonNegative,
    most_likely: nonNegative,
    pessimistic: nonNegative,
    predecessors: z.array(id).max(20),
    visual_key: z
      .string()
      .trim()
      .regex(/^[a-z][a-z0-9_]{0,63}$/),
  })
  .superRefine((activity, context) => {
    if (!(
      activity.optimistic <= activity.most_likely && activity.most_likely <= activity.pessimistic
    )) {
      context.addIssue({
        code: 'custom',
        message: 'Se requiere optimista ≤ probable ≤ pesimista.',
      });
    }
    if (
      activity.predecessors.includes(activity.id) ||
      new Set(activity.predecessors).size !== activity.predecessors.length
    ) {
      context.addIssue({
        code: 'custom',
        message: 'Las predecesoras deben ser únicas y no incluir la propia actividad.',
      });
    }
  });

export const activitiesSchema = z
  .array(activitySchema)
  .min(1)
  .max(20)
  .superRefine((activities, context) => {
    const ids = new Set(activities.map((activity) => activity.id));
    if (
      ids.size !== activities.length ||
      activities.some((activity) =>
        activity.predecessors.some((predecessor) => !ids.has(predecessor)),
      )
    ) {
      context.addIssue({
        code: 'custom',
        message: 'Los IDs deben ser únicos y todas las predecesoras deben existir.',
      });
    }
    const predecessors = new Map(
      activities.map((activity) => [activity.id, activity.predecessors]),
    );
    const visiting = new Set<string>(),
      visited = new Set<string>();
    function hasCycle(id: string): boolean {
      if (visiting.has(id)) return true;
      if (visited.has(id)) return false;
      visiting.add(id);
      if ((predecessors.get(id) || []).some(hasCycle)) return true;
      visiting.delete(id);
      visited.add(id);
      return false;
    }
    if (activities.some((activity) => hasCycle(activity.id)))
      context.addIssue({ code: 'custom', message: 'La red contiene un ciclo de precedencias.' });
  });

export const distributionSchema = z.enum(['triangular', 'beta_pert']);
export const projectSchema = z.strictObject({
  id,
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(1000),
  is_demo: z.boolean(),
  deadline: positive,
  daily_penalty: nonNegative,
  activities: activitiesSchema,
});

export const simulationRequestSchema = z.strictObject({
  seed: z
    .number()
    .int()
    .min(0)
    .max(2 ** 32 - 1),
  distribution: distributionSchema,
  replications: z.number().int().min(2).max(50000),
  deadline: positive,
  daily_penalty: nonNegative,
  activities: activitiesSchema,
});
