import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import test from "node:test";

const packageInfo = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));

const workerUrl = new URL("../dist/server/index.js", import.meta.url);
workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
const { default: worker } = await import(workerUrl.href);

const assets = {
  fetch: async () => new Response("Not found", { status: 404 }),
};

async function request(path, accept = "text/html") {
  let response = await worker.fetch(
    new Request(`http://localhost${path}`, { headers: { accept } }),
    { ASSETS: assets },
    { waitUntil() {}, passThroughOnException() {} },
  );
  if ([301, 302, 307, 308].includes(response.status)) {
    const location = response.headers.get("location");
    assert.ok(location, `${path} redirect should have a location`);
    const redirectPath = new URL(location, "http://localhost");
    response = await worker.fetch(
      new Request(redirectPath, { headers: { accept } }),
      { ASSETS: assets },
      { waitUntil() {}, passThroughOnException() {} },
    );
  }
  return response;
}

async function text(path, accept) {
  const response = await request(path, accept);
  assert.equal(response.status, 200, `${path} should return 200`);
  return response.text();
}

const editions = [
  { locale: "en", prefix: "", title: "Zhovten Games" },
  { locale: "uk", prefix: "/uk", title: "Zhovten Games" },
  { locale: "ru", prefix: "/ru", title: "Zhovten Games" },
  { locale: "ja", prefix: "/ja", title: "Zhovten Games" },
];

const developmentPreviewMeta =
  /<meta(?=[^>]*\bname=["']codex-preview["'])(?=[^>]*\bcontent=["']development["'])[^>]*>/i;

function assertClosedDocument(html, path) {
  const trimmed = html.trimEnd();
  const lower = trimmed.toLowerCase();
  const bodyClose = lower.lastIndexOf("</body>");
  const htmlClose = lower.lastIndexOf("</html>");

  assert.ok(bodyClose >= 0, `${path} should close body`);
  assert.ok(htmlClose > bodyClose, `${path} should close html after body`);
  assert.equal(htmlClose + "</html>".length, trimmed.length, `${path} should end at </html>`);
  assert.doesNotMatch(
    trimmed.slice(bodyClose + "</body>".length, htmlClose),
    /<script\b/i,
    `${path} should keep scripts inside body`,
  );
}

test("renders the development preview marker", async () => {
  const html = await text("/");
  assert.match(html, developmentPreviewMeta);
});

test("renders four locale roots with correct language and discovery metadata", async () => {
  for (const edition of editions) {
    const path = edition.prefix ? `${edition.prefix}/` : "/";
    const html = await text(path);
    assert.match(html, new RegExp(`<html[^>]+lang=["']${edition.locale}["']`, "i"));
    assert.match(html, /<title>Zhovten Games<\/title>/i);
    const canonical = edition.prefix
      ? `https://zhovten.games${edition.prefix}/`
      : "https://zhovten.games/";
    assert.ok(html.includes(`rel="canonical" href="${canonical}"`));
    assert.match(html, /hrefLang="en"/i);
    assert.match(html, /hrefLang="uk"/i);
    assert.match(html, /hrefLang="ru"/i);
    assert.match(html, /hrefLang="ja"/i);
    assert.match(html, /hrefLang="x-default" href="https:\/\/zhovten\.games\/uk\/"/i);
    assert.ok(html.includes('property="og:image" content="https://zhovten.games/og.png?v=20260928"'));
    assert.ok(html.includes('name="twitter:image" content="https://zhovten.games/og.png?v=20260928"'));
    assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
  }
});

test("keeps every rendered script inside body and closes the HTML document cleanly", async () => {
  const representativePaths = [
    "/",
    "/uk/",
    "/ru/blog/",
    "/ja/projects/",
    "/projects/interdead/",
    "/authors/oksana-dubinetska/",
    "/governance/",
  ];

  for (const path of representativePaths) {
    assertClosedDocument(await text(path), path);
  }
});

test("restores the modal menu, post previews, motion hooks, and journal route", async () => {
  const previewLabels = {
    en: "WINDOW",
    uk: "У ВІКНІ",
    ru: "В ОКНЕ",
    ja: "ウィンドウ",
  };

  for (const edition of editions) {
    const path = edition.prefix ? `${edition.prefix}/` : "/";
    const html = await text(path);
    const blogPath = `${edition.prefix}/blog/`;
    assert.ok(!html.includes("IN FOEDERE CUM MUTATIONE"));
    assert.ok(html.includes('data-modal-open="menu"'));
    assert.ok(html.includes('data-modal-open="post"'));
    assert.ok(html.includes('data-type-target="short"'));
    assert.ok(html.includes('data-reveal-card="true"'));
    assert.ok(html.includes('data-modal-root="true"'));
    assert.ok(html.includes(`href="${blogPath}"`));
    assert.ok(html.includes(previewLabels[edition.locale]));

    const post = await text(`${edition.prefix}/blog/why-canon-contract-interdead/`);
    assert.ok(post.includes('data-post-content="true"'));
    assert.ok(post.includes('data-rich-content="true"'));
  }
});

test("publishes founder histories, organization links, social networks, and the logo favicon", async () => {
  for (const edition of editions) {
    const rootPath = edition.prefix ? `${edition.prefix}/` : "/";
    const rootHtml = await text(rootPath);
    const aboutPath = `${edition.prefix}/about/`;
    const authorsPath = `${edition.prefix}/authors/`;
    const aboutIndex = rootHtml.indexOf(aboutPath);
    const authorsIndex = rootHtml.indexOf(authorsPath);

    assert.ok(aboutIndex >= 0);
    assert.ok(authorsIndex > aboutIndex);
    assert.ok(rootHtml.includes("https://www.linkedin.com/company/zhovten-games/"));
    assert.ok(rootHtml.includes("https://github.com/Zhovten-Games"));
    assert.ok(rootHtml.includes("https://zhovten-games.itch.io/"));
    assert.ok(rootHtml.includes("https://discord.gg/vAWYg3jFEp"));
    const socials = rootHtml.split('class="site-footer__socials"')[1].split("</nav>")[0];
    const socialLinks = [...socials.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    assert.deepEqual(socialLinks, [
      "https://zhovten-games.itch.io/",
      "https://www.facebook.com/ZhovtenGames",
      "https://www.linkedin.com/company/zhovten-games/",
      "https://github.com/Zhovten-Games",
      "https://discord.gg/vAWYg3jFEp",
    ]);
    assert.ok(rootHtml.includes("/favicon.png"));
    assert.ok(rootHtml.includes("/favicon.ico"));
    const credit = rootHtml.split('class="site-footer__credit"')[1].split("</p>")[0];
    assert.ok(credit.includes('src="/brand/ironcreed-mark.png"'));
    assert.ok(credit.includes('width="36" height="36" alt=""'));
    assert.ok(credit.includes('>IRONCREED</a>'));
    assert.ok(credit.includes(edition.locale === "uk"
      ? "https://web.zhovten.games/uk/pages/about"
      : "https://web.zhovten.games/en/pages/about"));
    const creditLabels = {
      en: "Website developed by",
      uk: "Сайт розроблено",
      ru: "Сайт разработан",
      ja: "サイト制作：",
    };
    assert.ok(credit.includes(creditLabels[edition.locale]));

    const about = await text(aboutPath);
    assert.ok(about.includes("https://github.com/FOP-Oksana-Dubinetska"));
    assert.ok(about.includes("https://github.com/Zhovten-Games"));
    assert.ok(about.includes("https://github.com/IRONCREED"));

    const sam = await text(`${edition.prefix}/authors/sam-starling/`);
    assert.ok(sam.includes("https://github.com/pan-canon"));
    assert.ok(sam.includes("https://www.linkedin.com/in/pan-canon/"));
    assert.ok(sam.includes("https://orcid.org/0009-0009-2621-6372"));
    assert.ok(sam.includes("Software Engineer · Systems Designer · AI &amp; LLM Integration · DevOps"));
    assert.ok(!sam.includes('class="zg-profile__groups"'));
    const contact = await text(`${edition.prefix}/contact/`);
    assert.match(contact, /data-rich-content="true"[\s\S]*?href="https:\/\/www\.linkedin\.com\/company\/zhovten-games\/"/);

    const oksana = await text(`${edition.prefix}/authors/oksana-dubinetska/`);
    assert.ok(oksana.includes("https://www.linkedin.com/in/oksanadubinetska/"));
    assert.ok(oksana.includes("https://orcid.org/0009-0003-8777-8412"));
    assert.ok(oksana.includes("https://github.com/FOP-Oksana-Dubinetska"));
    assert.ok(oksana.includes("https://t.me/gamedevoksana"));
    assert.ok(oksana.includes("GrandMA Studios"));
    assert.ok(oksana.includes("Clockwork Magick"));
    assert.ok(oksana.includes("Rocketslides"));
    assert.ok(oksana.includes("SM Banking Club"));
    assert.ok(oksana.includes("The Dalimar Legacy"));
  }

  const root = new URL("..", import.meta.url);
  const favicon = await readFile(new URL("public/favicon.png", root));
  const legacyIcon = await readFile(new URL("public/favicon.ico", root));
  assert.equal(favicon.readUInt32BE(16), 512);
  assert.equal(favicon.readUInt32BE(20), 512);
  assert.ok(legacyIcon.byteLength > 0);
});

test("publishes all registered items in every locale sitemap", async () => {
  const register = JSON.parse(
    await readFile(new URL("../governance/content-publication-register.json", import.meta.url)),
  );
  assert.equal(register.publications.length, 17);
  assert.equal(register.exclusions.length, 1);
  assert.equal(register.projectDecisions.published.length, 13);
  assert.equal(register.projectDecisions.excluded.length, 0);
  assert.equal(register.projectDecisions.resolved.length, 5);

  const index = await text("/sitemap.xml", "application/xml");
  for (const edition of editions) {
    assert.ok(index.includes(`<loc>https://zhovten.games/sitemaps/${edition.locale}.xml</loc><lastmod>2026-12-31</lastmod>`));
    const sitemap = await text(`/sitemaps/${edition.locale}.xml`, "application/xml");
    const urls = [...sitemap.matchAll(/<url>/g)];
    assert.equal(urls.length, 49, `${edition.locale} sitemap URL count`);
    for (const slug of register.projectDecisions.published) {
      assert.ok(sitemap.includes(`<loc>https://zhovten.games${edition.prefix}/projects/${slug}/</loc>`));
    }

    for (const publication of register.publications) {
      const prefix = edition.prefix;
      assert.ok(
        sitemap.includes(`https://zhovten.games${prefix}/blog/${publication.slug}/`),
        `${edition.locale} missing ${publication.slug}`,
      );
      assert.ok(sitemap.includes(
        `<loc>https://zhovten.games${prefix}/blog/${publication.slug}/</loc><lastmod>${publication.modifiedDate ?? publication.date}</lastmod>`,
      ));
      const postHtml = await text(`${prefix}/blog/${publication.slug}/`);
      assert.match(postHtml.replaceAll("<!-- -->", ""), new RegExp(`<span class="zg-meta-label">[^<]+</span> ${publication.date}</p>`));
      assert.ok(postHtml.includes(`"datePublished":"${publication.date}"`));
      if (publication.slug === "2026-from-research-to-reality") {
        const path = `${prefix}/blog/${publication.slug}/`;
        const url = `https://zhovten.games${path}`;
        assert.ok(postHtml.includes(`rel="canonical" href="${url}"`));
        assert.ok(postHtml.includes('"dateModified":"2026-12-31"'));
        for (const locale of editions) {
          assert.ok(postHtml.includes(`hrefLang="${locale.locale}" href="https://zhovten.games${locale.prefix}/blog/${publication.slug}/"`));
        }
        assert.ok(postHtml.includes('hrefLang="x-default" href="https://zhovten.games/uk/blog/2026-from-research-to-reality/"'));
        const body = postHtml.split('data-post-content="true"')[1].split("</article>")[0];
        assert.equal([...body.matchAll(/<h2\b/g)].length, 9);
        assert.ok(body.includes("Metal Under Tension") && body.includes("This system will live"));
        assert.doesNotMatch(body, /Open To Control/);
        for (const target of [
          "https://interdead.fandom.com/wiki/InterDead_Wiki",
          `${prefix}/blog/psyframework-screening-prototype/`,
          "https://zhovten-games.github.io/PsyFramework/",
          "https://www.linkedin.com/posts/pan-canon_preliterate-programming-activity-7536888236833579008-oEqP",
          "https://tug.org/store/prelit/",
          "https://github.com/Elaris-Studio",
          "https://www.linkedin.com/company/elaris-studio-games/posts/",
        ]) assert.ok(body.includes(`href="${target}"`), `${edition.locale}: ${target}`);
        for (const directory of [prefix + "/", prefix + "/blog/"]) {
          assert.ok(sitemap.includes(`<loc>https://zhovten.games${directory}</loc><lastmod>2026-12-31</lastmod>`));
          const listing = await text(directory);
          assert.ok(listing.includes(`href="${path}"`));
        }
        assertClosedDocument(postHtml, path);
      }
      if (publication.slug === "one-year-of-zhovten-games-halloween-2026") {
        const expected = {
          en: ["One Year of Zhovten Games — Halloween 2026", "This remains a development target", "Unreal Engine (planned)"],
          uk: ["Рік Zhovten Games — Гелловін 2026", "Це залишається ціллю розробки", "Unreal Engine (заплановано)"],
          ru: ["Год Zhovten Games — Хэллоуин 2026", "Это остаётся целью разработки", "Unreal Engine (в планах)"],
          ja: ["Zhovten Games 1周年 — ハロウィン2026", "これは開発上の目標であり", "Unreal Engine（計画中）"],
        }[edition.locale];
        const path = `${prefix}/blog/${publication.slug}/`;
        for (const fragment of expected) assert.ok(postHtml.includes(fragment), `${edition.locale}: ${fragment}`);
        assert.ok(postHtml.includes(`<title>${expected[0]} | Zhovten Games</title>`));
        assert.ok(postHtml.includes(`rel="canonical" href="https://zhovten.games${path}"`));
        for (const alternate of editions) {
          assert.ok(postHtml.includes(`hrefLang="${alternate.locale}" href="https://zhovten.games${alternate.prefix}/blog/${publication.slug}/"`));
        }
        assert.ok(postHtml.includes(`hrefLang="x-default" href="https://zhovten.games/uk/blog/${publication.slug}/"`));
        assert.ok(postHtml.includes('property="og:type" content="article"'));
        assert.ok(postHtml.includes('property="article:published_time" content="2026-10-31"'));
        assert.ok(postHtml.includes('property="og:image" content="https://zhovten.games/og.png?v=20260928"'));
        assert.ok(postHtml.includes('name="twitter:card" content="summary_large_image"'));
        const descriptionStart = {
          en: "Zhovten Games turns one.",
          uk: "Zhovten Games виповнився рік:",
          ru: "Zhovten Games исполнился год:",
          ja: "Zhovten Games設立1周年。",
        }[edition.locale];
        assert.ok(postHtml.includes(`name="description" content="${descriptionStart}`));
        assert.ok(postHtml.includes(`property="og:description" content="${descriptionStart}`));
        assert.ok(postHtml.includes(`name="twitter:description" content="${descriptionStart}`));
        assert.ok(postHtml.includes('"dateModified":"2026-11-28"'));
        assert.ok(postHtml.includes(`href="${prefix}/projects/interdead/"`));
        assert.ok(postHtml.includes(`href="${prefix}/blog/summer-2026-umbrella-update/"`));
        assert.ok(postHtml.includes("C++20"));
        assert.ok(postHtml.includes("WebAssembly"));
        const body = postHtml.split('data-post-content="true"')[1].split("</article>")[0];
        const updateDate = { en: "28 November 2026", uk: "28 листопада 2026", ru: "28 ноября 2026", ja: "2026年11月28日" }[edition.locale];
        assert.ok(body.includes(`<strong>UPD ${updateDate}</strong>`), `${edition.locale} dated Workshop update`);
        assert.ok(body.includes('href="https://www.linkedin.com/pulse/custom-operations-workspaces-from-internal-production-client-arpwf/"'));
        assert.equal([...body.matchAll(/<h2\b/g)].length, 5);
        assertClosedDocument(postHtml, path);
      }
    }

    for (const other of editions) {
      if (other.locale !== edition.locale && other.prefix) {
        assert.ok(
          !sitemap.includes(`https://zhovten.games${other.prefix}/`),
          `${edition.locale} sitemap leaked ${other.locale} routes`,
        );
      }
    }
  }
});

test("publishes the Summer 2026 umbrella update in all four source locales", async () => {
  const localizedEvidence = {
    en: ["Summer 2026 — Umbrella Update", "From the Scenario to the Game Core", "The next stage is implementation."],
    uk: ["Літо 2026 — зонтичне оновлення", "Від сценарію до Game Core", "Наступний етап — реалізація."],
    ru: ["Лето 2026 — зонтичное обновление", "От сценария к Game Core", "Следующий этап — реализация."],
    ja: ["2026年夏 — 総括アップデート", "シナリオからGame Coreへ", "次の段階は実装です。"],
  };

  for (const edition of editions) {
    const html = await text(`${edition.prefix}/blog/summer-2026-umbrella-update/`);
    for (const fragment of localizedEvidence[edition.locale]) {
      assert.ok(html.includes(fragment), `${edition.locale} missing ${fragment}`);
    }
    assert.ok(html.includes("https://doi.org/10.5281/zenodo.20608558"));
    assert.ok(html.includes("https://github.com/Zhovten-Games/literate-programming"));
    assert.ok(html.includes("https://web.zhovten.games/en/pages/about"));
  }
});

test("aligns umbrella headings and publishes a professional contest log in every locale", async () => {
  const headings = {
    en: "February 2026 — Umbrella Update",
    uk: "Лютий 2026 — зонтичне оновлення",
    ru: "Февраль 2026 — зонтичное обновление",
    ja: "2026年2月 — 総括アップデート",
  };
  const profileNotes = {
    en: "Detailed documentation about me",
    uk: "Докладна документація про мене",
    ru: "Подробная документация обо мне",
    ja: "私についての詳しいドキュメント",
  };
  for (const edition of editions) {
    const february = await text(`${edition.prefix}/blog/february-umbrella-update/`);
    assert.ok(february.includes(headings[edition.locale]));
    const sam = await text(`${edition.prefix}/authors/sam-starling/`);
    assert.ok(sam.includes(`(${profileNotes[edition.locale]})`));

    const path = `${edition.prefix}/blog/oksana-dubinetska-number-of-the-beast-2024/`;
    const contest = await text(path);
    assert.ok(contest.includes('"datePublished":"2024-06-01"'));
    assert.ok(contest.includes('"dateModified":"2026-09-13"'));
    assert.ok(contest.includes("Шелест листя (Горіх)"));
    assert.ok(contest.includes("19"));
    assert.ok(contest.includes("https://babai.co.ua/contests/number_beast-2024/results?list=120"));
    assert.doesNotMatch(contest, /Tykhon|A24|My wife|Keep it up/);
    assert.ok(contest.includes(`rel="canonical" href="https://zhovten.games${path}"`));
    assertClosedDocument(contest, path);
    const journal = await text(`${edition.prefix}/blog/`);
    assert.ok(journal.includes(path));
  }
});

test("groups project credits, completed contracts, development work, and tools with localized metadata", async () => {
  const sectionLabels = {
    en: ["Released games · GrandMA Studios", "Completed contracts", "Games and ongoing game-design projects", "Tools"],
    uk: ["Випущені ігри · GrandMA Studios", "Завершені контракти", "Ігри та поточні проєкти ігрового дизайну", "Інструменти"],
    ru: ["Выпущенные игры · GrandMA Studios", "Завершённые контракты", "Игры и текущие проекты игрового дизайна", "Инструменты"],
    ja: ["リリース済みゲーム · GrandMA Studios", "完了した契約業務", "ゲームと進行中のゲームデザインプロジェクト", "ツール"],
  };

  for (const edition of editions) {
    const html = await text(`${edition.prefix}/projects/`);
    const [released, contracts, development, tools] = sectionLabels[edition.locale];
    assert.ok(html.includes(released));
    assert.ok(html.includes(contracts));
    assert.ok(html.includes(development));
    assert.ok(html.includes(tools));
    assert.ok(html.indexOf('id="projects-released"') < html.indexOf('id="projects-contract"'));
    assert.ok(html.indexOf('id="projects-contract"') < html.indexOf('id="projects-development"'));
    assert.ok(html.indexOf('id="projects-development"') < html.indexOf('id="projects-tool"'));
    assert.ok(html.indexOf("Mystery Case Files 28") < html.indexOf("InterDead"));
    assert.ok(html.includes("https://i.ytimg.com/vi/vCQ_1Rlirm8/hqdefault.jpg"));
    assert.ok(html.includes("Game Design"));
    assert.ok(html.includes("Narrative"));
    assert.ok(html.includes(
      edition.locale === "uk"
        ? "https://web.zhovten.games/uk/pages/about"
        : "https://web.zhovten.games/en/pages/about",
    ));

    const credit = await text(`${edition.prefix}/projects/mcf-28-house-that-love-built/`);
    assert.ok(credit.includes('property="og:image" content="https://i.ytimg.com/vi/vCQ_1Rlirm8/hqdefault.jpg"'));
    assert.ok(credit.includes("Mystery Case Files 28: House That Love Built"));

    const comic = await text(`${edition.prefix}/projects/untitled-science-fiction-comic/`);
    assert.ok(comic.includes("Unity"));
    assert.ok(comic.includes("Game Designer"));
    assert.ok(!comic.includes("youtube.com/watch"));
    assert.ok(!comic.includes('property="og:image"'));

    const contractPath = `${edition.prefix}/projects/quokka-consulting/`;
    const contract = await text(contractPath);
    const contractBody = contract.split("<main")[1].split("</main>")[0];
    const periods = { en: "Spring 2026 · Completed", uk: "Весна 2026 · Завершено", ru: "Весна 2026 · Завершено", ja: "2026年春 · 完了" };
    assert.ok(html.includes(`href="${contractPath}"`));
    assert.ok(contractBody.includes("QUOKKA / ADDUCATES"));
    assert.ok(contractBody.includes(periods[edition.locale]));
    assert.ok(contractBody.includes("NDA"));
    assert.ok(contractBody.includes("https://quokka.com/"));
    assert.ok(contractBody.includes("https://adducates.com/about/"));
    assert.ok(contractBody.includes("Oksana Dubinetska"));
    assert.ok(!contractBody.includes("Sam Starling"));
    assert.doesNotMatch(contractBody, /docs\.google\.com|internalNotes|completed-or-ongoing/);
    assert.ok(contract.includes(`rel="canonical" href="https://zhovten.games${contractPath}"`));
    assertClosedDocument(contract, contractPath);
  }
});

test("publishes the localized InterDead map with the requested social links", async () => {
  const externalReferences = [
    "https://interdead.zhovten.games/",
    "https://interdead.zhovten.games/about/",
    "https://noir.zhovten.games/",
    "https://interdead.fandom.com/wiki/InterDead_Wiki",
    "https://github.com/Zhovten-Games/InterDeadIT",
    "https://github.com/Zhovten-Games/InterDeadProto",
    "https://github.com/Zhovten-Games/InterDeadCore",
    "https://github.com/Zhovten-Games/InterDeadReferenceLibrary/tree/main/research",
    "https://github.com/Zhovten-Games/literate-programming",
    "https://t.me/inter_dead",
    "https://www.youtube.com/@inter_dead",
    "https://www.instagram.com/zhovtengames/",
    "https://www.facebook.com/interdead",
    "https://interdead.zhovten.games/pages/terms-of-use/",
    "https://interdead.zhovten.games/pages/privacy-policy/",
    "https://interdead.zhovten.games/pages/ai-policy/",
  ];

  for (const edition of editions) {
    const html = await text(`${edition.prefix}/projects/interdead/`);
    for (let section = 0; section <= 7; section += 1) {
      assert.ok(html.includes(`${String(section).padStart(2, "0")}.`));
    }
    for (const reference of externalReferences) {
      assert.ok(html.includes(reference), `${edition.locale} missing ${reference}`);
    }
    const map = html.split('class="zg-resource-map"')[1].split("</article>")[0];
    assert.ok(!map.includes(`${edition.prefix}/blog/why-canon-contract-interdead/`));
    assert.ok(!map.includes(`${edition.prefix}/blog/niro-communication-architecture/`));
    assert.ok(!map.includes(`${edition.prefix}/blog/video-artifact-pipeline-interdead/`));
    const platforms = map.slice(map.indexOf("06."));
    assert.ok(platforms.indexOf("https://zhovten-games.itch.io/") < platforms.indexOf("https://github.com/Zhovten-Games"));
    assert.ok(platforms.indexOf("https://www.facebook.com/interdead") < platforms.indexOf("https://www.linkedin.com/company/zhovten-games/"));
  }
});

test("identifies the public source and versioned build", async () => {
  for (const edition of editions) {
    const html = await text(edition.prefix ? `${edition.prefix}/` : "/");
    assert.ok(html.includes(
      "https://github.com/Zhovten-Games/zhovten-games.github.io/tree/main/site",
    ));
    assert.ok(html.includes(`v${packageInfo.version}`));
  }

  const governance = await text("/governance/");
  assert.ok(governance.includes(`v${packageInfo.version}`));
});

test("keeps the original research snapshot distinct from the later DOI wrapper", async () => {
  for (const edition of editions) {
    const research = await text(
      `${edition.prefix}/blog/canon-horror-series-language-as-infection/`,
    );
    const wrapper = await text(`${edition.prefix}/blog/canon-horror-series-doi/`);
    assert.ok(research.includes("https://doi.org/10.5281/zenodo.19773963"));
    assert.ok(!research.includes('href="https://doi.org/10.5281/zenodo.20037828"'));
    assert.ok(wrapper.includes("https://doi.org/10.5281/zenodo.20037828"));
  }
});

test("does not publish the expired January postponement notice", async () => {
  const response = await request("/blog/january-updates-postponed/");
  assert.equal(response.status, 404);
  const archive = await text("/blog/");
  assert.ok(!archive.includes("major January updates are postponed"));
});

test("renders structured data and translated archive controls", async () => {
  const post = await text("/ja/blog/why-canon-contract-interdead/");
  assert.ok(post.includes('"@type":"Article"'));
  assert.ok(post.includes('"@type":"BreadcrumbList"'));
  const archive = await text("/uk/blog/");
  assert.ok(archive.includes("Сортування"));
  assert.ok(archive.includes("Категорія"));
});

test("pins governance and applies the scoped licensing map", async () => {
  const root = new URL("..", import.meta.url);
  const modules = await readFile(new URL(".gitmodules", root), "utf8");
  const lock = await readFile(new URL("governance/SUBMODULES.lock", root), "utf8");
  const license = await readFile(new URL("LICENSE.md", root), "utf8");
  const profile = await readFile(new URL("governance/PROFILE.md", root), "utf8");
  const socialPreview = await readFile(new URL("public/og.png", root));
  const engineeringMark = await readFile(new URL("public/brand/ironcreed-mark.png", root));

  assert.ok(modules.includes("FOP-Oksana-Dubinetska/code-constitution.git"));
  assert.ok(modules.includes("FOP-Oksana-Dubinetska/repository-licensing-policy.git"));
  assert.ok(lock.includes("220dc9c286ae06f8b6ed60cdda75112eed0408ed"));
  assert.ok(lock.includes("6e4c2627717c079827ed4aa9044a5346b3ea3ddb"));
  assert.ok(license.includes("CC-BY-SA-4.0"));
  assert.ok(license.includes("MIT"));
  assert.ok(license.includes("all rights reserved"));
  assert.equal(socialPreview.readUInt32BE(16), 1733);
  assert.equal(socialPreview.readUInt32BE(20), 907);
  assert.equal(engineeringMark.readUInt32BE(16), 192);
  assert.equal(engineeringMark.readUInt32BE(20), 192);
  for (let field = 1; field <= 18; field += 1) {
    assert.ok(profile.includes(`## P${String(field).padStart(2, "0")}.`));
  }

  const staged = execFileSync("git", ["ls-files", "-s", ".constitution", ".licensing-policy"], {
    cwd: root,
    encoding: "utf8",
  });
  assert.ok(staged.includes("160000 220dc9c286ae06f8b6ed60cdda75112eed0408ed"));
  assert.ok(staged.includes("160000 6e4c2627717c079827ed4aa9044a5346b3ea3ddb"));
});

test("matches the concise author sync records, shared languages, and founder order", async () => {
  const samTitle = "Software Engineer · Systems Designer · AI &amp; LLM Integration · DevOps · Co-Founder";
  const oksanaTitle = "Lead Game Designer · Narrative &amp; Technical Game Design · Founder";
  const expectedSections = {
    en: ["Experience", "Project experience", "Education", "Languages", "Public team profiles"],
    uk: ["Досвід", "Проєктний досвід", "Освіта", "Мови", "Публічні профілі команди"],
    ru: ["Опыт", "Проектный опыт", "Образование", "Языки", "Публичные профили команды"],
    ja: ["経歴", "プロジェクト経験", "学歴", "言語", "チームの公開プロフィール"],
  };
  const educationNames = {
    en: "Kyiv National Linguistic University",
    uk: "Київський національний лінгвістичний університет",
    ru: "Киевский национальный лингвистический университет",
    ja: "キーウ国立言語大学",
  };
  const glenbotalDetails = {
    en: ["November 2019 — August 2021", "Contract · United Kingdom · Remote", "alternative to the official paid extension"],
    uk: ["Листопад 2019 — серпень 2021", "Контракт · Велика Британія · Віддалено", "альтернативу офіційному платному розширенню"],
    ru: ["Ноябрь 2019 — август 2021", "Контракт · Великобритания · Удалённо", "альтернативу официальному платному расширению"],
    ja: ["2019年11月〜2021年8月", "契約 · 英国 · リモート", "公式の有料拡張機能の代替"],
  };
  for (const { locale, prefix } of editions) {
    const authors = (await text(`${prefix}/authors/`)).split("<main")[1].split("</main>")[0];
    assert.ok(authors.indexOf("/authors/oksana-dubinetska/") < authors.indexOf("/authors/sam-starling/"));
    assert.ok(authors.includes(samTitle));
    assert.ok(authors.includes(oksanaTitle));
    const sam = await text(`${prefix}/authors/sam-starling/`);
    const oksana = await text(`${prefix}/authors/oksana-dubinetska/`);
    assert.ok(sam.includes(`<p>${samTitle}</p>`));
    assert.ok(oksana.includes(`<p>${oksanaTitle}</p>`));
    for (const html of [sam, oksana]) {
      const headings = [...html.matchAll(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/g)].map((m) => m[1]);
      for (const heading of headings.filter((s) => s.includes("Founder"))) {
        assert.ok(heading.endsWith("Founder"), heading);
      }
    }
    for (const name of ["Glenbotal — Software Developer — WordPress &amp; WooCommerce", "Scuba Space", "uCoz / uKit", "Technical Help Desk Specialist", "Engineering Mentor / Co-Founder"]) {
      assert.ok(sam.includes(name), `${prefix} missing Sam experience ${name}`);
    }
    assert.doesNotMatch(sam, /ZIPY|Glenbotal\s+LTD/i);
    assert.ok(sam.includes('href="https://glenbotal.co.uk/"'));
    for (const detail of glenbotalDetails[locale]) {
      assert.ok(sam.includes(detail), `${prefix} missing Glenbotal detail ${detail}`);
    }
    for (const name of ["HOSTiQ", "IRONCREED Request Log", educationNames[locale], "Kyiv School of Journalism", "DNS", "cPanel"]) {
      assert.ok(oksana.includes(name), `${prefix} missing Oksana source fact ${name}`);
    }
    assert.ok(oksana.includes("2014–2018"));
    assert.ok(!sam.includes('class="zg-profile__groups"'));
    const profile = (html) => html.split("<main")[1].split("</main>")[0];
    const h2 = (html) => [...profile(html).matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((match) => match[1]);
    const [experience, projects, education, languages, publicProfiles] = expectedSections[locale];
    const reviewHeading = { en: "Reviews", uk: "Відгуки", ru: "Отзывы", ja: "推薦文" }[locale];
    assert.deepEqual(h2(sam), [experience, projects, education, languages, publicProfiles, reviewHeading]);
    assert.deepEqual(h2(oksana), [experience, projects, education, languages, publicProfiles, reviewHeading]);
    assert.doesNotMatch(profile(sam), /Junior Full-Stack|Senior Full-Stack|Middle Full-Stack/);
    assert.doesNotMatch(profile(oksana), /Web Academy|content\.ua/);
    const cards = (html) => [...profile(html).matchAll(/<li class="zg-project-card"[\s\S]*?<\/li>/g)].map((match) => match[0]);
    const catalog = cards(await text(`${prefix}/projects/`));
    const data = JSON.parse(await readFile(new URL("../app/data/en.json", import.meta.url)));
    const expectedCards = (slug) => catalog.filter((card) =>
      data.authors.find((a) => a.slug === slug).projectSlugs.some((projectSlug) =>
        card.includes(`href="${prefix}/projects/${projectSlug}/"`)));
    assert.deepEqual(cards(oksana), expectedCards("oksana-dubinetska"));
    assert.deepEqual(cards(sam), expectedCards("sam-starling"));
    assert.ok(profile(oksana).includes("/projects/quokka-consulting/"));
    assert.ok(!profile(sam).includes("/projects/quokka-consulting/"));
    const samBody = profile(sam).split('class="zg-profile__links"')[0];
    assert.ok(!samBody.includes("https://github.com/pan-canon"));
    const languageBlock = (html) => html.split('class="zg-profile__languages"')[1].split("</section>")[0];
    assert.equal(languageBlock(sam), languageBlock(oksana));
    assert.equal([...languageBlock(sam).matchAll(/<li>/g)].length, 3);
    assert.doesNotMatch(profile(sam) + profile(oksana), /IRON\s+CREED|zg-log-section/);
    assertClosedDocument(sam, `${prefix}/authors/sam-starling/`);
    assertClosedDocument(oksana, `${prefix}/authors/oksana-dubinetska/`);
  }
});

test("publishes four complete policy editions with discovery, navigation, and licensing parity", async () => {
  const policySlugs = ["ai-policy", "licensing", "privacy-policy", "terms-of-use"];
  const sectionCounts = [6, 7, 8, 8];
  for (const { locale, prefix } of editions) {
    const hub = await text(`${prefix}/governance/`);
    const root = await text(`${prefix}/`);
    const sitemap = await text(`/sitemaps/${locale}.xml`, "application/xml");
    for (const [index, slug] of policySlugs.entries()) {
      const path = `${prefix}/governance/${slug}/`;
      assert.ok(hub.includes(`href="${path}"`));
      assert.ok(root.split("<footer")[1].includes(`href="${path}"`));
      const html = await text(path);
      assert.ok(html.includes(`rel="canonical" href="https://zhovten.games${path}"`));
      assert.match(html, new RegExp(`<html[^>]+lang="${locale}"`));
      assert.ok(html.includes(`hrefLang="x-default" href="https://zhovten.games/uk/governance/${slug}/"`));
      for (const alternate of editions) {
        assert.ok(html.includes(`hrefLang="${alternate.locale}" href="https://zhovten.games${alternate.prefix}/governance/${slug}/"`));
      }
      const body = html.split('data-rich-content="true">')[1].split("</article>")[0];
      assert.equal([...body.matchAll(/<h2\b/g)].length, sectionCounts[index]);
      assert.ok(body.includes(`href="${prefix}/contact/"`));
      assert.ok(sitemap.includes(`<loc>https://zhovten.games${path}</loc><lastmod>2026-09-28</lastmod>`));
      assert.ok(html.includes('<time dateTime="2026-09-28">2026-09-28</time>'));
      assertClosedDocument(html, path);
      if (slug === "licensing") {
        assert.ok(body.includes("6e4c2627717c079827ed4aa9044a5346b3ea3ddb"));
        assert.ok(body.includes("https://creativecommons.org/licenses/by-sa/4.0/"));
        assert.ok(body.includes("https://opensource.org/license/mit"));
      }
      if (slug === "privacy-policy") {
        for (const value of ["YouTube", "localStorage", "sessionStorage", "LinkedIn"]) assert.ok(body.includes(value));
      }
    }
    assert.equal((await request(`${prefix}/governance/nonexistent/`)).status, 404);
    assert.equal((await request(`${prefix}/governance/licensing/extra/`)).status, 404);
  }
});

test("recommendations use the registered source, correct authors and related project cards in all locales", async () => {
  const register = JSON.parse(await readFile(new URL("../governance/content-publication-register.json", import.meta.url)));
  const reviews = register.reviewDecisions.published;
  assert.equal(reviews.length, 5);
  for (const { locale, prefix } of editions) {
    const index = await text(`${prefix}/reviews/`);
    const main = (html) => html.split("<main")[1].split("</main>")[0];
    const reviewCards = (html) => [...main(html).matchAll(/<li class="zg-project-card zg-review-card"[^>]*>[\s\S]*?<\/li>/g)].map((m) => m[0]);
    assert.equal(reviewCards(index).length, 5);
    const sitemap = await text(`/sitemaps/${locale}.xml`, "application/xml");
    assert.ok(sitemap.includes(`<loc>https://zhovten.games${prefix}/reviews/</loc>`));
    const authorCards = {};
    for (const recipient of ["sam-starling", "oksana-dubinetska"]) {
      const authorHtml = await text(`${prefix}/authors/${recipient}/`);
      authorCards[recipient] = reviewCards(authorHtml);
      assert.equal(authorCards[recipient].length, recipient === "sam-starling" ? 2 : 3);
    }
    for (const review of reviews) {
      const path = `${prefix}/reviews/${review.slug}/`;
      const card = reviewCards(index).find((c) => c.includes(`href="${path}"`));
      assert.ok(card);
      assert.ok(card.includes(review.sourceUrl));
      assert.ok(card.includes(review.date));
      assert.ok(authorCards[review.recipient].includes(card));
      const other = review.recipient === "sam-starling" ? "oksana-dubinetska" : "sam-starling";
      assert.ok(!authorCards[other].includes(card));
      const detail = await text(path);
      assert.ok(detail.includes(`rel="canonical" href="https://zhovten.games${path}"`));
      assert.ok(detail.includes(review.sourceUrl));
      assert.ok(detail.includes(`cite="${review.sourceUrl}"`));
      const quote = { en: "Original English text", uk: "Перекладено з англійської", ru: "Переведено с английского", ja: "英語から翻訳しています" }[locale];
      assert.ok(detail.includes(quote));
      assert.ok(sitemap.includes(`<loc>https://zhovten.games${path}</loc>`));
      assert.equal([...main(detail).matchAll(/<li class="zg-project-card"/g)].length, review.relatedProjects.length);
      for (const project of review.relatedProjects) assert.ok(main(detail).includes(`href="${prefix}/projects/${project}/"`));
      assertClosedDocument(detail, path);
    }
    assert.equal((await request(`${prefix}/reviews/missing-review/`)).status, 404);
  }
});
