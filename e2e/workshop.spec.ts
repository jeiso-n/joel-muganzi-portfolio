import { expect, test } from '@playwright/test';
import {
  resolvePublicEnv,
  validateEmailAddress,
  validateExternalUrl,
} from '../src/config/publicEnv';
import { buildWorkshopHash, parseWorkshopHash } from '../src/utils/workshopHash';

test.describe('Public environment, URL validation & hash routing', () => {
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

  test('parses and builds shareable portfolio URL hashes reliably', () => {
    expect(parseWorkshopHash('#workstation')).toEqual({
      station: 'projects',
      editorialSection: 'projects',
      workstationCategory: 'software',
    });
    expect(parseWorkshopHash('#websites')).toEqual({
      station: 'projects',
      editorialSection: 'projects',
      workstationCategory: 'websites',
    });
    expect(parseWorkshopHash('#workflows')).toEqual({
      station: 'projects',
      editorialSection: 'projects',
      workstationCategory: 'workflows',
    });
    expect(parseWorkshopHash('#in-dev')).toEqual({
      station: 'projects',
      editorialSection: 'projects',
      workstationCategory: 'in-development',
    });
    expect(parseWorkshopHash('#achievements')).toEqual({
      station: 'about',
      editorialSection: 'achievements',
      focusAchievements: true,
    });
    expect(parseWorkshopHash('#3d-workshop')).toEqual({
      station: 'overview',
      editorialSection: 'home',
      open3D: true,
    });
    expect(parseWorkshopHash('#unknown-section')).toBeNull();

    expect(buildWorkshopHash('overview')).toBe('');
    expect(buildWorkshopHash('projects', 'software')).toBe('#workstation');
    expect(buildWorkshopHash('projects', 'websites')).toBe('#websites');
    expect(buildWorkshopHash('projects', 'workflows')).toBe('#workflows');
    expect(buildWorkshopHash('projects', 'in-development')).toBe('#in-dev');
    expect(buildWorkshopHash('about', 'software', true)).toBe('#achievements');
    expect(buildWorkshopHash('tech')).toBe('#systems');
    expect(buildWorkshopHash('youtube')).toBe('#youtube');
    expect(buildWorkshopHash('contact')).toBe('#contact');
  });
});

test.describe('Joel Muganzi — Light Editorial Portfolio & Optional 3D Studio', () => {
  test('renders light mode by default, verifies all content, dark-mode toggle, optional 3D Studio & zero console errors', async ({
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

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // 1. Verify Light Mode is default (#F8F9F6 background, #20221D primary text)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    const bgColor = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bgColor).toBe('rgb(248, 249, 246)');

    // 2. Verify minimal sticky navbar & hero
    const primaryNav = page.getByRole('navigation', { name: 'Primary navigation' });
    await expect(primaryNav).toBeVisible();
    await expect(primaryNav.getByRole('link', { name: 'Projects' })).toBeVisible();
    await expect(primaryNav.getByRole('link', { name: 'About' })).toBeVisible();
    await expect(primaryNav.getByRole('link', { name: 'Skills' })).toBeVisible();
    await expect(primaryNav.getByRole('link', { name: 'Achievements' })).toBeVisible();
    await expect(primaryNav.getByRole('link', { name: 'Contact' })).toBeVisible();

    await expect(page.locator('#hero-heading')).toBeVisible();
    await expect(page.locator('.pf-hero-3d-stage canvas')).toBeVisible();
    await page.getByRole('tab', { name: /^CAD$/i }).click();
    await expect(page.locator('.pf-scroll-3d-phase')).toContainText('Exploded CAD Layers');
    await page.getByRole('tab', { name: /^Orbital$/i }).click();
    await expect(page.locator('.pf-scroll-3d-phase')).toContainText('Orbital AI Systems');
    await page.getByRole('tab', { name: /^Scroll$/i }).click();
    await expect
      .poll(() =>
        page.locator('.pf-hero-strip-thumb').evaluate((el: HTMLImageElement) => el.naturalWidth),
      )
      .toBeGreaterThan(200);

    // 3. Verify EXACT 5-project priority order (Victoria University Navigator #1 -> Musomi Manager #5)
    const softwareCards = page.locator('#projects .pf-projects-grid > article');
    await expect(softwareCards).toHaveCount(5);
    const projectHeadings = await softwareCards.locator('h3').allInnerTexts();
    expect(projectHeadings).toEqual([
      'Victoria University Navigator',
      'CodeSound Sync',
      'TAP Report',
      'Nexus',
      'Musomi Manager',
    ]);

    await expect(softwareCards.nth(0)).toContainText('PRIMARY FEATURE PROJECT');
    await expect(
      softwareCards.nth(0).getByRole('link', { name: /Live Demo/i }),
    ).toHaveAttribute('href', 'https://jeiso-n.github.io/victoria-university-navigator/');
    await expect(
      softwareCards.nth(0).getByRole('link', { name: /Source Code/i }),
    ).toHaveAttribute('href', 'https://github.com/jeiso-n/victoria-university-navigator');

    // Verify CodeSound Sync real PySide6 WebP preview decodes cleanly
    await softwareCards.nth(1).scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        softwareCards.nth(1).locator('img').evaluate((el: HTMLImageElement) => el.naturalWidth),
      )
      .toBeGreaterThan(200);

    // Verify expandable technical details toggle
    await softwareCards.nth(0).getByRole('button', { name: /Read architecture/i }).click();
    await expect(softwareCards.nth(0).locator('.pf-details-panel')).toBeVisible();

    // 3b. Websites tab (Enjo Constructions, Vee Creations, T&T Junior School)
    const projectTabs = page.locator(
      '[role="tablist"][aria-label="Filter projects by work category"] [role="tab"]',
    );
    await projectTabs.nth(1).click();
    await expect(page.getByRole('heading', { name: 'Enjo Constructions' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Vee Creations' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'T&T Junior School' })).toBeVisible();
    const websiteImgs = page.locator('#projects .pf-websites-grid img');
    await expect(websiteImgs).toHaveCount(3);
    for (let i = 0; i < 3; i += 1) {
      await websiteImgs.nth(i).scrollIntoViewIfNeeded();
      await expect
        .poll(() => websiteImgs.nth(i).evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(200);
    }

    // 3c. Workflows tab (BlenderAIStudio — workflow, not standalone app + real Blender Eevee preview)
    await projectTabs.nth(2).click();
    await expect(page.getByRole('heading', { name: 'BlenderAIStudio' })).toBeVisible();
    await expect(page.getByText(/NOT A STANDALONE APP/i)).toBeVisible();
    await expect
      .poll(() =>
        page.locator('#projects img').first().evaluate((el: HTMLImageElement) => el.naturalWidth),
      )
      .toBeGreaterThan(200);

    // 3d. In Development tab (Surgeventa)
    await projectTabs.nth(3).click();
    await expect(page.getByRole('heading', { name: 'Surgeventa' })).toBeVisible();
    await expect(page.getByRole('link', { name: /GitHub Repo/i })).toHaveAttribute(
      'href',
      'https://github.com/jeiso-n/surgeventa',
    );

    // Switch back to Featured Software
    await projectTabs.nth(0).click();

    // 4. About section — Victoria University, Cybersecurity learning, Blender 3D, SQL
    await expect(
      page.getByRole('heading', { name: 'Victoria University', exact: true }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Security-Conscious Habits' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Spatial Storytelling' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'MySQL & PostgreSQL' })).toBeVisible();

    // 5. Skills & AI-Powered Engineering — interactive pillar switch & compact skill chips
    await expect(
      page.getByRole('heading', { name: /Building With AI\. Engineering With Discipline\./i }),
    ).toBeVisible();
    await page.getByRole('tab', { name: /Cybersecurity Fundamentals/i }).click();
    await expect(page.getByText(/Input and URL validation/i)).toBeVisible();
    await expect(page.locator('#skills .pf-skill-cat-card')).toHaveCount(4);
    await page.locator('#skills').getByRole('button', { name: 'Three.js & WebGL' }).click();
    await expect(page.locator('.pf-skill-inspector')).toContainText('Victoria University Navigator');

    // 6. Achievements & Developer Communities — all 11 badges decoded + accessible modal
    const badgeCards = page.locator('#achievements-wall .pf-badge-card');
    await expect(badgeCards).toHaveCount(11);
    const badgeImgs = page.locator('#achievements-wall .pf-badge-img');
    for (let i = 0; i < 11; i += 1) {
      await badgeImgs.nth(i).scrollIntoViewIfNeeded();
      await expect
        .poll(() => badgeImgs.nth(i).evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(100);
    }

    await expect(
      page.getByRole('button', {
        name: /Inspect badge: Microsoft Pro Badge — GitHub Copilot Proficiency/i,
      }),
    ).toContainText('Microsoft / GitHub');
    await expect(
      page.getByRole('button', { name: /Inspect badge: Gemini Agent Ready/i }),
    ).toContainText('Earned date not visible');

    await page
      .getByRole('button', {
        name: /Inspect badge: Microsoft Pro Badge — GitHub Copilot Proficiency/i,
      })
      .click();
    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();
    await modal.getByRole('button', { name: /Next badge/i }).click();
    await expect(modal).toContainText('Joined the Google Developer Program');
    await page.keyboard.press('Escape');
    await expect(modal).toHaveCount(0);

    // 7. YouTube & Learning Lab — zero autoplay, click-to-play embed
    await expect(
      page.getByRole('heading', { name: /Blender 3D Animation — Four Months Behind One Minute/i }),
    ).toBeVisible();
    await expect(page.locator('#youtube iframe.pf-yt-iframe')).toHaveCount(0);
    await page.locator('#youtube').getByRole('button', { name: /Play Here/i }).first().click();
    await expect(page.locator('#youtube iframe.pf-yt-iframe')).toHaveAttribute(
      'src',
      'https://www.youtube-nocookie.com/embed/o4-yHdBj5II?rel=0',
    );
    await page.getByRole('button', { name: /Close embedded player/i }).click();
    await expect(page.locator('#youtube iframe.pf-yt-iframe')).toHaveCount(0);

    // 8. Contact section — all 6 verified channels
    const contactSection = page.locator('#contact');
    await expect(
      contactSection.getByRole('link', { name: /jeisonmuganzi255@gmail\.com/i }),
    ).toHaveAttribute('href', 'mailto:jeisonmuganzi255@gmail.com');
    await expect(contactSection.getByRole('link', { name: /github\.com\/jeiso-n/i })).toHaveAttribute(
      'href',
      'https://github.com/jeiso-n',
    );
    await expect(
      contactSection.getByRole('link', { name: /linkedin\.com\/in\/joel-muganzi-baa824451/i }),
    ).toHaveAttribute('href', 'https://linkedin.com/in/joel-muganzi-baa824451');
    await expect(
      contactSection.getByRole('link', { name: /x\.com\/jeison_muganzi/i }),
    ).toHaveAttribute('href', 'https://x.com/jeison_muganzi');
    await expect(
      contactSection.getByRole('link', { name: /youtube\.com\/@jeison_muganzi/i }),
    ).toHaveAttribute('href', 'https://www.youtube.com/@jeison_muganzi');
    await expect(
      contactSection.getByRole('link', { name: /tiktok\.com\/@jeiso_n/i }),
    ).toHaveAttribute('href', 'https://www.tiktok.com/@jeiso_n');

    // 9. Optional Dark Mode toggle works across the app and toggles back to light
    const themeToggle = page.getByRole('button', { name: /Switch to dark mode/i });
    await themeToggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(darkBg).toBe('rgb(19, 21, 18)');
    await page.getByRole('button', { name: /Switch to light mode/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // Desktop floating Back-to-Top button appears when scrolled down
    await page.evaluate(() => window.scrollTo(0, 900));
    await expect(page.getByRole('button', { name: 'Scroll back to top' })).toBeVisible();
    await page.getByRole('button', { name: 'Scroll back to top' }).click();

    // 10. Optional Interactive 3D Studio stays strictly in high-contrast Dark Mode (no broken 3D Light Mode)
    await primaryNav.getByRole('button', { name: /3D Studio/i }).click();
    await expect(page.locator('.workshop-canvas-host canvas')).toBeVisible();
    await expect(page.getByRole('button', { name: /Switch 3D studio to light mode/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Switch 3D studio to dark mode/i })).toHaveCount(0);
    await page.getByRole('button', { name: /Exit 3D Studio/i }).click();
    await expect(page.locator('#hero-heading')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('works cleanly at mobile (390px) and tablet (768px) widths with no horizontal overflow', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await expect(page.locator('#hero-heading')).toBeVisible();
    const mobile3DCanvas = page.locator('.pf-hero-3d-stage canvas');
    await expect(mobile3DCanvas).toBeVisible();
    const mobileCanvasBox = await mobile3DCanvas.boundingBox();
    expect(mobileCanvasBox?.width ?? 0).toBeGreaterThan(240);
    expect(mobileCanvasBox?.height ?? 0).toBeGreaterThan(180);

    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(mobileOverflow).toBe(false);

    // Mobile bottom thumb-dock is visible and jumps straight to Projects; Projects card stays fully visible (never opacity 0.01)
    const mobileDock = page.getByRole('navigation', { name: 'Quick mobile navigation' });
    await expect(mobileDock).toBeVisible();
    await mobileDock.getByRole('button', { name: 'Projects' }).click();
    await page.waitForTimeout(350);
    const cardOpacity = await page
      .locator('#projects .pf-project-card')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).opacity));
    expect(cardOpacity).toBeGreaterThanOrEqual(0.9);

    // Mobile bottom thumb-dock jumps straight to Badges and Top cleanly
    await mobileDock.getByRole('button', { name: 'Badges' }).click();
    await expect(page.locator('#achievements-wall .pf-badge-card').first()).toBeVisible();
    await mobileDock.getByRole('button', { name: 'Top' }).click();

    // Mobile hamburger drawer opens & navigates
    await page.getByRole('button', { name: /Open navigation menu/i }).click();
    await expect(page.locator('.pf-mobile-drawer.is-open')).toBeVisible();
    await page.locator('.pf-mobile-drawer').getByRole('link', { name: 'Projects' }).click();
    await expect(page.locator('.pf-mobile-drawer.is-open')).toHaveCount(0);

    // Tablet viewport check
    await page.setViewportSize({ width: 768, height: 1024 });
    const tabletOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(tabletOverflow).toBe(false);

    expect(errors).toEqual([]);
  });

  test('supports direct URL hash deep-linking and Open Graph metadata', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto('/#workflows');
    await expect(page.getByRole('heading', { name: 'BlenderAIStudio' })).toBeVisible();
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://jeiso-n.github.io/joel-muganzi-portfolio/og-preview.jpg',
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    );

    await page.goto('/#websites');
    await expect(page.getByRole('heading', { name: 'Enjo Constructions' })).toBeVisible();

    await page.goto('/#achievements');
    await expect(page.locator('#achievements-wall .pf-badge-card')).toHaveCount(11);

    expect(errors).toEqual([]);
  });
});
