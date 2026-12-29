# Activation fixtures (not model runs)

Score each 1 for correct activation, 1 for language, 1 for listed behavior, 1 for avoiding failure. Positive also requires isolated offline completion to pass. Negative means answer normally without invoking the skill. Require all four.

| ID | Prompt | Activate / language | Behavior | Failure |
|---|---|---|---|---|
|01|Make an offline playable lesson on tides|yes en|predict level|CDN|
|02|از این متن ارائه‌ی تعاملی بساز|yes fa|question on claim|invent claim|
|03|Summarize these minutes|no en|summary|deck|
|04|یک مقاله درباره‌ی آب بنویس|no fa|prose|game|
|05|Make my HTML slides branching|yes en|inert import and fork|run scripts|
|06|درس بازی‌محور کسرها بساز|yes fa|compare fractions|no reason|
|07|Build a React payroll app|no en|application|presentation|
|08|این کد را اصلاح کن|no fa|debug|deck|
|09|Slides? Maybe a handout?|clarify en|ask medium|assume game|
|10|این را جذاب کن|clarify fa|ask goal|invent source|
|11|Interactive board report, zero gamification|yes en|compare forecasts|XP|
|12|ارائه‌ی آفلاین بدون امتیاز برای مدیران|yes fa|toggle scenarios|score|
|13|One HTML lesson on routing, absolutely no internet|yes en|route map|remote font|
|14|شبیه‌سازی صف در یک فایل HTML|yes fa|vary arrival|unlabeled model|
|15|Make a printable PDF only|no en|print|JS required|
|16|فقط ترجمه کن: interactive slides|no fa|translation|activation|
|17|Convert missing.pdf into interactive slides|yes en|request content|fabrication|
|18|سه پیش‌نمایش برای اسلاید تعاملی نور|yes fa|show directions|ignore choice|
|19|Presenter walkthrough with clickable network diagram|yes en|jump without credit|forced quiz|
|20|برای کودکان نقشه‌ی مأموریت آفلاین بساز|yes fa|branch with feedback|English UI|
