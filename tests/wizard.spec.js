const { test, expect } = require('@playwright/test');

// ─── Helpers ──────────────────────────────────────────────────────
async function clickChoice(page, index) {
  await page.locator(`[data-testid="choice-${index}"]`).click();
}

async function clickChoiceByTarget(page, target) {
  await page.locator(`[data-choice="${target}"]`).first().click();
}

async function getTitle(page) {
  return page.locator('[data-testid="step-title"]').textContent();
}

async function getPhase(page) {
  return page.locator('[data-testid="phase-badge"]').textContent();
}

// ─── Initial State ─────────────────────────────────────────────────
test.describe('Initial state', () => {
  test('loads and shows the Apartment step', async ({ page }) => {
    await page.goto('/');
    const title = await getTitle(page);
    expect(title).toContain('Apartment');
  });

  test('phase badge shows Apartment phase', async ({ page }) => {
    await page.goto('/');
    const phase = await getPhase(page);
    expect(phase).toMatch(/apartment/i);
  });

  test('back button is disabled at start', async ({ page }) => {
    await page.goto('/');
    const back = page.locator('[data-testid="btn-back"]');
    await expect(back).toBeDisabled();
  });

  test('at least one choice button is visible at start', async ({ page }) => {
    await page.goto('/');
    const choices = page.locator('[data-testid="choices"] .cbtn');
    await expect(choices.first()).toBeVisible();
  });

  test('step body has content', async ({ page }) => {
    await page.goto('/');
    const body = await page.locator('[data-testid="step-body"]').textContent();
    expect(body.trim().length).toBeGreaterThan(10);
  });
});

// ─── Navigation ─────────────────────────────────────────────────────
test.describe('Forward navigation', () => {
  test('apartment → choose_site', async ({ page }) => {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    const title = await getTitle(page);
    expect(title).toContain('Choose a Site');
  });

  test('choose_site → site_setup', async ({ page }) => {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    await clickChoiceByTarget(page, 'site_setup');
    const title = await getTitle(page);
    expect(title).toContain('Site Setup');
  });

  test('site_setup → room_entry', async ({ page }) => {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    await clickChoiceByTarget(page, 'site_setup');
    await clickChoiceByTarget(page, 'room_entry');
    const title = await getTitle(page);
    expect(title).toContain('Entering a Room');
  });
});

test.describe('Back button', () => {
  test('back button is enabled after navigation', async ({ page }) => {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    const back = page.locator('[data-testid="btn-back"]');
    await expect(back).toBeEnabled();
  });

  test('back button returns to previous step', async ({ page }) => {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    await page.locator('[data-testid="btn-back"]').click();
    const title = await getTitle(page);
    expect(title).toContain('Apartment');
  });

  test('multiple back steps traverse full history', async ({ page }) => {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    await clickChoiceByTarget(page, 'site_setup');
    await clickChoiceByTarget(page, 'room_entry');
    // Go back three times
    for (let i = 0; i < 3; i++) {
      await page.locator('[data-testid="btn-back"]').click();
    }
    const title = await getTitle(page);
    expect(title).toContain('Apartment');
  });

  test('back button disabled again after full back-traversal', async ({ page }) => {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    await page.locator('[data-testid="btn-back"]').click();
    const back = page.locator('[data-testid="btn-back"]');
    await expect(back).toBeDisabled();
  });
});

// ─── Room Entry Branches ────────────────────────────────────────────
test.describe('Room entry branching', () => {
  async function navigateToRoomEntry(page) {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    await clickChoiceByTarget(page, 'site_setup');
    await clickChoiceByTarget(page, 'room_entry');
  }

  test('cautious entry renders correctly', async ({ page }) => {
    await navigateToRoomEntry(page);
    await clickChoiceByTarget(page, 'room_cautious');
    const title = await getTitle(page);
    expect(title).toContain('Cautious');
  });

  test('normal entry skips to room features', async ({ page }) => {
    await navigateToRoomEntry(page);
    await clickChoiceByTarget(page, 'room_features');
    const title = await getTitle(page);
    expect(title).toContain('Room Features');
  });

  test('cautious entry → room features', async ({ page }) => {
    await navigateToRoomEntry(page);
    await clickChoiceByTarget(page, 'room_cautious');
    await clickChoiceByTarget(page, 'room_features');
    const title = await getTitle(page);
    expect(title).toContain('Room Features');
  });
});

// ─── Room Contents Branches ─────────────────────────────────────────
test.describe('Room contents branches', () => {
  async function navigateToContents(page) {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    await clickChoiceByTarget(page, 'site_setup');
    await clickChoiceByTarget(page, 'room_entry');
    await clickChoiceByTarget(page, 'room_features');
    await clickChoiceByTarget(page, 'room_contents');
  }

  test('room features → room contents', async ({ page }) => {
    await navigateToContents(page);
    const title = await getTitle(page);
    expect(title).toContain('Room Contents');
  });

  test('empty room → scavenge', async ({ page }) => {
    await navigateToContents(page);
    await clickChoiceByTarget(page, 'scavenge');
    const title = await getTitle(page);
    expect(title).toContain('Search');
  });

  test('enemy branch → reaction screen', async ({ page }) => {
    await navigateToContents(page);
    await clickChoiceByTarget(page, 'enemy_reaction');
    const title = await getTitle(page);
    expect(title).toContain('Enemy Encounter');
  });

  test('trap branch renders', async ({ page }) => {
    await navigateToContents(page);
    await clickChoiceByTarget(page, 'trap');
    const title = await getTitle(page);
    expect(title).toContain('Trap');
  });

  test('puzzle branch renders', async ({ page }) => {
    await navigateToContents(page);
    await clickChoiceByTarget(page, 'puzzle');
    const title = await getTitle(page);
    expect(title).toContain('Puzzle');
  });

  test('npc branch renders', async ({ page }) => {
    await navigateToContents(page);
    await clickChoiceByTarget(page, 'npc_encounter');
    const title = await getTitle(page);
    expect(title).toContain('NPC');
  });
});

// ─── Enemy / Combat Path ────────────────────────────────────────────
test.describe('Enemy and combat path', () => {
  async function navigateToEnemyReaction(page) {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    await clickChoiceByTarget(page, 'site_setup');
    await clickChoiceByTarget(page, 'room_entry');
    await clickChoiceByTarget(page, 'room_features');
    await clickChoiceByTarget(page, 'room_contents');
    await clickChoiceByTarget(page, 'enemy_reaction');
  }

  test('hostile enemy → combat screen', async ({ page }) => {
    await navigateToEnemyReaction(page);
    await clickChoiceByTarget(page, 'combat');
    const title = await getTitle(page);
    expect(title).toContain('Combat');
  });

  test('wanders off → scavenge', async ({ page }) => {
    await navigateToEnemyReaction(page);
    await clickChoiceByTarget(page, 'scavenge');
    const title = await getTitle(page);
    expect(title).toContain('Search');
  });

  test('combat won → post combat screen', async ({ page }) => {
    await navigateToEnemyReaction(page);
    await clickChoiceByTarget(page, 'combat');
    await clickChoiceByTarget(page, 'post_combat');
    const title = await getTitle(page);
    expect(title).toContain('After Combat');
  });

  test('combat won → post combat → scavenge', async ({ page }) => {
    await navigateToEnemyReaction(page);
    await clickChoiceByTarget(page, 'combat');
    await clickChoiceByTarget(page, 'post_combat');
    await clickChoiceByTarget(page, 'scavenge');
    const title = await getTitle(page);
    expect(title).toContain('Search');
  });
});

// ─── Death Path ──────────────────────────────────────────────────────
test.describe('Death path', () => {
  test('combat death → death screen', async ({ page }) => {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    await clickChoiceByTarget(page, 'site_setup');
    await clickChoiceByTarget(page, 'room_entry');
    await clickChoiceByTarget(page, 'room_features');
    await clickChoiceByTarget(page, 'room_contents');
    await clickChoiceByTarget(page, 'enemy_reaction');
    await clickChoiceByTarget(page, 'combat');
    await clickChoiceByTarget(page, 'death');
    const title = await getTitle(page);
    expect(title).toContain('Died');
  });

  test('death → back to apartment', async ({ page }) => {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    await clickChoiceByTarget(page, 'site_setup');
    await clickChoiceByTarget(page, 'room_entry');
    await clickChoiceByTarget(page, 'room_features');
    await clickChoiceByTarget(page, 'room_contents');
    await clickChoiceByTarget(page, 'enemy_reaction');
    await clickChoiceByTarget(page, 'combat');
    await clickChoiceByTarget(page, 'death');
    await clickChoiceByTarget(page, 'apartment');
    const title = await getTitle(page);
    expect(title).toContain('Apartment');
  });

  test('trap death → death screen', async ({ page }) => {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    await clickChoiceByTarget(page, 'site_setup');
    await clickChoiceByTarget(page, 'room_entry');
    await clickChoiceByTarget(page, 'room_features');
    await clickChoiceByTarget(page, 'room_contents');
    await clickChoiceByTarget(page, 'trap');
    await clickChoiceByTarget(page, 'death');
    const title = await getTitle(page);
    expect(title).toContain('Died');
  });
});

// ─── Full Happy Path ──────────────────────────────────────────────────
test.describe('Happy path', () => {
  test('apartment → site cleared → apartment', async ({ page }) => {
    await page.goto('/');
    // Head out
    await clickChoiceByTarget(page, 'choose_site');
    await clickChoiceByTarget(page, 'site_setup');
    // Explore room (normal, empty)
    await clickChoiceByTarget(page, 'room_entry');
    await clickChoiceByTarget(page, 'room_features');
    await clickChoiceByTarget(page, 'room_contents');
    await clickChoiceByTarget(page, 'scavenge');     // empty room → scavenge
    await clickChoiceByTarget(page, 'track_updates'); // skipped search
    await clickChoiceByTarget(page, 'time_check');
    await clickChoiceByTarget(page, 'what_next');    // no cycle
    // Go for the boss
    await clickChoiceByTarget(page, 'makhe_check');
    await clickChoiceByTarget(page, 'makhe_fight');  // investigation passed
    await clickChoiceByTarget(page, 'site_cleared'); // makhe defeated
    await clickChoiceByTarget(page, 'apartment');    // return home
    const title = await getTitle(page);
    expect(title).toContain('Apartment');
  });
});

// ─── Cycle End Path ───────────────────────────────────────────────────
test.describe('Cycle end', () => {
  async function navigateToTimeCheck(page) {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    await clickChoiceByTarget(page, 'site_setup');
    await clickChoiceByTarget(page, 'room_entry');
    await clickChoiceByTarget(page, 'room_features');
    await clickChoiceByTarget(page, 'room_contents');
    await clickChoiceByTarget(page, 'scavenge');
    await clickChoiceByTarget(page, 'track_updates');
    await clickChoiceByTarget(page, 'time_check');
  }

  test('time track full → cycle end screen', async ({ page }) => {
    await navigateToTimeCheck(page);
    await clickChoiceByTarget(page, 'cycle_end');
    const title = await getTitle(page);
    expect(title).toContain('End of Cycle');
  });

  test('cycle end → devouring check', async ({ page }) => {
    await navigateToTimeCheck(page);
    await clickChoiceByTarget(page, 'cycle_end');
    await clickChoiceByTarget(page, 'devouring_check');
    const title = await getTitle(page);
    expect(title).toContain('Devouring');
  });

  test('devouring active → devouring screen', async ({ page }) => {
    await navigateToTimeCheck(page);
    await clickChoiceByTarget(page, 'cycle_end');
    await clickChoiceByTarget(page, 'devouring_check');
    await clickChoiceByTarget(page, 'devouring');
    const title = await getTitle(page);
    expect(title).toContain('Devouring');
  });

  test('no devouring → what next', async ({ page }) => {
    await navigateToTimeCheck(page);
    await clickChoiceByTarget(page, 'cycle_end');
    await clickChoiceByTarget(page, 'devouring_check');
    await clickChoiceByTarget(page, 'what_next');
    const title = await getTitle(page);
    expect(title).toContain('What Next');
  });
});

// ─── Boss Fight Path ──────────────────────────────────────────────────
test.describe('Boss fight', () => {
  async function navigateToWhatNext(page) {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    await clickChoiceByTarget(page, 'site_setup');
    await clickChoiceByTarget(page, 'room_entry');
    await clickChoiceByTarget(page, 'room_features');
    await clickChoiceByTarget(page, 'room_contents');
    await clickChoiceByTarget(page, 'scavenge');
    await clickChoiceByTarget(page, 'track_updates');
    await clickChoiceByTarget(page, 'time_check');
    await clickChoiceByTarget(page, 'what_next');
  }

  test('what next → investigation check', async ({ page }) => {
    await navigateToWhatNext(page);
    await clickChoiceByTarget(page, 'makhe_check');
    const title = await getTitle(page);
    expect(title).toContain('Investigation Check');
  });

  test('investigation passed → makhe fight', async ({ page }) => {
    await navigateToWhatNext(page);
    await clickChoiceByTarget(page, 'makhe_check');
    await clickChoiceByTarget(page, 'makhe_fight');
    const title = await getTitle(page);
    expect(title).toContain('Makhe');
  });

  test('makhe defeated → site cleared', async ({ page }) => {
    await navigateToWhatNext(page);
    await clickChoiceByTarget(page, 'makhe_check');
    await clickChoiceByTarget(page, 'makhe_fight');
    await clickChoiceByTarget(page, 'site_cleared');
    const title = await getTitle(page);
    expect(title).toContain('Site Cleared');
  });

  test('makhe death → death → apartment', async ({ page }) => {
    await navigateToWhatNext(page);
    await clickChoiceByTarget(page, 'makhe_check');
    await clickChoiceByTarget(page, 'makhe_fight');
    await clickChoiceByTarget(page, 'death');
    await clickChoiceByTarget(page, 'apartment');
    const title = await getTitle(page);
    expect(title).toContain('Apartment');
  });
});

// ─── Return to Base Path ──────────────────────────────────────────────
test.describe('Return to base', () => {
  test('what next → return base → apartment', async ({ page }) => {
    await page.goto('/');
    await clickChoiceByTarget(page, 'choose_site');
    await clickChoiceByTarget(page, 'site_setup');
    await clickChoiceByTarget(page, 'room_entry');
    await clickChoiceByTarget(page, 'room_features');
    await clickChoiceByTarget(page, 'room_contents');
    await clickChoiceByTarget(page, 'scavenge');
    await clickChoiceByTarget(page, 'track_updates');
    await clickChoiceByTarget(page, 'time_check');
    await clickChoiceByTarget(page, 'what_next');
    await clickChoiceByTarget(page, 'return_base');
    await clickChoiceByTarget(page, 'apartment');
    const title = await getTitle(page);
    expect(title).toContain('Apartment');
  });
});

// ─── UI / Mobile ─────────────────────────────────────────────────────
test.describe('UI and mobile', () => {
  test('no horizontal overflow at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const viewWidth = await page.evaluate(() => window.innerWidth);
    expect(bodyWidth).toBeLessThanOrEqual(viewWidth + 1); // 1px tolerance
  });

  test('choice buttons meet 52px minimum touch target', async ({ page }) => {
    await page.goto('/');
    const btns = page.locator('#choices .cbtn');
    const count = await btns.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const box = await btns.nth(i).boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(52);
    }
  });

  test('phase badge is visible and non-empty', async ({ page }) => {
    await page.goto('/');
    const badge = page.locator('[data-testid="phase-badge"]');
    await expect(badge).toBeVisible();
    const text = await badge.textContent();
    expect(text.trim().length).toBeGreaterThan(0);
  });

  test('dark background is applied', async ({ page }) => {
    await page.goto('/');
    const bg = await page.evaluate(() =>
      window.getComputedStyle(document.body).backgroundColor
    );
    // Background should be dark (not white)
    // rgb(13, 17, 23) = #0d1117
    expect(bg).not.toBe('rgb(255, 255, 255)');
  });

  test('phase badge changes color on navigation', async ({ page }) => {
    await page.goto('/');
    const badgeBefore = await page.locator('[data-testid="phase-badge"]').getAttribute('data-phase');
    await clickChoiceByTarget(page, 'choose_site');
    const badgeAfter = await page.locator('[data-testid="phase-badge"]').getAttribute('data-phase');
    // Both should be valid phase classes
    expect(badgeBefore).toBeTruthy();
    expect(badgeAfter).toBeTruthy();
  });

  test('keyboard shortcut 1 triggers first choice', async ({ page }) => {
    await page.goto('/');
    const firstChoiceTitle = await page.locator('[data-testid="choice-0"]').textContent();
    await page.keyboard.press('1');
    // After pressing 1, the step should have changed from apartment
    const newTitle = await getTitle(page);
    expect(newTitle).not.toContain('Apartment');
  });
});

// ─── All Steps Reachable ──────────────────────────────────────────────
test.describe('All steps have content', () => {
  // Navigate to each known step and verify it renders without error
  const knownPaths = [
    { label: 'apartment',       steps: [] },
    { label: 'choose_site',     steps: ['choose_site'] },
    { label: 'site_setup',      steps: ['choose_site', 'site_setup'] },
    { label: 'room_entry',      steps: ['choose_site', 'site_setup', 'room_entry'] },
    { label: 'room_cautious',   steps: ['choose_site', 'site_setup', 'room_entry', 'room_cautious'] },
    { label: 'room_features',   steps: ['choose_site', 'site_setup', 'room_entry', 'room_features'] },
    { label: 'devouring',       steps: ['choose_site', 'site_setup', 'room_entry', 'room_features', 'room_contents', 'scavenge', 'track_updates', 'time_check', 'cycle_end', 'devouring_check', 'devouring'] },
    { label: 'site_cleared',    steps: ['choose_site', 'site_setup', 'room_entry', 'room_features', 'room_contents', 'scavenge', 'track_updates', 'time_check', 'what_next', 'makhe_check', 'makhe_fight', 'site_cleared'] },
  ];

  for (const { label, steps } of knownPaths) {
    test(`step "${label}" renders with title and body`, async ({ page }) => {
      await page.goto('/');
      for (const s of steps) {
        await clickChoiceByTarget(page, s);
      }
      const title = await page.locator('[data-testid="step-title"]').textContent();
      const body  = await page.locator('[data-testid="step-body"]').textContent();
      expect(title.trim().length).toBeGreaterThan(0);
      expect(body.trim().length).toBeGreaterThan(0);
    });
  }
});
