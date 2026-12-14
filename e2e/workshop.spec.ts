import { expect, test } from '@playwright/test';
import {
  resolvePublicEnv,
  validateEmailAddress,
  validateExternalUrl,
} from '../src/config/publicEnv';
import { buildWorkshopHash, parseWorkshopHash } from '../src/utils/workshopHash';

test.describe('Public environment & URL validation', () => {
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

  test('parses and builds shareable workshop URL hashes reliably', () => {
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
    expect(parseWorkshopHash('#youtube')).toEqual({ station: 'youtube' });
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

test.describe('Joel Muganzi — Digital Workshop Portfolio', () => {
  test('verifies 5-project priority order, AI/Blender/YouTube sections, 6 contact channels & zero console errors', async ({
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

    // 1. Intro sequence
    await expect(page.getByRole('heading', { name: 'Joel Muganzi' })).toBeVisible();
    const startBtn = page.getByRole('button', { name: /Start Experience/i });
    await expect(startBtn).toBeEnabled();
    // Enter workshop (automatically activates chill ambient music on user gesture)
    await startBtn.click();

    const musicBtn = page.getByRole('button', { name: /Music On/i });
    await expect(musicBtn).toBeVisible();
    await expect(musicBtn).toHaveAttribute('aria-pressed', 'true');
    await musicBtn.click();
    await expect(page.getByRole('button', { name: /Music Off/i })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    // 2. Verify 3D canvas & overview hotspots
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThan(800);
    expect(box?.height ?? 0).toBeGreaterThan(500);
    await expect(page.getByRole('button', { name: /Inspect Workstation/i })).toBeVisible();

    // 3. Workstation — verify EXACT 5-project order with Victoria University Navigator FIRST and Musomi Manager LAST
    await page.getByRole('button', { name: /01\s*Workstation/i }).click();
    const projectTabs = page.locator('[role="tablist"][aria-label="Select a software project"] [role="tab"]');
    await expect(projectTabs).toHaveCount(5);

    const tabTexts = await projectTabs.allInnerTexts();
    expect(tabTexts[0]).toContain('Victoria University Navigator');
    expect(tabTexts[1]).toContain('CodeSound Sync');
    expect(tabTexts[2]).toContain('TAP Report');
    expect(tabTexts[3]).toContain('Nexus');
    expect(tabTexts[4]).toContain('Musomi Manager');

    // Primary feature project details, live preview image, and dual CTAs
    await expect(page.getByText('PRIMARY FEATURE PROJECT')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Victoria University Navigator' })).toBeVisible();
    const previewImg = page.locator('.project-preview-img');
    await expect(previewImg).toBeVisible();
    await expect
      .poll(() => previewImg.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(200);

    await expect(page.getByRole('link', { name: /Explore Live Project/i }).first()).toHaveAttribute(
      'href',
      'https://jeiso-n.github.io/victoria-university-navigator/',
    );
    await expect(page.getByRole('link', { name: /View Source Code/i }).first()).toHaveAttribute(
      'href',
      'https://github.com/jeiso-n/victoria-university-navigator',
    );

    // Inspect remaining 4 projects in order (including CodeSound Sync real desktop WebP preview)
    await projectTabs.nth(1).click();
    await expect(page.getByRole('heading', { name: 'CodeSound Sync' })).toBeVisible();
    await expect
      .poll(() =>
        page.locator('.project-preview-img').evaluate((el: HTMLImageElement) => el.naturalWidth),
      )
      .toBeGreaterThan(200);
    await expect(page.getByRole('link', { name: /View Source Code/i })).toHaveAttribute(
      'href',
      'https://github.com/jeiso-n/CodeSoundSync',
    );

    await projectTabs.nth(2).click();
    await expect(page.getByRole('heading', { name: 'TAP Report' })).toBeVisible();
    await expect(page.getByText(/Private repository/i).first()).toBeVisible();

    await projectTabs.nth(3).click();
    await expect(page.getByRole('heading', { name: 'Nexus' })).toBeVisible();
    await expect(page.getByRole('link', { name: /View Source Code/i })).toHaveAttribute(
      'href',
      'https://github.com/jeiso-n/Nexus',
    );

    await projectTabs.nth(4).click();
    await expect(page.getByRole('heading', { name: 'Musomi Manager' })).toBeVisible();
    await expect(page.getByRole('link', { name: /View Source Code/i })).toHaveAttribute(
      'href',
      'https://github.com/jeiso-n/musomi-manager',
    );

    // 3b. Websites & Digital Experiences category (Enjo Constructions, Vee Creations, T&T Junior School)
    const workstationCats = page.locator(
      '[role="tablist"][aria-label="Workstation portfolio categories"] [role="tab"]',
    );
    await workstationCats.nth(1).click();
    await expect(page.getByRole('heading', { name: 'Enjo Constructions' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Visit Website/i })).toHaveAttribute(
      'href',
      'https://enjocontructions.netlify.app/',
    );
    await expect
      .poll(() =>
        page.locator('.project-preview-img').evaluate((el: HTMLImageElement) => el.naturalWidth),
      )
      .toBeGreaterThan(200);

    await page.getByRole('tab', { name: /Vee Creations/i }).click();
    await expect(page.getByRole('heading', { name: 'Vee Creations' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Visit Website/i })).toHaveAttribute(
      'href',
      'https://jeiso-n.github.io/vee-creations/',
    );

    await page.getByRole('tab', { name: /T&T Junior School/i }).click();
    await expect(page.getByRole('heading', { name: 'T&T Junior School' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Visit Website/i })).toHaveAttribute(
      'href',
      'https://tandtjuniorschool.com/',
    );

    // 3c. Creative Production Workflows category (BlenderAIStudio — workflow with real Blender Eevee preview)
    await workstationCats.nth(2).click();
    await expect(page.getByRole('heading', { name: 'BlenderAIStudio' })).toBeVisible();
    await expect(page.getByText(/NOT A STANDALONE APP/i)).toBeVisible();
    await expect
      .poll(() =>
        page.locator('.project-preview-img').evaluate((el: HTMLImageElement) => el.naturalWidth),
      )
      .toBeGreaterThan(200);
    await expect(page.getByRole('link', { name: /View Workflow Repository/i })).toHaveAttribute(
      'href',
      'https://github.com/jeiso-n/BlenderAIStudio',
    );

    // 3d. Currently in Development category (Surgeventa)
    await workstationCats.nth(3).click();
    await expect(page.getByRole('heading', { name: 'Surgeventa' })).toBeVisible();
    await expect(page.getByText(/In Development/i).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /View GitHub Repository/i })).toHaveAttribute(
      'href',
      'https://github.com/jeiso-n/surgeventa',
    );

    // 4. Field Notebook — education, cybersecurity learning, Blender 3D story, YouTube Learning Lab & 11 Developer Achievements
    await page.keyboard.press('2');
    await expect(page.getByRole('heading', { name: 'Field Notebook' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: /Achievements & Developer Communities/i }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: /View Google Developer Profile/i }).first(),
    ).toHaveAttribute('href', 'https://me.developers.google.com/u/me');

    // Verify all 11 badge cards are rendered and all 11 extracted PNG images decode cleanly
    const badgeCards = page.locator('#achievements-wall .badge-card');
    await expect(badgeCards).toHaveCount(11);
    const badgeImgs = page.locator('#achievements-wall .badge-art-img');
    await expect(badgeImgs).toHaveCount(11);
    for (let i = 0; i < 11; i += 1) {
      await badgeImgs.nth(i).scrollIntoViewIfNeeded();
      await expect
        .poll(() => badgeImgs.nth(i).evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(100);
    }

    // Verify key badges, ecosystems, and honest dates
    await expect(
      page.getByRole('button', {
        name: /Inspect badge: Microsoft Pro Badge — GitHub Copilot Proficiency/i,
      }),
    ).toContainText('Microsoft / GitHub');
    await expect(
      page.getByRole('button', { name: /Inspect badge: GDG Events/i }),
    ).toContainText('DevFest Kampala 2026');
    await expect(
      page.getByRole('button', { name: /Inspect badge: DevFest 2026 Attendee/i }),
    ).toContainText('October 31, 2026');
    await expect(
      page.getByRole('button', { name: /Inspect badge: Gemini Agent Ready/i }),
    ).toContainText('Earned date not visible');

    // Verify category filtering & accessible Badge Detail Modal (Escape closes modal without closing drawer)
    await page.getByRole('tab', { name: /AI & Development Tools/i }).click();
    await expect(badgeCards).toHaveCount(3);
    await page.getByRole('tab', { name: /All \(11\)/i }).click();
    await expect(badgeCards).toHaveCount(11);

    await page
      .getByRole('button', {
        name: /Inspect badge: Microsoft Pro Badge — GitHub Copilot Proficiency/i,
      })
      .click();
    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();
    await expect(modal).toContainText('Microsoft / GitHub');
    await modal.getByRole('button', { name: /Next badge/i }).click();
    await expect(modal).toContainText('Joined the Google Developer Program');
    await page.keyboard.press('Escape');
    await expect(modal).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Field Notebook' })).toBeVisible();

    await expect(
      page.getByText(/Software Engineering Studies — Victoria University/i),
    ).toBeVisible();
    await expect(page.getByText(/Independent Cybersecurity Fundamentals Learning/i)).toBeVisible();
    await expect(page.getByText(/3D & Digital Creativity — Blender and Visual Storytelling/i)).toBeVisible();
    await expect(page.getByText(/MySQL Workbench Beginner Tutorial Series/i)).toBeVisible();

    await expect(page.getByRole('link', { name: /Primary Keys In MySQL Workbench/i })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=SOe3XJszoKc',
    );
    await expect(page.getByRole('link', { name: /Visit YouTube Channel/i })).toHaveAttribute(
      'href',
      'https://www.youtube.com/@jeison_muganzi',
    );

    // 5. Systems Wall — AI-Powered Engineering + Verified Stack + jump back to Navigator
    await page.getByRole('button', { name: /03\s*Systems Wall/i }).click();
    await expect(
      page.getByRole('heading', { name: /Building With AI\. Engineering With Discipline\./i }),
    ).toBeVisible();
    await page.getByRole('tab', { name: /Cybersecurity Fundamentals/i }).click();
    await expect(page.getByText(/Input and URL validation/i)).toBeVisible();

    await page.getByRole('tab', { name: 'Frontend & 3D' }).click();
    await expect(page.getByText('Blender (Creative Background)')).toBeVisible();
    await page.getByRole('button', { name: 'Victoria University Navigator' }).first().click();
    await expect(page.getByRole('heading', { name: 'Victoria University Navigator' })).toBeVisible();

    // 6. YouTube Wall Media Station — verify glowing pin, Blender 4-month spotlight, Kali Linux, John the Ripper, MySQL tutorials, and click-to-play embed
    await page.getByRole('button', { name: /04\s*YouTube Wall/i }).click();
    await expect(page.getByRole('heading', { name: 'YouTube Wall' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: /Blender 3D Animation — Four Months Behind One Minute/i }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: /Watch on YouTube/i }).first(),
    ).toHaveAttribute('href', 'https://youtu.be/o4-yHdBj5II');

    // Verify zero autoplay before user clicks Play, then verify click-to-play official embed
    await expect(page.locator('iframe.yt-embed-iframe')).toHaveCount(0);
    await page.getByRole('button', { name: /Play Here/i }).first().click();
    await expect(page.locator('iframe.yt-embed-iframe')).toHaveAttribute(
      'src',
      'https://www.youtube-nocookie.com/embed/o4-yHdBj5II?rel=0',
    );
    await page.getByRole('button', { name: /Close embedded player/i }).click();
    await expect(page.locator('iframe.yt-embed-iframe')).toHaveCount(0);

    // Verify Cybersecurity, Linux, and Database Tutorials categories & supplied video links
    await page.getByRole('tab', { name: 'Cybersecurity' }).click();
    await expect(
      page.getByRole('heading', { name: /John the Ripper Password Cracking Demonstration/i }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: /Watch on YouTube/i })).toHaveAttribute(
      'href',
      'https://youtu.be/JQ5HfuUe6pg',
    );

    await page.getByRole('tab', { name: 'Linux' }).click();
    await expect(page.getByRole('heading', { name: /Introduction to Kali Linux/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Watch on YouTube/i })).toHaveAttribute(
      'href',
      'https://youtu.be/ZTe_zz4czzg',
    );

    await page.getByRole('tab', { name: 'Database Tutorials' }).click();
    await expect(
      page.getByRole('heading', { name: /How To Use Primary Keys In MySQL Workbench/i }),
    ).toBeVisible();

    // 7. Comms Console — all 6 env-driven verified channels (Email, GitHub, X, LinkedIn, YouTube, TikTok)
    await page.getByRole('button', { name: /05\s*Comms Console/i }).click();
    await expect(page.getByRole('heading', { name: 'Comms Console' })).toBeVisible();

    await expect(page.getByRole('link', { name: /jeisonmuganzi255@gmail\.com/i })).toHaveAttribute(
      'href',
      'mailto:jeisonmuganzi255@gmail.com',
    );
    await expect(page.getByRole('link', { name: /github\.com\/jeiso-n/i })).toHaveAttribute(
      'href',
      'https://github.com/jeiso-n',
    );
    await expect(page.getByRole('link', { name: /x\.com\/jeison_muganzi/i })).toHaveAttribute(
      'href',
      'https://x.com/jeison_muganzi',
    );
    await expect(
      page.getByRole('link', { name: /linkedin\.com\/in\/joel-muganzi-baa824451/i }),
    ).toHaveAttribute('href', 'https://linkedin.com/in/joel-muganzi-baa824451');
    await expect(page.getByRole('link', { name: /youtube\.com\/@jeison_muganzi/i })).toHaveAttribute(
      'href',
      'https://www.youtube.com/@jeison_muganzi',
    );
    await expect(page.getByRole('link', { name: /tiktok\.com\/@jeiso_n/i })).toHaveAttribute(
      'href',
      'https://www.tiktok.com/@jeiso_n',
    );

    // 8. Escape returns to overview & 2D mode exposes accessible YouTube Wall Sign
    await page.keyboard.press('Escape');
    await expect(page.getByRole('region')).toHaveCount(0);

    await page.getByRole('button', { name: /2D View/i }).click();
    await expect(page.getByText(/2D Architectural Mode/i)).toBeVisible();
    await expect(
      page.getByRole('link', { name: /Open Joel Muganzi's YouTube channel/i }),
    ).toHaveAttribute('href', 'https://www.youtube.com/@jeison_muganzi');
    await page.getByRole('button', { name: /Switch Back to Interactive 3D Studio/i }).click();
    await expect(page.locator('canvas')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('supports skip intro and responsive mobile layout cleanly', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await page.getByRole('button', { name: /Skip intro/i }).click();
    await expect(
      page.getByRole('navigation', { name: /Workshop station navigation/i }),
    ).toBeVisible();

    await page.getByRole('button', { name: /01\s*Workstation/i }).click();
    await expect(page.getByRole('heading', { name: 'Victoria University Navigator' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Explore Live Project/i }).first()).toBeVisible();

    await page.getByRole('button', { name: /Return to Workshop Overview/i }).first().click();
    expect(errors).toEqual([]);
  });

  test('supports direct URL hash deep-linking, Copy Link action, and Open Graph metadata', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 800 });

    // Direct deep link to #achievements bypasses intro curtain and opens Achievements & Developer Communities
    await page.goto('/#achievements');
    await expect(
      page.getByRole('heading', { name: /Achievements & Developer Communities/i }),
    ).toBeVisible();
    await expect(page.locator('#achievements-wall .badge-card')).toHaveCount(11);
    await expect(page.getByRole('button', { name: /Copy direct link to this section/i })).toBeVisible();

    // Verify Open Graph and Twitter social preview metadata in <head>
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://jeiso-n.github.io/joel-muganzi-portfolio/og-preview.jpg',
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    );

    // Direct deep link to #workflows opens BlenderAIStudio directly
    await page.goto('/#workflows');
    await expect(page.getByRole('heading', { name: 'BlenderAIStudio' })).toBeVisible();
    await expect
      .poll(() =>
        page.locator('.project-preview-img').evaluate((el: HTMLImageElement) => el.naturalWidth),
      )
      .toBeGreaterThan(200);

    // Direct deep link to #websites updates hash when switching to #youtube
    await page.goto('/#websites');
    await expect(page.getByRole('heading', { name: 'Enjo Constructions' })).toBeVisible();
    await page.getByRole('button', { name: /04\s*YouTube Wall/i }).click();
    await expect(page).toHaveURL(/#youtube$/);

    expect(errors).toEqual([]);
  });
});
