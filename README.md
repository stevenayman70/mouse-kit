# 🖱️ خلّي 18 ماوس يرسموا موقعك قدام اللي بيفتحه

<p align="center">
  <a href="#prompt"><img src="https://img.shields.io/badge/%E2%9A%A1%20GET%20THE%20PROMPT-COPY%20%26%20PASTE-F97316?style=for-the-badge" alt="خد الـ Prompt على طول" height="44"></a>
  <a href="#fill"><img src="https://img.shields.io/badge/%F0%9F%93%9D%20FILL%20YOUR%20DETAILS-SITE%20%C2%B7%20COLOR%20%C2%B7%20BUSINESS-2563EB?style=for-the-badge" alt="املا بياناتك" height="44"></a>
</p>

<p align="center"><b>👆 دوس على الزرار البرتقاني وهتروح للـ Prompt على طول، املا الخانات والصقه في Claude Code.</b></p>

هنا هتلاقي الحاجتين اللي شفتهم في الريل:

| | الخدعة | الحقيقي |
|---|---|---|
| **الملف** | `mouse.js` | فولدر `agents` |
| **بيعمل إيه** | بيخبّي صفحتك الجاهزة ويرسمها تاني قدام الزائر | كذا agent من Claude Code بيبنوا صفحة جديدة مع بعض |
| **فيه AI شغال؟** | لأ، دي حركة بس | أيوه |
| **محتاج إيه** | موقع تقدر تعدّل فيه | Claude Code و Node.js |
| **بيتكلف كام** | مجاني | بيسحب من استهلاك Claude Code بتاعك |

> 💡 انسخ الـ Prompt زي ما هو، وغيّر بس الحاجات اللي بين `[ ]`.

---

## 🔌 الأول: نزّل الملفات

1. من فوق في صفحة GitHub دوس **Code** وبعدها **Download ZIP**، وفُك الضغط.
2. افتح `demo.html` من جهازك، وهتشوف الخدعة شغالة.
3. لو معندكش Claude Code، نزّله من [الشرح الرسمي هنا](https://code.claude.com/docs/en/quickstart).

---

<a id="fill"></a>

## 📝 املا بياناتك الأول (مرة واحدة بس)

| الخانة | تكتب فيها إيه | مثال |
|---|---|---|
| `[COLOR]` | لون البراند بتاعك | #2A44E0 |
| `[BUSINESS]` | البيزنس بتاعك ومكانه | a barber shop in Nasr City |
| `[STYLE]` | شكل الصفحة وألوانها | dark, black and gold |
| `[LANGUAGE]` | لغة الصفحة | Egyptian Arabic |

<a id="prompt"></a>

### ⚡ الـ Prompt الأساسي: شغّل الخدعة على موقعك

حط `mouse.js` في فولدر موقعك، افتح Claude Code في نفس الفولدر، والصق ده:

```
Add the file mouse.js to my website's home page.

My details:
- Brand colour: [COLOR]

Do this:
1. Read mouse.js first, so you know its options.
2. Find out how this site is built (plain HTML, WordPress theme, Next.js, Astro...) and put mouse.js where public files are served from.
3. Load it on the home page only, at the end of the body, with defer and data-color set to my colour.
4. Do not edit mouse.js and do not change anything else on the site.
5. Tell me which file you changed, and how to open the site on my computer to check it.

Do NOT publish or deploy. I will check it first.
```

**بيعمل إيه؟** بيضيف سطر واحد للصفحة الرئيسية. أول ما حد يفتحها، الماوسات بترسم أول شاشة في كام ثانية، وبعدها بتتلمّ حوالين الماوس بتاعه وتختفي.

**لو بتعرف تعدّل الـ HTML بنفسك،** ده السطر:

```html
<script src="mouse.js" data-color="#2A44E0" defer></script>
```

---

## 🤖 النسخة الحقيقية: 4 agents يبنوا صفحة

افتح Claude Code في فولدر `agents`، والصق ده:

```
Look at agents.json in this folder. It tells 4 agents how to build one page together.

My details:
- Business: [BUSINESS]
- Look and colours: [STYLE]
- Page language: [LANGUAGE]

Do this:
1. Change "background", "brief" and each section's "task" and "part" to fit my business. Keep "id", x, y, w and h as they are.
2. No invented reviews, awards, phone numbers or customer numbers. Mark prices as sample prices.
3. Check that the file is still valid JSON.
4. Do not run anything. Tell me to run: node run.mjs
```

وبعدها:

1. اكتب في الـ Terminal: `node run.mjs`
2. افتح `http://localhost:4418` في المتصفح. الـ agents بيبدأوا أول ما الصفحة تفتح.
3. لما يخلصوا، هتلاقي الصفحة في فولدر `results`، ومعاها `replay.html` تتفرج منه على البناء تاني.

**بيعمل إيه؟** بيشغّل Claude Code أربع مرات في نفس الوقت، وكل واحد بيكتب جزء. الماوسات مرسومة، بس كل ماوس واقف عند الكود اللي الـ agent بتاعه بيكتبه في اللحظة دي.

**خد بالك:** الصفحة دي معمولة لشاشة كمبيوتر. لو عايزها موقع بجد، قول لـ Claude Code: `Turn page.html into a responsive page that works on phones.`

---

## 🇪🇬 تقدر تكتبله بالمصري كمان

```
ضيف ملف mouse.js للصفحة الرئيسية بس في موقعي، ولون البراند بتاعي [اللون].
متغيّرش أي حاجة تانية، ومتنشرش الموقع. قولّي غيّرت أنهي ملف، وأجرّبه على جهازي إزاي.
```

---

## 🎛️ لو عايز تغيّر حاجة

| عايز إيه | تعمل إيه |
|---|---|
| عدد الماوسات | زوّد في السطر `data-cursors="10"` |
| تشتغل كل مرة، مش مرة في الزيارة | زوّد في السطر `data-repeat="always"` |
| تشوفها تاني وإنت بتجرّب | زوّد `?mouse` في آخر اللينك |
| ترسم الصفحة كلها وتنزل لوحدها، للتصوير | زوّد `?mouse=full` في آخر اللينك |

## ⚠️ نصايح مهمة

- جرّبها على نسخة من الموقع الأول، وبعدها انشر.
- الزائر يقدر يوقفها في أي لحظة: ينزل بالصفحة، أو يدوس في أي حتة، أو يدوس «تخطّي».
- المتصفحات القديمة هتعرض موقعك عادي من غير الحركة.
- متقولش لحد إن الـ AI بيبني الموقع قدامه لو بتستخدم `mouse.js`. دي حركة، والموقع جاهز من الأول.
- راجع أي سعر أو ميعاد الـ agents يكتبوه قبل ما تستخدم الصفحة.

## 🙏 الفكرة منين؟

الفكرة الأصلية اسمها **Swarm**، وعاملها **Joel Califa**. الكود هنا مكتوب من الصفر، ومجاني برخصة MIT.

---

لو استفدت، تابعني عشان فيه Prompts وأتمتة أكتر جاية 🔥

**Steven Tawfik** · [steventawfik.com](https://steventawfik.com)
