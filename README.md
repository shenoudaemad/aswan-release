# aswan-release · قرار البحرية

**كل متر بتنزّل بيه منسوب بحيرة ناصر النهاردة عشان تطلّع كهرباء أكتر، هو كهرباء أقل الشهر الجاي — والأداة بتحسب الخطة اللي بتوازن الاتنين للسنة كلها.**

**Every metre you drop Lake Nasser today for more power is less power next month — and this plans the year that balances the two.**

جرّبها في ٣٠ ثانية: <https://shenoudaemad.github.io/aswan-release/>

Try it in 30 seconds: <https://shenoudaemad.github.io/aswan-release/?lang=en>

---

## الصور · Screenshots

صور من تشغيل الصفحة نفسها، والرسم البياني محسوب بـ`dp()` و`policy_run()` من أرقام المشروع.

**١. الصفحة (عربي)، سنة متوسطة: ١٨٬٧٩٤ جيجاوات·ساعة لو البحرية تنتهي عند ١٦٠ متر، و٥٠٣ جيجاوات·ساعة لكل متر.**

![aswan-release running, average year, Arabic UI](assets/aswan-release-live-ar.png)

**٢. نفس الصفحة لتحت: خطة الشهر بشهر (الوارد، التصريف، المنسوب، الكهرباء) وأزرار السنوات.**

![aswan-release monthly plan table and year presets, Arabic UI](assets/aswan-release-results-ar.png)

**٣. الرسم البياني: أفضل كهرباء لكل منسوب مطلوب في نهاية السنة، ونقطة «الطمع».**

![aswan-release chart: best energy for each required end-of-year lake level](assets/aswan-release-chart.png)

## المشكلة · The problem

السد العالي بطارية: النهر بيملاها، والتيربينات بتفضّيها. كل شهر عندك قرار واحد: تنزّل قد إيه. لو نزّلت على الآخر كل شهر، بتطلّع أقصى كهرباء في اللحظة، بس البحرية بتنزل، وكل متر بتنزل بيه بيقلّل الكهرباء اللي بتطلع من كل متر مكعب بعد كده، لأن الفرق في المنسوب (الـhead) بيقل. ولو حافظت على المنسوب، بتخسر كهرباء النهاردة. السؤال الحقيقي: إيه الخطة اللي بتطلّع أقصى كهرباء في السنة وفي نفس الوقت بتخلّي البحرية على منسوب آمن؟

The High Dam is a battery: the river fills it, the turbines drain it. Every month you make one decision — how much water to let go. Open the turbines flat out and you make the most power right now, but the lake drops, and every metre you drop lowers the head, so every cubic metre after that makes less power. Hold the level and you lose power today. The real question: which plan makes the most power over the year while still ending the year at a safe level?

## الموديل · The model

- المنسوب بيتحرك بالميزان: التغيّر = ١٠٠٠ × (الوارد − التصريف) ÷ مساحة البحرية عند المنسوب ده.
- الكهرباء = ٩٫٨١ × الكفاءة × التصريف (م³/ث) × (المنسوب − ٩٥ متر) ÷ ١٠٠٠ ميجاوات، مضروبة في ساعات الشهر.
- كل شهر لازم تصريف أدنى لطلب الأرض، وسقف للي التيربينات تقدر تعدّيه.
- الخطة المثالية بتتحسب بالبرمجة الديناميكية: ٦٥ حالة منسوب × ١٢ شهر × ٢٦ اختيار تصريف، وبندوّر على أقصى كهرباء سنوية بشرط إن المنسوب ينتهي عند رقم معيّن أو أعلى.

- The level moves by mass balance: change = 1000 × (inflow − release) ÷ lake area at that level.
- Power = 9.81 × efficiency × flow (m³/s) × (level − 95 m) ÷ 1000 MW, times the hours in the month.
- Every month has a minimum release for the land and a cap the turbines can pass.
- The best plan comes from dynamic programming: 65 level states × 12 months × 26 release choices, maximising annual energy subject to ending at or above a chosen level.

## أرقام محسوبة · Computed numbers

سنة توضيحية متوسطة، كفاءة ٨٦٪، البداية على ١٦٨ متر.

Illustrative average year, 86% efficiency, starting at 168 m.

| نهاية السنة · Ends at | أقصى كهرباء · Most power |
| --- | --- |
| ١٥٠ م · 150 m | ٢٢٬٣٣٦ ج.و.س |
| ١٥٦ م · 156 m | ٢٠٬٥٢٨ |
| ١٦٠ م · 160 m | ١٨٬٧٩٤ |
| ١٦٦ م · 166 m | ١٥٬٢٥٣ |
| ١٧٠ م · 170 m | ١٢٬١٧٢ |

يعني تقريبًا **٥٠٣ جيجاوات ساعة لكل متر** في المنطقة اللي حوالين ١٦٠ متر.

That is about **503 GWh per metre** around 160 m.

والطمع — إنك تفتح التيربينات كل شهر — بيدي ٢٠٬٦٤٠ جيجاوات ساعة بس، وبينزل بالبحرية لأرضية ١٥٠ متر، وبيرجع ناقص في ديسمبر: أقل كهرباء من خطة منتهية على نفس الـ١٥٠ متر (٢٢٬٣٣٦)، وعلى منسوب أخطر.

Greed — opening the turbines every month — gives only 20,640 GWh, drops the lake to the 150 m floor, and still comes up short in December: less power than the plan that ends at the same 150 m (22,336), and on a riskier lake.

## جرّبها · Run it

افتح اللينك فوق، أو نزّل الريبو وافتح `index.html` — مفيش مكتبات ولا مفاتيح.

```bash
git clone https://github.com/shenoudaemad/aswan-release
cd aswan-release
python3 model.py      # الطمع مقابل الخطة، وخط الثمن
python3 verify.py     # فحوصات الموديل
```

## الفحوصات · What is verified

`verify.py` بيعدّي ١٩ فحص: تحويل التصريف من كم³/شهر لـم³/ث، قانون الكهرباء بفرق المنسوب، إن مفيش head = مفيش كهرباء، الميزان المائي، إن الخطة ما بتخرجش عن حدود البحرية وما بتقصّرش في الطلب، إن الخطة بتغلب الطمع من غير ما تنزل أقل منه، إن البرمجة الديناميكية بتوصل لنفس الحل الأمثل اللي بيطلع من تعداد كل البدائل في سنة صغيرة، إن خط الثمن ما بيطلعش أبدًا لما تطلب منسوب أعلى، إن سنة أغزر بتدي كهرباء أكتر، إن تيربينات أقدم بتدي أقل، والثبات.

`verify.py` runs 19 checks: the km³/month to m³/s conversion, the power law with head, no head means no power, mass balance, the plan staying inside the lake and meeting demand, the plan beating greed without ending lower, dynamic programming matching an exhaustive search on a small year, the price curve never rising as you ask for a higher lake, a wetter year giving more power, older turbines giving less, and determinism.

## الحدود الصادقة · Honest limits

- الوارد الشهري وطلب الأرض أرقام توضيحية على شكل سنة متوسطة، مش سلسلة قياس رسمية.
- منحنى مساحة البحرية تقريبي: المساحة بتزيد مع المنسوب بخط مستقيم.
- الكهرباء من القانون المذكور، من غير فقد في الترع ولا في المحولات، ومفيش سقف للتصريف اليومي.
- قرار واحد كل شهر: مفيش جدولة يومية ولا أسبوعية، والطلب ثابت جوه الشهر.
- مفيش أعطال ولا صيانة تيربينات ولا تبخير ولا تسريب من البحرية.
- الأرقام بتقارن سياسات تشغيل، مش تنبؤ بالإنتاج الحقيقي.

- Monthly inflow and downstream demand are illustrative numbers shaped like an average year, not an official measured series.
- The lake area curve is a straight-line approximation.
- Power uses the law above, with no canal or transformer losses and no daily release cap.
- One decision per month: no daily or weekly scheduling, and demand is flat inside a month.
- No turbine outages, maintenance, evaporation or seepage.
- These numbers compare operating policies, not a forecast of real output.

## الرخصة · Licence

MIT.
