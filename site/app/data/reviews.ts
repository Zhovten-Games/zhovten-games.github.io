import type { Locale } from "../site-types";

type ReviewText = Record<Locale, string>;
type ReviewRecord = {
  slug: string;
  reviewer: string;
  recipient: "sam-starling" | "oksana-dubinetska";
  date: string;
  relationship: "client" | "manager";
  projectSlugs: string[];
  summary: ReviewText;
  body: ReviewText;
};

const localized = (en: string, uk: string, ru: string, ja: string): ReviewText => ({ en, uk, ru, ja });
const records: ReviewRecord[] = [
  {
    slug: "anna-maslenko-linkedin-oksana-2026-12-13",
    reviewer: "Anna Maslenko",
    recipient: "oksana-dubinetska",
    date: "2026-12-13",
    relationship: "manager",
    projectSlugs: ["untitled-science-fiction-comic"],
    summary: localized("Game design documentation and visual novel scripting for a Unity-based startup.", "Документація ігрового дизайну та сценарій візуальної новели для стартапу на Unity.", "Документация игрового дизайна и сценарий визуальной новеллы для стартапа на Unity.", "Unity を用いたスタートアップでのゲームデザイン文書とビジュアルノベルの脚本制作。"),
    body: localized(
      "Oksana joined our Unity-based startup project as a Game Designer and took initiative in developing the Game Design Document and contributing to the visual novel's script. She made a significant contribution to moving the project forward, worked quickly and efficiently, and communicated exceptionally well with me as the client. Oksana is responsible, proactive, and reliable, and she was a pleasure to work with. I would gladly recommend her for future collaborations!",
      "Оксана приєдналася до нашого стартап-проєкту на Unity як геймдизайнерка та виявила ініціативу в розробленні документа ігрового дизайну (GDD) й роботі над сценарієм візуальної новели. Вона зробила вагомий внесок у розвиток проєкту, працювала швидко й ефективно та винятково добре комунікувала зі мною як із клієнткою. Оксана відповідальна, ініціативна й надійна, і працювати з нею було приємно. Я охоче рекомендую її для майбутньої співпраці!",
      "Оксана присоединилась к нашему стартап-проекту на Unity в качестве геймдизайнера и проявила инициативу в разработке документа игрового дизайна (GDD) и работе над сценарием визуальной новеллы. Она внесла существенный вклад в развитие проекта, работала быстро и эффективно и исключительно хорошо взаимодействовала со мной как с заказчиком. Оксана ответственна, инициативна и надёжна, с ней было приятно работать. Я с удовольствием рекомендую её для будущего сотрудничества!",
      "オクサナは Unity を用いた私たちのスタートアッププロジェクトにゲームデザイナーとして参加し、ゲームデザイン文書の作成とビジュアルノベルの脚本制作に主体的に取り組みました。プロジェクトの進展に大きく貢献し、迅速かつ効率的に作業を進め、クライアントである私とのコミュニケーションも非常に良好でした。責任感があり、積極的で信頼でき、一緒に仕事ができて光栄でした。今後の協業にも喜んで推薦します。"
    ),
  },
  {
    slug: "andriy-astakhov-linkedin-oksana-2026-12-11",
    reviewer: "Andriy Astakhov",
    recipient: "oksana-dubinetska",
    date: "2026-12-11",
    relationship: "manager",
    projectSlugs: ["whispered-secrets-13-tying-the-knot", "mcf-25-the-dalimar-legacy", "mcf-26-a-crime-in-reflection", "mcf-27-the-riddle-of-mrs-bishop", "mcf-28-house-that-love-built"],
    summary: localized("Story concepts, puzzles and the integration of narrative with gameplay at GrandMA Studios.", "Сюжетні концепції, головоломки та інтеграція наративу в ігровий процес у GrandMA Studios.", "Сюжетные концепции, головоломки и интеграция нарратива в игровой процесс в GrandMA Studios.", "GrandMA Studios での物語の構想、パズル設計、ナラティブとゲームプレイの統合。"),
    body: localized(
      "Oksana worked with us at GrandMA Studios as a game and narrative designer. Her focus was on developing story concepts, designing puzzles, and connecting narrative elements with gameplay. She has a good grasp of narrative structure and comes up with interesting creative ideas while staying within a project's setting and gameplay constraints. I can recommend her as a capable designer for story-driven adventure and puzzle games.",
      "Оксана працювала з нами в GrandMA Studios як гейм- та наративна дизайнерка. Вона зосереджувалася на розробленні сюжетних концепцій, створенні головоломок і поєднанні наративних елементів з ігровим процесом. Вона добре розуміє наративну структуру й пропонує цікаві творчі ідеї, зберігаючи відповідність сетингу та обмеженням ігрового процесу проєкту. Я можу рекомендувати її як компетентну дизайнерку для сюжетних пригодницьких ігор та головоломок.",
      "Оксана работала с нами в GrandMA Studios в качестве игрового и нарративного дизайнера. Она сосредоточивалась на разработке сюжетных концепций, проектировании головоломок и соединении нарративных элементов с игровым процессом. Она хорошо понимает нарративную структуру и предлагает интересные творческие идеи, соблюдая сеттинг и ограничения игрового процесса проекта. Я могу рекомендовать её как компетентного дизайнера сюжетных приключенческих игр и головоломок.",
      "オクサナは GrandMA Studios でゲームデザイナー兼ナラティブデザイナーとして私たちと働きました。物語の構想、パズルの設計、ナラティブ要素とゲームプレイの結び付けを中心に担当しました。物語の構造をよく理解し、作品の設定やゲームプレイの制約を守りながら興味深い創造的なアイデアを生み出します。物語主導のアドベンチャーゲームやパズルゲームの有能なデザイナーとして推薦できます。"
    ),
  },
  {
    slug: "bogdan-petrosiuk-linkedin-sam-2026-12-11",
    reviewer: "Bogdan Petrosiuk",
    recipient: "sam-starling",
    date: "2026-12-11",
    relationship: "client",
    projectSlugs: [],
    summary: localized("Long-term systems engineering, web infrastructure, security and operational documentation.", "Довгострокова системна інженерія, вебінфраструктура, безпека й експлуатаційна документація.", "Долгосрочная системная инженерия, веб-инфраструктура, безопасность и эксплуатационная документация.", "長期にわたるシステムエンジニアリング、ウェブインフラ、セキュリティ、運用文書。"),
    body: localized(
      "I began working with Sam Starling long before IRONCREED and Zhovten Sites were established. This recommendation therefore covers our cooperation retrospectively, including the work carried out before these brands were introduced. The names came later, while the people and the quality of their work remained consistent.\n\nThroughout our cooperation, Sam approached our websites, applications and infrastructure as interconnected parts of a larger system. His work covered web development, infrastructure configuration, technical maintenance, security and the coordination of dependencies across multiple projects.\n\nI particularly appreciate his systematic approach to infrastructure security, including his handling of a serious security incident in the spring of 2026.\n\nHis work also extended to documenting our infrastructure, its configuration and operational procedures, making it easier to understand, maintain and manage independently.\n\nI would recommend Sam to businesses looking for a systems-oriented engineer capable of taking responsibility for complex technical environments and their long-term development.",
      "Я почав працювати із Семом Старлінгом задовго до створення IRONCREED і Zhovten Sites. Тому ця рекомендація ретроспективно охоплює нашу співпрацю, зокрема роботу, виконану до появи цих брендів. Назви з’явилися пізніше, а люди та якість їхньої роботи залишалися незмінними.\n\nУпродовж нашої співпраці Сем розглядав наші сайти, застосунки та інфраструктуру як взаємопов’язані частини більшої системи. Його робота охоплювала веброзробку, налаштування інфраструктури, технічне обслуговування, безпеку та координацію залежностей між кількома проєктами.\n\nОсобливо ціную його системний підхід до безпеки інфраструктури, зокрема його роботу із серйозним інцидентом безпеки навесні 2026 року.\n\nЙого робота також включала документування нашої інфраструктури, її конфігурації та операційних процедур, що полегшило її розуміння, обслуговування й самостійне управління.\n\nЯ рекомендував би Сема компаніям, які шукають системно орієнтованого інженера, здатного брати відповідальність за складні технічні середовища та їхній довгостроковий розвиток.",
      "Я начал работать с Сэмом Старлингом задолго до создания IRONCREED и Zhovten Sites. Поэтому эта рекомендация ретроспективно охватывает наше сотрудничество, включая работу, выполненную до появления этих брендов. Названия появились позже, а люди и качество их работы оставались неизменными.\n\nНа протяжении нашего сотрудничества Сэм рассматривал наши сайты, приложения и инфраструктуру как взаимосвязанные части более крупной системы. Его работа охватывала веб-разработку, настройку инфраструктуры, техническое обслуживание, безопасность и координацию зависимостей между несколькими проектами.\n\nОсобенно ценю его системный подход к безопасности инфраструктуры, включая работу с серьёзным инцидентом безопасности весной 2026 года.\n\nЕго работа также включала документирование нашей инфраструктуры, её конфигурации и эксплуатационных процедур, что упростило её понимание, обслуживание и самостоятельное управление.\n\nЯ рекомендовал бы Сэма компаниям, которые ищут системно ориентированного инженера, способного брать ответственность за сложные технические среды и их долгосрочное развитие.",
      "私は IRONCREED と Zhovten Sites が設立されるずっと前からサム・スターリングと仕事をしてきました。そのため、この推薦文は両ブランドの登場以前の仕事も含め、これまでの協業を振り返るものです。名称は後から生まれましたが、携わる人々と仕事の質は一貫していました。\n\n協業を通じてサムは、私たちのウェブサイト、アプリケーション、インフラを、より大きなシステムの相互に関連する構成要素として捉えていました。ウェブ開発、インフラ設定、技術保守、セキュリティ、複数のプロジェクト間の依存関係の調整まで担当しました。\n\n特に評価しているのは、2026年春の重大なセキュリティインシデントへの対応を含む、インフラセキュリティへの体系的なアプローチです。\n\nさらにインフラの構成や運用手順を文書化し、理解、保守、自律的な管理を容易にしました。\n\n複雑な技術環境とその長期的な発展に責任を担える、システム志向のエンジニアを求める企業にサムを推薦します。"
    ),
  },
  {
    slug: "bogdan-petrosiuk-linkedin-oksana-2026-12-11",
    reviewer: "Bogdan Petrosiuk",
    recipient: "oksana-dubinetska",
    date: "2026-12-11",
    relationship: "client",
    projectSlugs: [],
    summary: localized("Contract coordination and organisational continuity of long-term professional cooperation.", "Координація договорів та організаційна безперервність довгострокової професійної співпраці.", "Координация договоров и организационная преемственность долгосрочного профессионального сотрудничества.", "契約の調整と長期的な協業の組織的な継続性。"),
    body: localized(
      "My cooperation with Oksana Dubinetska began before the establishment of the brands under which her team operates today. This recommendation covers our professional relationship throughout that period.\n\nOver the course of our cooperation, we have successfully completed numerous contractual engagements involving web development, technical services and infrastructure support.\n\nOksana has contributed to maintaining the organisational continuity of our cooperation, coordinating contractual arrangements and supporting the delivery of agreed services.\n\nOur long-standing business relationship reflects the reliability and consistency of this cooperation.\n\nI would recommend Oksana as a dependable professional and business partner for project-based and long-term collaboration.",
      "Моя співпраця з Оксаною Дубінецькою почалася до створення брендів, під якими її команда працює сьогодні. Ця рекомендація охоплює наші професійні відносини протягом усього цього періоду.\n\nУпродовж нашої співпраці ми успішно виконали численні договірні зобов’язання, пов’язані з веброзробкою, технічними послугами та підтримкою інфраструктури.\n\nОксана сприяла підтриманню організаційної безперервності нашої співпраці, координувала договірні домовленості та підтримувала надання узгоджених послуг.\n\nНаші тривалі ділові відносини засвідчують надійність і послідовність цієї співпраці.\n\nЯ рекомендував би Оксану як надійну професіоналку та ділову партнерку для проєктної й довгострокової співпраці.",
      "Моё сотрудничество с Оксаной Дубинецкой началось до создания брендов, под которыми её команда работает сегодня. Эта рекомендация охватывает наши профессиональные отношения на протяжении всего этого периода.\n\nВ ходе сотрудничества мы успешно выполнили многочисленные договорные обязательства, связанные с веб-разработкой, техническими услугами и сопровождением инфраструктуры.\n\nОксана содействовала поддержанию организационной непрерывности нашего сотрудничества, координировала договорённости по контрактам и поддерживала оказание согласованных услуг.\n\nНаши длительные деловые отношения отражают надёжность и последовательность этого сотрудничества.\n\nЯ рекомендовал бы Оксану как надёжного профессионала и делового партнёра для проектного и долгосрочного сотрудничества.",
      "オクサナ・ドゥビネツカとの協業は、現在彼女のチームが活動しているブランドの設立以前から始まりました。この推薦文は、その期間全体にわたる私たちの仕事上の関係を対象としています。\n\n協業期間中、ウェブ開発、技術サービス、インフラ支援に関わる数多くの契約業務を成功裏に完了しました。\n\nオクサナは協業の組織的な継続性を維持し、契約上の調整や合意したサービスの提供を支援してきました。\n\n長年のビジネス関係は、この協業の信頼性と一貫性を示しています。\n\nプロジェクト単位および長期的な協業において、信頼できるプロフェッショナルでありビジネスパートナーであるオクサナを推薦します。"
    ),
  },
  {
    slug: "illia-humeniuk-linkedin-2026",
    reviewer: "Illia Humeniuk",
    recipient: "sam-starling",
    date: "2026-07-15",
    relationship: "client",
    projectSlugs: [],
    summary: localized("Project analysis, work planning and transparent daily communication.", "Аналіз проєкту, планування роботи та прозора щоденна комунікація.", "Анализ проекта, планирование работы и прозрачная ежедневная коммуникация.", "プロジェクト分析、作業計画、透明性の高い日々のコミュニケーション。"),
    body: localized(
      "I hired Semen for a project for my client. I was truly impressed by his approach to work.\n\nAt the start of the project, he analyzed every aspect of it in detail and developed a clear work plan. Throughout the project, he provided clear, daily updates on what had been completed. And throughout our entire collaboration, I always knew what was happening and understood what stage we were at.\n\nThank you for the excellent work, and I look forward to working with you again.",
      "Я найняв Семена для проєкту мого клієнта. Його підхід до роботи справді вразив мене.\n\nНа початку проєкту він детально проаналізував усі його аспекти та розробив чіткий план роботи. Протягом проєкту він щодня надавав чіткі звіти про виконане. Упродовж усієї співпраці я завжди знав, що відбувається, і розумів, на якому етапі ми перебуваємо.\n\nДякую за чудову роботу й з нетерпінням чекаю на наступну співпрацю.",
      "Я нанял Семёна для проекта моего клиента. Его подход к работе действительно впечатлил меня.\n\nВ начале проекта он подробно проанализировал все его аспекты и разработал чёткий план работы. На протяжении проекта он ежедневно предоставлял ясные отчёты о выполненном. В течение всего нашего сотрудничества я всегда знал, что происходит, и понимал, на каком этапе мы находимся.\n\nСпасибо за отличную работу, с нетерпением жду возможности снова поработать вместе.",
      "私は自分のクライアントのプロジェクトのためにセメンに仕事を依頼しました。彼の仕事への取り組み方には本当に感銘を受けました。\n\nプロジェクトの開始時にあらゆる側面を詳細に分析し、明確な作業計画を立てました。プロジェクト期間中は完了した作業について毎日明確な報告を行いました。協業の全期間を通じ、何が起きているか、現在どの段階にいるかを常に把握できました。\n\n素晴らしい仕事に感謝します。また一緒に仕事ができることを楽しみにしています。"
    ),
  },
];

const sourceUrls = {
  "sam-starling": "https://www.linkedin.com/in/pan-canon/details/recommendations/",
  "oksana-dubinetska": "https://www.linkedin.com/in/oksanadubinetska/details/recommendations/",
};

export function getReviews(locale: Locale) {
  return records.map(({ summary, body, ...record }) => ({
    ...record,
    summary: summary[locale],
    body: body[locale],
    sourceUrl: sourceUrls[record.recipient],
    translated: locale !== "en",
  }));
}

export type Review = ReturnType<typeof getReviews>[number];

export const reviewLabels = {
  en: { title: "Reviews", intro: "Professional recommendations received by the studio’s founders across their game development and other professional engagements.", recipient: "Recommendation for", client: "Client", manager: "Direct manager", source: "Original recommendation on LinkedIn", original: "Original English text, reproduced with permission.", translated: "Translated from English. The original recommendation is available on LinkedIn.", projects: "Related projects", back: "All reviews" },
  uk: { title: "Відгуки", intro: "Професійні рекомендації засновників студії щодо ігрової розробки та інших напрямів їхньої професійної діяльності.", recipient: "Рекомендація для", client: "Клієнт", manager: "Безпосередній керівник", source: "Оригінал рекомендації в LinkedIn", original: "Оригінальний англомовний текст, опублікований з дозволу.", translated: "Перекладено з англійської. Оригінал рекомендації доступний у LinkedIn.", projects: "Пов’язані проєкти", back: "Усі відгуки" },
  ru: { title: "Отзывы", intro: "Профессиональные рекомендации основателей студии об игровой разработке и других направлениях их профессиональной деятельности.", recipient: "Рекомендация для", client: "Клиент", manager: "Непосредственный руководитель", source: "Оригинал рекомендации в LinkedIn", original: "Оригинальный англоязычный текст, опубликованный с разрешения.", translated: "Переведено с английского. Оригинал рекомендации доступен в LinkedIn.", projects: "Связанные проекты", back: "Все отзывы" },
  ja: { title: "推薦文", intro: "ゲーム開発およびその他の職務に関して、スタジオの共同創設者が受けた推薦文。", recipient: "推薦対象", client: "クライアント", manager: "直属の上司", source: "LinkedIn の推薦文原文", original: "許可を得て掲載した英語の原文です。", translated: "英語から翻訳しています。原文は LinkedIn で確認できます。", projects: "関連プロジェクト", back: "推薦文一覧" },
} satisfies Record<Locale, Record<string, string>>;
