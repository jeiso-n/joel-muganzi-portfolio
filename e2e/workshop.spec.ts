import { expect, test } from '@playwright/test';
import {
  resolvePublicEnv,
  validateEmailAddress,
  validateExternalUrl,
} from '../src/config/publicEnv';
import { buildWorkshopHash, parseWorkshopHash } from '../src/utils/workshopHash';

test.describe('Public environment, URL validation & 3D hash routing', () => {
  test('validates external URLs, emails, and env fallbacks safely', () => {
    expect(validateExternalUrl('https://github.com/jeiso-n')).toBe('https://github.com/jeiso-n');
    expect(validateExternalUrl('tiktok.com/@jeiso_n')).toBe('https://tiktok.com/@jeiso_n');
    expect(validateExternalUrl('javascript:alert(1)')).toBeNull();
    expect(validateExternalUrl('data:text/html,boom')).toBeNull();
    expect(validateExternalUrl('not-a-valid-host')).toBeNull();

    expect(validateEmailAddress('jeisonmuganzi255@gmail.com')).toBe('jeisonmuganzi255@gmail.com');
    expect(validateEmailAddress('invalid-email')).toBeNull();

    const fallbackEnv = resolvePublicEnv({});
    expect(fallbackEnv.name).toBe('Joel Muganzi');
    expect(fallbackEnv.email).toBe('jeisonmuganzi255@gmail.com');
    expect(fallbackEnv.githubUrl).toBe('https://github.com/jeiso-n');
    expect(fallbackEnv.tiktokUrl).toBe('https://www.tiktok.com/@jeiso_n');
    expect(fallbackEnv.navigatorDemoUrl).toBe(
      'https://jeiso-n.github.io/victoria-university-navigator/',
    );

    const customEnv = resolvePublicEnv({
      VITE_PUBLIC_NAME: 'Test Builder',
      VITE_PUBLIC_TIKTOK_URL: 'tiktok.com/@custom',
      VITE_PUBLIC_X_URL: 'javascript:void(0)',
    });
    expect(customEnv.name).toBe('Test Builder');
    expect(customEnv.tiktokUrl).toBe('https://tiktok.com/@custom');
    expect(customEnv.xUrl).toBeNull();
  });

  test('parses and builds shareable 3D workshop URL hashes reliably', () => {
    expect(parseWorkshopHash('#workstation')).toEqual({
      station: 'projects',
      workstationCategory: 'software',
    });
    expect(parseWorkshopHash('#websites')).toEqual({
      station: 'projects',
      workstationCategory: 'websites',
    });
    expect(parseWorkshopHash('#workflows')).toEqual({
      station: 'projects',
      workstationCategory: 'workflows',
    });
    expect(parseWorkshopHash('#in-dev')).toEqual({
      station: 'projects',
      workstationCategory: 'in-development',
    });
    expect(parseWorkshopHash('#achievements')).toEqual({
      station: 'about',
      focusAchievements: true,
    });
    expect(parseWorkshopHash('#3d-workshop')).toEqual({
      station: 'overview',
    });
    expect(parseWorkshopHash('#systems')).toEqual({
      station: 'tech',
    });
    expect(parseWorkshopHash('#youtube')).toEqual({
      station: 'youtube',
    });
    expect(parseWorkshopHash('#contact')).toEqual({
      station: 'contact',
    });
    expect(parseWorkshopHash('#unknown-section')).toBeNull();
    expect(parseWorkshopHash('')).toBeNull();

    expect(buildWorkshopHash('overview')).toBe('');
    expect(buildWorkshopHash('projects', 'software')).toBe('#workstation');
    expect(buildWorkshopHash('projects', 'websites')).toBe('#websites');
    expect(buildWorkshopHash('projects', 'workflows')).toBe('#workflows');
    expect(buildWorkshopHash('projects', 'in-development')).toBe('#in-dev');
    expect(buildWorkshopHash('about')).toBe('#about');
    expect(buildWorkshopHash('about', 'software', true)).toBe('#achievements');
    expect(buildWorkshopHash('tech')).toBe('#systems');
    expect(buildWorkshopHash('youtube')).toBe('#youtube');
    expect(buildWorkshopHash('contact')).toBe('#contact');
  });
});

test.describe('Joel Muganzi — 3D-Direct Digital Workshop E2E', () => {
  test('renders 3D-direct studio on desktop (1440x900), traverses all 5 stations & verifies zero console/page errors', async ({
    page,
  }) => {
    // Full 1440x900 WebGL + postprocessing scene under SwiftShader CPU rendering needs extra headroom across 18+ real user interactions
    test.setTimeout(240_000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // 1. 3D canvas renders immediately with zero 2D editorial page or blocking intro overlay
    const canvas = page.locator('.workshop-canvas-host canvas');
    await expect(canvas).toBeVisible();
    const canvasBox = await canvas.boundingBox();
    expect(canvasBox?.width ?? 0).toBeGreaterThanOrEqual(1200);
    expect(canvasBox?.height ?? 0).toBeGreaterThanOrEqual(700);

    await expect(page.locator('#hero-heading')).toHaveCount(0);
    await expect(page.locator('.intro-overlay')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /2D View/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Exit 3D Studio/i })).toHaveCount(0);

    // 2. Top brand pill, unified top-right utility pill, OverviewCard, 5 hotspots, 6-item dock
    const brandPill = page.locator('.hud-brand-btn');
    await expect(brandPill).toBeVisible();
    await expect(brandPill).toContainText('Joel Muganzi');

    const utilityPill = page.getByRole('toolbar', { name: 'Studio controls' });
    await expect(utilityPill).toBeVisible();
    const pinsBtn = utilityPill.getByRole('button', { name: /Pins/i });
    const audioBtn = utilityPill.getByRole('button', { name: /Audio/i });
    const resetBtn = utilityPill.getByRole('button', { name: /Reset 3D camera/i });
    const shortcutsBtn = utilityPill.getByRole('button', { name: 'Keyboard shortcuts' });
    await expect(pinsBtn).toBeVisible();
    await expect(audioBtn).toBeVisible();
    await expect(resetBtn).toBeVisible();
    await expect(shortcutsBtn).toBeVisible();

    const overviewCard = page.locator('.overview-card');
    await expect(overviewCard).toBeVisible();
    await expect(
      overviewCard.getByRole('button', { name: /Explore Workstation/i }),
    ).toBeVisible();
    await expect(overviewCard.getByRole('button', { name: /About & 11 Badges/i })).toBeVisible();

    await expect(page.locator('.hotspot-pin')).toHaveCount(5);
    await expect(page.locator('.hud-dock .dock-item')).toHaveCount(6);

    // 3. Minimize & expand OverviewCard
    await overviewCard.getByRole('button', { name: 'Minimize welcome card' }).click();
    await expect(overviewCard).toHaveCount(0);
    const expandPill = page.locator('.overview-pill-toggle');
    await expect(expandPill).toBeVisible();
    await expandPill.click();
    await expect(overviewCard).toBeVisible();

    // 4. Keyboard Shortcuts popover opens & closes via Escape
    await shortcutsBtn.click();
    const shortcutsDialog = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
    await expect(shortcutsDialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(shortcutsDialog).toHaveCount(0);
    await expect(overviewCard).toBeVisible();

    // 5. Toggle Studio Audio on & back off
    await expect(audioBtn).toHaveAttribute('aria-pressed', 'false');
    await audioBtn.click();
    await expect(audioBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(audioBtn.locator('.audio-bars')).toBeVisible();
    await audioBtn.click();
    await expect(audioBtn).toHaveAttribute('aria-pressed', 'false');
    await expect(audioBtn.locator('.audio-bars')).toHaveCount(0);

    // 6. Station 01 — Workstation (Software, Websites, Workflows, In Dev)
    await overviewCard.getByRole('button', { name: /Explore Workstation/i }).click();
    const projectsDrawer = page.locator('.station-drawer[data-station="projects"]');
    await expect(projectsDrawer).toBeVisible();

    const categoryBar = projectsDrawer.getByRole('tablist', {
      name: 'Workstation portfolio categories',
    });
    const categoryTabs = categoryBar.getByRole('tab');
    await expect(categoryTabs).toHaveCount(4);
    await expect(categoryTabs.nth(0)).toContainText('Software');
    await expect(categoryTabs.nth(1)).toContainText('Websites');
    await expect(categoryTabs.nth(2)).toContainText('Workflows');
    await expect(categoryTabs.nth(3)).toContainText('In Dev');

    // Exact 5-project priority order
    const projectTabNames = await projectsDrawer
      .locator('[role="tablist"][aria-label="Select a software project"] .project-tab-name')
      .allInnerTexts();
    expect(projectTabNames).toEqual([
      'Victoria University Navigator',
      'CodeSound Sync',
      'TAP Report',
      'Nexus',
      'Musomi Manager',
    ]);

    // Victoria University Navigator has ONLY ONE Explore Live Project CTA & decoded WebP preview
    const liveProjectLinks = projectsDrawer.getByRole('link', { name: /Explore Live Project/i });
    await expect(liveProjectLinks).toHaveCount(1);
    await expect(liveProjectLinks.first()).toHaveAttribute(
      'href',
      'https://jeiso-n.github.io/victoria-university-navigator/',
    );
    await expect
      .poll(() =>
        projectsDrawer
          .locator('.project-preview-img')
          .first()
          .evaluate((el: HTMLImageElement) =>
            el.complete && el.getAttribute('src')?.includes('vu-navigator-3d.webp')
              ? el.naturalWidth
              : 0,
          ),
      )
      .toBeGreaterThan(200);

    // Websites tab — all 3 websites decode crisp WebP previews
    await categoryBar.getByRole('tab', { name: /Websites/i }).click();
    const websiteTabs = projectsDrawer.locator(
      '[role="tablist"][aria-label="Select a website showcase"] [role="tab"]',
    );
    await expect(websiteTabs).toHaveCount(3);
    const expectedWebsites = [
      { name: 'Enjo Constructions', file: 'enjo-constructions.webp' },
      { name: 'Vee Creations', file: 'vee-creations.webp' },
      { name: 'T&T Junior School', file: 'tt-junior-school.webp' },
    ];
    for (let i = 0; i < expectedWebsites.length; i += 1) {
      if (i > 0) {
        await websiteTabs.nth(i).click();
      }
      await expect(
        projectsDrawer.getByRole('heading', { name: expectedWebsites[i].name, exact: true }),
      ).toBeVisible();
      await expect
        .poll(() =>
          projectsDrawer
            .locator('.project-preview-img')
            .first()
            .evaluate(
              (el: HTMLImageElement, file) =>
                el.complete && el.getAttribute('src')?.includes(file) ? el.naturalWidth : 0,
              expectedWebsites[i].file,
            ),
        )
        .toBeGreaterThan(200);
    }

    // Workflows tab — BlenderAIStudio with decoded WebP preview
    await categoryBar.getByRole('tab', { name: /Workflows/i }).click();
    await expect(
      projectsDrawer.getByRole('heading', { name: 'BlenderAIStudio', exact: true }),
    ).toBeVisible();
    await expect
      .poll(() =>
        projectsDrawer
          .locator('.project-preview-img')
          .first()
          .evaluate((el: HTMLImageElement) =>
            el.complete && el.getAttribute('src')?.includes('blender-ai-studio.webp')
              ? el.naturalWidth
              : 0,
          ),
      )
      .toBeGreaterThan(200);

    // In Dev tab — Surgeventa repository link
    await categoryBar.getByRole('tab', { name: /In Dev/i }).click();
    await expect(
      projectsDrawer.getByRole('heading', { name: 'Surgeventa', exact: true }),
    ).toBeVisible();
    await expect(
      projectsDrawer.getByRole('link', { name: /View GitHub Repository/i }),
    ).toHaveAttribute('href', 'https://github.com/jeiso-n/surgeventa');

    // 7. Station 02 — Field Notebook via Drawer Next button
    await projectsDrawer.getByRole('button', { name: 'Next station' }).click();
    const aboutDrawer = page.locator('.station-drawer[data-station="about"]');
    await expect(aboutDrawer).toBeVisible();
    await expect(aboutDrawer.locator('#station-drawer-title')).toHaveText('Field Notebook');

    await expect(aboutDrawer).toContainText('Victoria University');
    await expect(aboutDrawer).toContainText('Independent Cybersecurity Fundamentals Learning');
    await expect(aboutDrawer).toContainText('Blender');

    // All 11 genuine badges decoded
    const badgeCards = aboutDrawer.locator('#achievements-wall .badge-card');
    await expect(badgeCards).toHaveCount(11);
    const badgeImages = aboutDrawer.locator('#achievements-wall .badge-art-img');
    for (let i = 0; i < 11; i += 1) {
      await badgeImages.nth(i).evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await expect
        .poll(() =>
          badgeImages
            .nth(i)
            .evaluate((el: HTMLImageElement) => (el.complete ? el.naturalWidth : 0)),
        )
        .toBeGreaterThan(100);
    }

    // Badge detail modal: open -> Next badge -> Escape closes modal WITHOUT closing drawer
    const copilotBadgeBtn = aboutDrawer.getByRole('button', {
      name: /Inspect badge: Microsoft Pro Badge — GitHub Copilot Proficiency/i,
    });
    await copilotBadgeBtn.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await copilotBadgeBtn.click();
    const badgeModal = page.getByRole('dialog');
    await expect(badgeModal).toBeVisible();
    await expect(badgeModal).toContainText('Microsoft Pro Badge — GitHub Copilot Proficiency');
    await badgeModal.getByRole('button', { name: 'Next badge' }).click();
    await expect(badgeModal).toContainText('Joined the Google Developer Program');
    await page.keyboard.press('Escape');
    await expect(page.locator('.badge-modal')).toHaveCount(0);
    await expect(aboutDrawer).toBeVisible();

    // 8. Station 03 — Systems Wall via keyboard `3`
    await page.keyboard.press('3');
    const techDrawer = page.locator('.station-drawer[data-station="tech"]');
    await expect(techDrawer).toBeVisible();
    await expect(techDrawer.locator('#station-drawer-title')).toHaveText('Systems Wall');

    await techDrawer.getByRole('tab', { name: /Cybersecurity Fundamentals/i }).click();
    await expect(techDrawer.locator('#pillar-detail-panel')).toContainText(
      /Input and URL validation/i,
    );

    // Click Three.js & WebGL -> Victoria University Navigator chip jumps back to Workstation
    const threeJsCard = techDrawer.locator('.tech-card', { hasText: 'Three.js & WebGL' });
    await threeJsCard.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await threeJsCard.getByRole('button', { name: /Victoria University Navigator/i }).click();
    await expect(projectsDrawer).toBeVisible();
    await expect(
      projectsDrawer.getByRole('heading', { name: 'Victoria University Navigator', exact: true }),
    ).toBeVisible();

    // 9. Station 04 — YouTube Wall via keyboard `4`
    await page.keyboard.press('4');
    const youtubeDrawer = page.locator('.station-drawer[data-station="youtube"]');
    await expect(youtubeDrawer).toBeVisible();
    await expect(youtubeDrawer.locator('#station-drawer-title')).toHaveText('YouTube Wall');

    await expect(
      youtubeDrawer.getByRole('heading', {
        name: /Blender 3D Animation — Four Months Behind One Minute/i,
      }),
    ).toBeVisible();
    await expect(youtubeDrawer.locator('iframe.yt-embed-iframe')).toHaveCount(0);

    await youtubeDrawer.getByRole('button', { name: /Play Here/i }).first().click();
    await expect(youtubeDrawer.locator('iframe.yt-embed-iframe')).toHaveAttribute(
      'src',
      'https://www.youtube-nocookie.com/embed/o4-yHdBj5II?rel=0',
    );
    await youtubeDrawer.getByRole('button', { name: /Close embedded player/i }).click();
    await expect(youtubeDrawer.locator('iframe.yt-embed-iframe')).toHaveCount(0);

    // 10. Station 05 — Comms Console via keyboard `5`
    await page.keyboard.press('5');
    const contactDrawer = page.locator('.station-drawer[data-station="contact"]');
    await expect(contactDrawer).toBeVisible();
    await expect(contactDrawer.locator('#station-drawer-title')).toHaveText('Comms Console');

    // Direct email hero link + Copy email address button
    await expect(
      contactDrawer.locator('.channel-hero-email a[href="mailto:jeisonmuganzi255@gmail.com"]'),
    ).toBeVisible();
    await expect(
      contactDrawer.getByRole('button', { name: 'Copy email address' }),
    ).toBeVisible();

    // All 5 social channel links
    await expect(contactDrawer.locator('a[href="https://github.com/jeiso-n"]')).toBeVisible();
    await expect(contactDrawer.locator('a[href="https://x.com/jeison_muganzi"]')).toBeVisible();
    await expect(
      contactDrawer.locator('a[href="https://linkedin.com/in/joel-muganzi-baa824451"]'),
    ).toBeVisible();
    await expect(
      contactDrawer.locator('a[href="https://www.youtube.com/@jeison_muganzi"]'),
    ).toBeVisible();
    await expect(
      contactDrawer.locator('a[href="https://www.tiktok.com/@jeiso_n"]'),
    ).toBeVisible();

    // Collaboration Brief Composer
    await expect(
      contactDrawer.getByRole('heading', { name: 'Collaboration Brief Composer' }),
    ).toBeVisible();
    await expect(contactDrawer.locator('#brief-name')).toBeVisible();
    await expect(contactDrawer.locator('#brief-topic')).toBeVisible();
    await expect(contactDrawer.locator('#brief-message')).toBeVisible();
    await expect(contactDrawer.getByRole('button', { name: /Open Email Draft/i })).toBeVisible();
    await expect(contactDrawer.getByRole('button', { name: /Copy Brief/i })).toBeVisible();

    // 11. Pressing Escape returns cleanly to studio overview
    await page.keyboard.press('Escape');
    await expect(page.locator('.station-drawer')).toHaveCount(0);
    await expect(overviewCard).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('works cleanly at mobile (390x844) and tablet (768x1024) widths with zero overflow or errors', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // Mobile (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const canvas = page.locator('.workshop-canvas-host canvas');
    await expect(canvas).toBeVisible();
    const mobileCanvasBox = await canvas.boundingBox();
    expect(mobileCanvasBox?.width ?? 0).toBeGreaterThanOrEqual(350);
    expect(mobileCanvasBox?.height ?? 0).toBeGreaterThanOrEqual(750);

    const hasMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasMobileOverflow).toBe(false);

    // OverviewCard starts collapsed on mobile so the 3D room is unobstructed
    const expandPill = page.locator('.overview-pill-toggle');
    await expect(expandPill).toBeVisible();
    await expect(page.locator('.overview-card')).toHaveCount(0);

    // Tapping collapsed pill expands OverviewCard
    await expandPill.click();
    await expect(page.locator('.overview-card')).toBeVisible();

    // Mobile dock fits strictly within viewport width with zero overflow
    const dock = page.locator('.hud-dock');
    await expect(dock).toBeVisible();
    const dockBox = await dock.boundingBox();
    expect(dockBox?.x ?? -1).toBeGreaterThanOrEqual(0);
    expect((dockBox?.x ?? 0) + (dockBox?.width ?? 0)).toBeLessThanOrEqual(391);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);

    // Opening Workstation drawer on mobile
    await dock.getByRole('button', { name: 'Workstation' }).click();
    await expect(page.locator('.station-drawer[data-station="projects"]')).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);

    // Opening Field Notebook drawer on mobile
    await dock.getByRole('button', { name: 'Field Notebook' }).click();
    await expect(page.locator('.station-drawer[data-station="about"]')).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);

    // Tablet (768x1024)
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    await expect(canvas).toBeVisible();
    const tabletCanvasBox = await canvas.boundingBox();
    expect(tabletCanvasBox?.width ?? 0).toBeGreaterThanOrEqual(700);
    expect(tabletCanvasBox?.height ?? 0).toBeGreaterThanOrEqual(900);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('supports direct URL hash deep-linking and verifies Open Graph metadata', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.setViewportSize({ width: 1280, height: 800 });

    // /#workflows -> Workstation open on BlenderAIStudio + OG & theme metadata
    await page.goto('/#workflows');
    const projectsDrawer = page.locator('.station-drawer[data-station="projects"]');
    await expect(projectsDrawer).toBeVisible();
    await expect(
      projectsDrawer.getByRole('heading', { name: 'BlenderAIStudio', exact: true }),
    ).toBeVisible();

    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://jeiso-n.github.io/joel-muganzi-portfolio/og-preview.jpg',
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    );
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#0B0D12');

    // /#websites -> Workstation open on Enjo Constructions
    await page.goto('/#websites');
    await expect(projectsDrawer).toBeVisible();
    await expect(
      projectsDrawer.getByRole('heading', { name: 'Enjo Constructions', exact: true }),
    ).toBeVisible();

    // /#achievements -> Field Notebook open with all 11 badges visible
    await page.goto('/#achievements');
    const aboutDrawer = page.locator('.station-drawer[data-station="about"]');
    await expect(aboutDrawer).toBeVisible();
    await expect(aboutDrawer.locator('#achievements-wall .badge-card')).toHaveCount(11);
    await expect(aboutDrawer.locator('#achievements-wall .badge-card').first()).toBeVisible();

    // /#youtube -> YouTube Wall drawer open
    await page.goto('/#youtube');
    const youtubeDrawer = page.locator('.station-drawer[data-station="youtube"]');
    await expect(youtubeDrawer).toBeVisible();
    await expect(youtubeDrawer.locator('#station-drawer-title')).toHaveText('YouTube Wall');

    // /#contact -> Comms Console drawer open
    await page.goto('/#contact');
    const contactDrawer = page.locator('.station-drawer[data-station="contact"]');
    await expect(contactDrawer).toBeVisible();
    await expect(contactDrawer.locator('#station-drawer-title')).toHaveText('Comms Console');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
