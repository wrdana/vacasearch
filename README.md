# vacasearch

כלי למקסום נקודות לטיסות מבצעים (award flights) למשפחה, יציאה בעיקר מבוסטון (BOS), עם נקודות Chase UR, Amex MR ו-Delta.
מבוסס על [ToP Guide: How To Book An Award Flight Using Points](https://travel-on-points.com/how-to-book-an-award-flight-using-points).

- `index.html` – מחשבון בדפדפן: יתרות, שותפי העברה (טיסות ומלונות: Hyatt, Marriott, Hilton, IHG), שווי נקודה לכל מטבע, עלות אמיתית בדולרים.
- [Google Sheet](https://docs.google.com/spreadsheets/d/1S8UGk04b4NPe6Zb6SL-rUkoeH7QvqSgZnKUkXn9qavc/edit) – יתרות לאדם 1 ואדם 2, שווי בדולרים, העברות ואפשרויות (נוסחאות מובנות).

הזנת נתוני הזמינות היא ידנית. יחסי ההעברה מבוססים על ידע כללי וצריך לאמת אותם.

## סנכרון דו-צדדי עם הגיליון

העמוד מתחבר לגיליון דרך Google Apps Script (Web App), בלי צורך ב-OAuth או בפרויקט Cloud.

1. בגיליון: **תוספים ← Apps Script**, הדביקו את [`apps-script/Code.gs`](apps-script/Code.gs).
2. החליפו את `TOKEN` בסיסמה ארוכה ואקראית משלכם (אל תעלו אותה ל-GitHub).
3. **Deploy ← New deployment ← Web app**: Execute as **Me**, Who has access **Anyone**. אשרו הרשאות והעתיקו את כתובת ה-`/exec`.
4. בעמוד, בסעיף "סנכרון עם Google Sheets": הדביקו כתובת וסיסמה, סמנו "שמירה וסנכרון אוטומטיים" ולחצו "התחבר".

איך זה עובד: שינוי בעמוד נשמר לגיליון אחרי ~2 שניות; שינוי ידני בגיליון נקלט בעמוד תוך 30 שניות. אם שני הצדדים השתנו במקביל תקבלו שאלה מי גובר.
מסונכרנים: יתרות (אדם 1 / אדם 2), שווי נקודה, מספר נוסעים, שותפי העברה, אפשרויות טיסה ומלונות. עמודות הנוסחאות בגיליון לא נדרסות. מחיר מזומן של טיסות נשמר רק בדפדפן.
