import { expect, test } from '@playwright/test';

async function configure(page: import('@playwright/test').Page, deadline = '74') {
  await page.goto('/configuration');
  await page.getByLabel('Réplicas', { exact: true }).fill('1000');
  await page.getByLabel('Plazo contractual (días)').fill(deadline);
  await page.getByRole('button', { name: 'Aplicar cambios' }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'Configuración aplicada' }),
  ).toBeVisible();
}

function completedRun(page: import('@playwright/test').Page) {
  return page
    .waitForResponse(async (response) => {
      if (
        !response.url().includes('/api/v1/simulations/jobs/') ||
        response.request().method() !== 'GET' ||
        response.status() !== 200
      )
        return false;
      return (await response.json()).status === 'completed';
    })
    .then((response) => response.json() as Promise<import('../src/types/domain').SimulationJob>);
}

test('cálculo real, red PERT, reproducción 3D e informe PDF', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await configure(page, '74.125');
  const completed = completedRun(page);
  await page.getByRole('button', { name: 'Ejecutar simulación', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Cancelar cálculo', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cancelar cálculo', exact: true })).toHaveCount(0);
  const job = await completed;
  await page.getByRole('link', { name: 'Tablero', exact: true }).click();
  await expect(page.getByText('Plazo contractual: 74,125 días', { exact: true })).toBeVisible();
  await expect(page.getByText('1.000', { exact: false }).first()).toBeVisible();
  await expect(page.getByRole('slider', { name: 'Tiempo simulado' })).toBeEnabled();
  const clock = page.getByRole('slider', { name: 'Tiempo simulado' });
  await clock.fill('25');
  await page.getByRole('button', { name: 'Reproducir réplica', exact: true }).click();
  await expect.poll(() => clock.inputValue()).not.toBe('25');
  await page.getByRole('button', { name: 'Pausar reproducción' }).click();
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveCount(1);
  expect(
    await canvas.evaluate((el) => Boolean((el as HTMLCanvasElement).getContext('webgl2'))),
  ).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: 'test-results/dashboard-calculated.png', fullPage: true });
  await expect(page.getByText('API disponible.')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /ConstructSim/ })).toBeVisible();
  await page.getByRole('button', { name: 'Ver obra terminada', exact: true }).click();
  await expect(page.getByText('Obra entregada', { exact: true })).toBeVisible();
  expect(Number(await clock.inputValue())).toBeCloseTo(Number(await clock.getAttribute('max')), 10);
  await clock.fill('0');
  await clock.fill((await clock.getAttribute('max'))!);
  await expect(page.getByText('Obra entregada', { exact: true })).toBeVisible();
  await page.screenshot({ path: 'test-results/house-completed.png', fullPage: true });
  await page.getByRole('button', { name: 'Ver excavación', exact: true }).click();
  await expect(page.getByText('Construcción en curso', { exact: true })).toBeVisible();
  await expect(page.getByText('Obra entregada', { exact: true })).toHaveCount(0);
  const diggingTime = await clock.inputValue();
  await expect.poll(() => clock.inputValue()).not.toBe(diggingTime);
  await page.getByRole('button', { name: 'Pausar reproducción' }).click();
  await page.screenshot({ path: 'test-results/house-excavation.png', fullPage: true });
  await page.getByRole('link', { name: 'Actividades (PERT)', exact: true }).click();
  await page.getByRole('link', { name: 'Ver red PERT y Gantt' }).click();
  await expect(page.locator('.react-flow__node')).toHaveCount(17);
  await page.getByRole('link', { name: 'Informe', exact: true }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar informe PDF' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('ConstructSim-informe.pdf');
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(chunk);
  expect(Buffer.concat(chunks).subarray(0, 4).toString()).toBe('%PDF');
  const jsonDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar resultados JSON', exact: true }).click();
  const jsonDownload = await jsonDownloadPromise;
  expect(jsonDownload.suggestedFilename()).toBe('ConstructSim-resultados.json');
  const jsonStream = await jsonDownload.createReadStream();
  const jsonChunks: Buffer[] = [];
  for await (const chunk of jsonStream!) jsonChunks.push(chunk);
  const evidence = JSON.parse(Buffer.concat(jsonChunks).toString());
  expect(evidence.format).toBe('constructsim-results');
  expect(evidence.configuration.deadline).toBe(74.125);
  expect(evidence.result).toEqual(job.result);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('link', { name: 'Tablero', exact: true }).click();
  await expect(page.getByText('Plazo contractual: 74,125 días', { exact: true })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    .toBe(true);
  await page.screenshot({ path: 'test-results/dashboard-calculated-mobile.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('JSON local, comparación y carga de escenarios', async ({ page }) => {
  await configure(page);
  await page.getByRole('link', { name: 'Escenarios', exact: true }).click();
  await page.getByLabel('Guardar la configuración actual').fill('Escenario E2E');
  await page.getByRole('button', { name: 'Guardar escenario', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Escenario E2E', exact: true })).toBeVisible();
  await page.getByRole('checkbox', { name: 'Comparar', exact: true }).check();
  await page.getByRole('button', { name: 'Comparar seleccionados (1/3)' }).click();
  await expect(
    page.getByText('Comparación terminada con resultados calculados para cada configuración.'),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Comparación calculada' })).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar JSON' }).click();
  expect((await downloadPromise).suggestedFilename()).toBe('ConstructSim-escenario.json');
  await page.getByRole('button', { name: 'Cargar', exact: true }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Escenario E2E');
  await page.getByRole('link', { name: 'Escenarios', exact: true }).click();
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Eliminar Escenario E2E' }).click();
  await expect(page.getByRole('heading', { name: 'Escenario E2E', exact: true })).toHaveCount(0);
});

test('navegación móvil sin desbordamiento y ruta inexistente', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Construir con una visión del riesgo.' }),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.getByText('Preparando la escena 3D…')).toHaveCount(0);
  await page.screenshot({ path: 'test-results/dashboard-mobile.png', fullPage: true });
  await page.goto('/no-existe');
  await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
});

test('validación estadística real y rechazo local de ciclos', async ({ page }) => {
  await page.goto('/validation');
  await page.getByLabel('Tamaño de muestra').fill('1000');
  await page.getByRole('button', { name: 'Ejecutar pruebas' }).click();
  await expect(page.getByRole('cell', { name: 'Chi-cuadrado', exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Kolmogorov–Smirnov', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Actividades (PERT)', exact: true }).click();
  await page.getByLabel('Predecesoras A', { exact: true }).fill('Q');
  await page.getByRole('button', { name: 'Aplicar cambios' }).click();
  await expect(
    page.getByText('activities: La red contiene un ciclo de precedencias.'),
  ).toBeVisible();
});

test('viajes de volqueta, pausa, retorno y salida peatonal con cronograma real', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await configure(page);
  const completed = page.waitForResponse(async (response) => {
    if (
      !response.url().includes('/api/v1/simulations/jobs/') ||
      response.request().method() !== 'GET' ||
      response.status() !== 200
    )
      return false;
    return (await response.json()).status === 'completed';
  });
  await page.getByRole('button', { name: 'Ejecutar simulación', exact: true }).click();
  const job = (await (await completed).json()) as import('../src/types/domain').SimulationJob;
  const replica = job.result!.replication;
  const excavation = replica.activities.find((a) => a.visual_key === 'excavation')!;
  await page.getByRole('link', { name: 'Tablero', exact: true }).click();
  const clock = page.getByRole('slider', { name: 'Tiempo simulado' });
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveCount(1);
  const stages: [number, string][] = [
    [0.18, 'Cargando tierra'],
    [0.23, 'Transportando tierra'],
    [0.33, 'Descargando fuera de la obra'],
    [0.42, 'Volviendo por otra carga'],
    [0.55, 'Cargando tierra'],
  ];
  for (const [progress, label] of stages) {
    await clock.fill(String(excavation.start + (excavation.end - excavation.start) * progress));
    await expect(page.getByText(`Volqueta: ${label}`, { exact: true })).toBeVisible();
    await canvas.screenshot({ path: `test-results/haulage-${progress}.png` });
  }
  const paused = await canvas.screenshot();
  await page.waitForTimeout(200);
  expect((await canvas.screenshot()).equals(paused)).toBe(true);
  await page.getByRole('button', { name: 'Ver salida del personal', exact: true }).click();
  await expect(page.getByLabel('Velocidad de reproducción')).toHaveValue('0.1');
  await expect(
    page.getByText('Personal: Saliendo por el acceso peatonal', { exact: true }),
  ).toBeVisible();
  const start = Number(await clock.inputValue());
  await expect.poll(async () => Number(await clock.inputValue())).toBeGreaterThan(start);
  await page.getByRole('button', { name: 'Pausar reproducción' }).click();
  await canvas.screenshot({ path: 'test-results/crew-leaving.png' });
  await page.getByRole('button', { name: 'Ver obra terminada', exact: true }).click();
  await expect(page.getByText('Personal: Fuera de la obra', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Ver excavación', exact: true }).click();
  await expect(page.getByLabel('Velocidad de reproducción')).toHaveValue('0.25');
  await expect(page.getByText('Volqueta: Cargando tierra', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
