# Persian UX writing guide

Product-neutral voice and typography rules for Persian (fa-IR) interfaces.
First written for Ritualift (fitness PWA, 2026-11); generalised here.
Pair with [`ui-terminology.md`](ui-terminology.md) and, per product, a domain
glossary such as [`fitness-glossary.md`](fitness-glossary.md).

Register choice is per product: consumer apps (fitness, food, rides) use
spoken-standard «تو»; banking, government and B2B use written-standard
«شما» with the same anti-calque rules. Decide once, write it in the
product's DESIGN.md, never mix.

## 1. Voice (consumer register)

A coach who knows you, not a manual. Spoken-standard Persian (محاوره‌ی معیار):
the register of a good Iranian app — Snapp, Digikala, Divar — not a news
broadcast, not street slang.

| Do | Don't |
|---|---|
| «تمرین امروزت آماده‌ست» | «تمرین امروز شما آماده می‌باشد» |
| «ست بعدی رو شروع کن» | «لطفاً ست بعدی را آغاز نمایید» |
| «وزنت رو ثبت کن» | «ثبت وزن بدن» (as a call to action) |
| «وقت استراحته» | «زمان استراحت فرا رسیده است» |
| «چیزی اینجا نیست هنوز» → better: «هنوز تمرینی ثبت نکردی» | «هیچ داده‌ای یافت نشد» |

Rules:

1. **Address the user as «تو»** in sentences (آماده‌ای؟ ثبت کن). Never «شما» —
   it reads like a bank. Never «جنابعالی/کاربر گرامی».
2. **Spoken verb forms in sentences** — «رو»، «-ه»، «-ست»، «می‌خوای»، «بزن» —
   but **written forms in labels and titles**: a button is «ذخیره»، not
   «ذخیره کن»; a heading is «تاریخچه‌ی تمرین»، not «تاریخچه‌ی تمرینت».
   Keep each string in one register; never mix «را» and «رو» in one sentence.
3. **Short.** Buttons 1–2 words, toasts one line, empty states one sentence
   plus one action. If English needs two sentences, Persian usually needs one.
4. **No calques.** Rewrite the idea, don't translate the sentence.
   - "Are you sure you want to delete this?" → «حذفش کنیم؟» (+ the consequence:
     «این کار برگشت‌پذیر نیست»).
   - "Something went wrong" → «یه مشکلی پیش اومد» (+ what to do).
   - "You have no X yet" → «هنوز X نداری».
   - "Successfully saved" → «ذخیره شد» (no «با موفقیت»).
5. **Banned AI-translator tells:** «با موفقیت»، «لطفاً» on every line,
   «می‌باشد»، «نمایید»، «گردید»، «جهت» (use «برای»)، «اقدام به … کنید»،
   «در حال حاضر»، «مورد نظر»، «کاربر عزیز»، exclamation marks on routine
   events. One «!» is allowed for real wins: «تمرینت تموم شد!»، «رکورد جدید!».
6. **Gym words people actually say.** Keep loanwords Iranian lifters use
   (ست، رپ، رکورد، سوپرست، دراپ‌ست، اسکوات، ددلیفت، پرس سینه، کراس‌اور، اسمیت)
   instead of academic Persian (تکرار is fine as a *label*, but people say رپ).


## 2. Typography

- **ZWNJ (نیم‌فاصله, U+200C)** in every compound and before «ها/های/ی»:
  «تمرین‌ها»، «می‌خوای»، «برنامه‌ی»، «سه‌شنبه»، «نیم‌فاصله». Never a space,
  never glued.
- Persian «ی» (U+06CC) and «ک» (U+06A9) only — never Arabic «ي»/«ك».
- Persian punctuation: «،» «؛» «؟» and guillemets «» for quotes.
- No `uppercase`, no `letter-spacing` on Persian (CSS resets this under
  `:lang(fa)`).
- Ezafe on «ه»-final words is written «ـه‌ی» in labels: «برنامه‌ی هفتگی».

