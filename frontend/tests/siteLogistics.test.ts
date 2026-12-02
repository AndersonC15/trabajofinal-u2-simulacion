import { describe, expect, it } from 'vitest';
import replication from '../../contracts/examples/replication.demo.json';
import { replicationSchema } from '../src/schemas/results';
import {
  createWorkerMotion,
  excavatedFraction,
  crewDeparture,
  haulageCycle,
  intervalFor,
  LOADING_POSITION,
  truckPose,
} from '../src/simulation3d/animations/siteLogistics';
const replica = replicationSchema.parse(replication);
const activities = replica.activities,
  total = replica.total_duration;
const excavation = intervalFor(activities, 'excavation')!;
const at = (p: number) => excavation.start + p * (excavation.end - excavation.start);
const truck = (p: number) => truckPose(activities, at(p), total);
const distance = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]));

describe('volqueta y coordinación de la excavadora', () => {
  it('recibe la tierra, sale cargada, descarga y vuelve vacía al mismo punto', () => {
    expect(truck(0.18)).toMatchObject({
      phase: 'loading',
      position: LOADING_POSITION,
      moving: false,
    });
    expect(truck(0.18).load).toBeGreaterThan(0.6);
    expect(truck(0.23)).toMatchObject({ phase: 'outbound', moving: true, load: 1, tip: 0 });
    expect(distance(truck(0.23).position, LOADING_POSITION)).toBeGreaterThan(2);
    expect(truck(0.33).tip).toBeGreaterThan(0.6);
    expect(truck(0.36).load).toBe(0);
    expect(truck(0.42)).toMatchObject({ phase: 'returning', moving: true, load: 0, tip: 0 });
    expect(truck(0.5)).toMatchObject({
      phase: 'loading',
      trip: 1,
      load: 0,
      position: LOADING_POSITION,
    });
    expect(truck(0.68).load).toBeGreaterThan(0.6);
    expect(truck(0.73)).toMatchObject({ phase: 'outbound', trip: 1, load: 1 });
    expect(truck(1).visible).toBe(false);
  });
  it('mantiene posición y ruedas continuas al llegar, salir, descargar y volver', () => {
    for (const p of [0, 0.19, 0.305, 0.375, 0.5, 0.69, 0.805, 0.875, 1]) {
      const before = truckPose(activities, at(p) - 1e-7, total),
        after = truckPose(activities, at(p) + 1e-7, total);
      expect(distance(before.position, after.position)).toBeLessThan(1e-4);
      expect(Math.abs(before.wheelAngle - after.wheelAngle)).toBeLessThan(1e-4);
      expect(Math.cos(before.yaw - after.yaw)).toBeGreaterThan(0.9999);
    }
  });
  it('la excavadora espera durante el transporte y no pierde tierra ya entregada', () => {
    expect(haulageCycle(0.1).scoopProgress).toBeGreaterThan(0);
    expect(haulageCycle(0.23).scoopProgress).toBe(0);
    expect(haulageCycle(0.42).scoopProgress).toBe(0);
    let delivered = 0;
    for (let i = 0; i <= 1000; i++) {
      const state = haulageCycle(i / 1000);
      expect(state.deliveredLoads).toBeGreaterThanOrEqual(delivered);
      expect(state.load).toBeGreaterThanOrEqual(0);
      expect(state.load).toBeLessThanOrEqual(1);
      delivered = state.deliveredLoads;
    }
    expect(delivered).toBe(2);
  });
  it('conserva el volumen exterior del vehículo fuera del hueco y de la vivienda', () => {
    for (let i = 0; i <= 1000; i++) {
      const pose = truck(i / 1000);
      const halfX = 2.25 * Math.abs(Math.cos(pose.yaw)) + 1.1 * Math.abs(Math.sin(pose.yaw));
      const halfZ = 2.25 * Math.abs(Math.sin(pose.yaw)) + 1.1 * Math.abs(Math.cos(pose.yaw));
      const [x, , z] = pose.position;
      const separated = x + halfX < -4.8 || x - halfX > 4.8 || z - halfZ > 4.1 || z + halfZ < -4.1;
      expect(
        separated,
        JSON.stringify({
          progress: i / 1000,
          position: pose.position,
          yaw: pose.yaw,
          halfX,
          halfZ,
        }),
      ).toBe(true);
    }
  });
  it('mantiene la excavación quieta mientras la volqueta transporta y descarga', () => {
    const half = excavatedFraction(0.19);
    expect(half).toBe(0.5);
    expect(excavatedFraction(0.3)).toBe(half);
    expect(excavatedFraction(0.49)).toBe(half);
    expect(excavatedFraction(0.69)).toBe(1);
    expect(excavatedFraction(0.99)).toBe(1);
    expect(excavatedFraction(0.05)).toBeLessThan(half);
  });
  it('no inventa viajes en ausencia de excavación o para un hito instantáneo', () => {
    expect(truckPose([], 0, 0)).toMatchObject({ visible: false, phase: 'waiting' });
    const instantaneous = [{ ...activities[1], start: 0, end: 0, duration: 0 }];
    expect(truckPose(instantaneous, 0, 0)).toMatchObject({ visible: false, phase: 'finished' });
  });
});

describe('personal y salida del sitio', () => {
  it.each([0, 1, 2])(
    'el operario %s camina hasta el acceso y desaparece solamente fuera del terreno',
    (index) => {
      const poseAt = createWorkerMotion(activities, total, index);
      const { exitStart, exitEnd } = poseAt(total / 2);
      const from = poseAt(exitStart),
        middle = poseAt((exitStart + exitEnd) / 2),
        end = poseAt(exitEnd - 1e-6);
      expect(from.phase).toBe('leaving');
      expect(middle).toMatchObject({ visible: true, walking: true });
      expect(distance(from.position, middle.position)).toBeGreaterThan(5);
      expect(end.position[0]).toBeGreaterThan(20);
      expect(poseAt(exitEnd).visible).toBe(false);
      expect(exitEnd).toBeLessThanOrEqual(total);
      expect(
        distance(poseAt(exitStart - 1e-7).position, poseAt(exitStart + 1e-7).position),
      ).toBeLessThan(1e-4);
    },
  );
  it('sube al andamio después de disponer de piso y baja antes de retirar el andamio', () => {
    const poseAt = createWorkerMotion(activities, total, 2);
    const beams = intervalFor(activities, 'beams')!,
      plaster = intervalFor(activities, 'plastering')!;
    expect(poseAt(beams.start).position[1]).toBe(0);
    expect(poseAt(beams.end + 2).position[1]).toBeCloseTo(3.55);
    expect(poseAt(plaster.end - 0.6)).toMatchObject({ climbing: true, walking: true });
    expect(poseAt(plaster.end).position[1]).toBe(0);
    expect(
      distance(poseAt(plaster.end - 1e-7).position, poseAt(plaster.end + 1e-7).position),
    ).toBeLessThan(1e-4);
  });
  it('mantiene rutas continuas y no camina dentro de la excavación ni a través de paredes', () => {
    for (let index = 0; index < 3; index++) {
      const poseAt = createWorkerMotion(activities, total, index);
      let previous = poseAt(0);
      for (let time = 0.01; time <= total; time += 0.01) {
        const pose = poseAt(time),
          [x, y, z] = pose.position;
        expect(distance(previous.position, pose.position)).toBeLessThan(0.9);
        expect(x > 4.5 || x < -4.8 || z > 4.2 || z < -4.2).toBe(true);
        if (x > 14 && x < 22) expect(z < 4.5 || z > 12.5).toBe(true);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(3.55 + 1e-9);
        previous = pose;
      }
    }
  });
  it('reconstruye la misma postura al pausar, retroceder y llegar de nuevo al mismo instante', () => {
    const original = structuredClone(replica);
    const poseAt = createWorkerMotion(activities, total, 0);
    const earlier = poseAt(4);
    poseAt(total);
    poseAt(20);
    poseAt(0);
    expect(poseAt(4)).toEqual(earlier);
    expect(poseAt(4.2).position).not.toEqual(earlier.position);
    expect(poseAt(4.2).stride).not.toBe(earlier.stride);
    expect(replica).toEqual(original);
  });
  it('tolera proyectos instantáneos o sin las actividades del modelo visual', () => {
    expect(createWorkerMotion([], 0, 0)(0).visible).toBe(false);
    const noColumns = activities.filter((a) => a.visual_key !== 'columns');
    expect(createWorkerMotion(noColumns, total, 2)(35).position[1]).toBe(0);
    const instant = [{ ...activities[0], start: 0, end: 0, duration: 0 }];
    expect(createWorkerMotion(instant, 0, 2)(0).position.every(Number.isFinite)).toBe(true);
    expect(
      crewDeparture(
        activities.filter((a) => !['inspection', 'handover'].includes(a.visual_key)),
        total,
      ).start,
    ).toBeLessThan(total);
  });
});
