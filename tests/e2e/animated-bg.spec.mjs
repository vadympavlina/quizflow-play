// Фон учня: тема кімнати (у тому числі рухома) видна і під час питання, і на екрані очікування
import { test, expect, seed } from "./fixtures.mjs";

const room = (status, theme) => ({ status, currentQ: 0, questionStartedAt: Date.now(), timePerQ: 120, scoring: "speed", testTitle: "T", theme, options: { shuffle: false },
  questions: [{ type: "single", text: "Питання", options: ["A", "B"] }], players: { p1: { nickname: "x", active: true } } });

for (const status of ["lobby", "question"]) {
  test(`рухомий фон учня (${status === "lobby" ? "очікування" : "питання"}): шар кольору рухається, візерунок на місці`, async ({ page, errors }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await seed(page, { rooms: { "12345678": room(status, { grad: "a-aurora", pat: "hex" }) } }, "");
    await page.goto("/live/play-student?code=12345678&pid=p1&nickname=x");
    await page.waitForTimeout(1200);
    const r = await page.evaluate(() => {
      const g = document.getElementById("theme-overlay"), p = document.getElementById("pattern-overlay"), lo = document.getElementById("lobby-overlay");
      const loBg = getComputedStyle(lo).backgroundColor, bl = g.querySelectorAll(".qf-bl");
      return { cls: g.classList.contains("qf-anim"), n: bl.length, an: bl[0] ? getComputedStyle(bl[0]).animationName : "", patAn: getComputedStyle(p).animationName, loBg, loShown: lo.classList.contains("show") };
    });
    expect(r.cls).toBe(true);
    expect(r.n).toBeGreaterThanOrEqual(5);
    expect(r.an).toBe("qfX");
    expect(r.patAn).toBe("none");
    if (status === "lobby") { expect(r.loShown).toBe(true); expect(r.loBg).toBe("rgba(0, 0, 0, 0)"); }   // екран очікування не закриває тему суцільним кольором
    expect(errors).toEqual([]);
  });
}
