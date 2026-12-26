# English بالعربي

## ربط الذكاء الاصطناعي
1. مفتاح API من https://platform.claude.com (خدمة مؤدى عنها، حدد سقف مصاريف).
2. https://dash.cloudflare.com > Workers & Pages > Create Worker > لصق server/worker.js > Deploy.
3. فإعدادات الـ Worker > Variables and Secrets زيد Secret سميتو ANTHROPIC_API_KEY.
4. انسخ رابط الـ Worker: فالتطبيق: محادثة مع AI > ⚙️ > لصق > حفظ. وقبل النشر حطو فـ AI_URL فـ assets/ai.js.
الرابط مفتوح: قبل النشر زيد Rate limiting باش ما يستغلوش شي واحد.

## قبل النشر
Play كيطلب AAB موقّع (ماشي هاد APK)، وسياسة خصوصية كتذكر أن رسائل المحادثة كتمشي للخادم، وزر للإبلاغ على أجوبة AI.
