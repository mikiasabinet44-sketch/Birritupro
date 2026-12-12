// Amharic (አማርኛ) words for Birritu, part 1: the shell, Home, Analytics, Money in & out, Payment checks, notifications, Ask Birritu.
// Keys are the exact English text on screen. Sentences with changing parts are in i18n-am-patterns.js.
// A native speaker should review these before launch; anything missing simply stays in English.
window.AM_MONTHS = { Jan: "ጃንዋሪ", Feb: "ፌብሩዋሪ", Mar: "ማርች", Apr: "ኤፕሪል", May: "ሜይ", Jun: "ጁን", Jul: "ጁላይ", Aug: "ኦገስት", Sep: "ሴፕቴምበር", Oct: "ኦክቶበር", Nov: "ኖቬምበር", Dec: "ዲሴምበር",
  January: "ጃንዋሪ", February: "ፌብሩዋሪ", March: "ማርች", April: "ኤፕሪል", June: "ጁን", July: "ጁላይ", August: "ኦገስት", September: "ሴፕቴምበር", October: "ኦክቶበር", November: "ኖቬምበር", December: "ዲሴምበር" };
window.AM_MONTHS_SHORT = { Jan: "ጃንዩ", Feb: "ፌብሩ", Mar: "ማርች", Apr: "ኤፕሪ", May: "ሜይ", Jun: "ጁን", Jul: "ጁላይ", Aug: "ኦገስ", Sep: "ሴፕቴ", Oct: "ኦክቶ", Nov: "ኖቬም", Dec: "ዲሴም" };
window.AM_DAYS = { Mon: "ሰኞ", Tue: "ማክሰ", Wed: "ረቡዕ", Thu: "ሐሙስ", Fri: "ዓርብ", Sat: "ቅዳሜ", Sun: "እሑድ" };
window.AM_DICT = window.AM_DICT || {
  "Balance": "ቀሪ ሂሳብ", "not known yet": "ገና አልታወቀም",
  "Money you have now · all banks combined": "አሁን ያለዎት ገንዘብ · የሁሉም ባንኮች ድምር",
  "From the latest bank message of each account.": "ከእያንዳንዱ ሒሳብ የመጨረሻ የባንክ መልእክት የተወሰደ።",
  "Appears once a bank message that includes your balance arrives.": "ቀሪ ሂሳብ የያዘ የባንክ መልእክት ሲደርስ ይታያል።",
  "Year": "ዓመት", "Month": "ወር",};
Object.assign(window.AM_DICT, {
  // ---- shell and navigation
  "· All branches": "· ሁሉም ቅርንጫፎች", "all branches": "ሁሉም ቅርንጫፎች", "an unnamed sender": "ስም ከሌለው ላኪ", "unknown": "ያልታወቀ", "matched to invoice": "ከደረሰኝ ጋር ተዛምዷል", "Sandbox mode.": "የሙከራ ሁነታ።", "MoR mode.": "የገቢዎች ሚኒስቴር ሁነታ።", "Commercial Bank": "ንግድ ባንክ", "Amount (ETB, +income / -expense)": "መጠን (ብር፣ +ገቢ / -ወጪ)", "Language · ቋንቋ": "ቋንቋ · Language", "Claude is connected": "Claude ተገናኝቷል",
  "Prototype · sample data may be shown": "ሙከራ · የናሙና መረጃ ሊታይ ይችላል",
  "ብሪቱ · Books": "ብሪቱ · ሂሳብ",
  "Home": "መነሻ", "Dashboard": "ዳሽቦርድ", "Analytics": "ትንታኔ", "Money in & out": "ገቢና ወጪ", "Sales & cash": "ሽያጭና ጥሬ ገንዘብ",
  "Payment checks": "የክፍያ ማረጋገጫ", "Invoices": "ደረሰኞች", "Staff pay": "የሠራተኛ ደመወዝ", "Taxes": "ግብሮች", "Stock": "ክምችት",
  "e-Invoices": "ኢ-ደረሰኞች", "Ask your books": "መጽሐፍዎን ይጠይቁ", "Branches & settings": "ቅርንጫፎችና ቅንብሮች",
  "All branches": "ሁሉም ቅርንጫፎች", "Head Office": "ዋና መሥሪያ ቤት", "Branch": "ቅርንጫፍ", "Period": "ወቅት", "Language": "ቋንቋ",
  "Money": "ገንዘብ", "More": "ተጨማሪ", "Main": "ዋና", "More pages": "ተጨማሪ ገጾች", "Open menu": "ምናሌ ክፈት",
  "Bole Branch": "ቦሌ ቅርንጫፍ", "Mekanisa Branch": "መካኒሣ ቅርንጫፍ",

  // ---- Home: where the money comes from
  "Where your money comes from": "ገንዘብዎ ከየት እንደሚመጣ", "This month": "በዚህ ወር", "All time": "ሁልጊዜ", "all time": "ሁልጊዜ", "this month": "በዚህ ወር",
  "Cash, invoices & other": "ጥሬ ገንዘብ፣ ደረሰኞችና ሌሎች", "Cash & invoices": "ጥሬ ገንዘብና ደረሰኞች",
  "Commercial Bank of Ethiopia": "የኢትዮጵያ ንግድ ባንክ", "Bank of Abyssinia": "አቢሲኒያ ባንክ", "Mobile money": "የሞባይል ገንዘብ", "Telebirr": "ቴሌብር", "TELEBIRR": "ቴሌብር",
  "Copy": "ቅዳ", "Copied": "ተቀድቷል", "View detail": "ዝርዝር ይመልከቱ", "Nothing received yet": "እስካሁን ምንም አልተቀበለም", "payments ·": "ክፍያዎች ·", "payment ·": "ክፍያ ·",
  "of money in": "ከገቢው", "entries ·": "ግቤቶች ·", "entry ·": "ግቤት ·", "Nothing yet": "እስካሁን ምንም የለም", "None yet": "እስካሁን የለም", "Other entries": "ሌሎች ግቤቶች",
  "Account number": "የሂሳብ ቁጥር", "Copy account number": "የሂሳብ ቁጥር ቅዳ", "Account number copied": "የሂሳብ ቁጥር ተቀድቷል",
  "Previous card": "ቀዳሚ ካርድ", "Next card": "ቀጣይ ካርድ", "Money sources, swipe or use arrows": "የገንዘብ ምንጮች፣ ያንሸራትቱ ወይም ቀስቶችን ይጠቀሙ",
  "Unnamed sender": "ስም የሌለው ላኪ", "Unnamed": "ስም የሌለው", "Unrecognised sender": "ያልታወቀ ላኪ", "Cash": "ጥሬ ገንዘብ", "Card": "ካርድ", "ETB": "ብር",

  // ---- Home: today and the ask box
  "Today": "ዛሬ", "Urgent": "አስቸኳይ", "Open": "ክፈት", "Check": "ይመልከቱ", "Ask Birritu": "ብሪቱን ይጠይቁ", "Ask": "ጠይቅ",
  "Nothing to show yet.": "እስካሁን የሚታይ ነገር የለም።", "Nothing needs your attention right now.": "አሁን ትኩረት የሚሻ ነገር የለም።",
  "Answers come from your own records": "መልሶች ከራስዎ መዝገብ የሚመጡ ናቸው", "Your question": "ጥያቄዎ",
  "Who paid me today?": "ዛሬ ማን ከፈለኝ?", "Which channel brings in the most money?": "የትኛው መንገድ ብዙ ገንዘብ ያመጣል?",
  "Who owes me money?": "ከማን ገንዘብ መሰብሰብ አለብኝ?", "Who owes us money?": "ከማን ገንዘብ መሰብሰብ አለብን?",
  "What needs my attention?": "ትኩረቴን የሚሹ ነገሮች ምንድን ናቸው?", "What should I reorder?": "ምን እንደገና ማዘዝ አለብኝ?",
  "How much did we spend on rent this month?": "በዚህ ወር ለኪራይ ምን ያህል አወጣን?", "What are our sales this month?": "በዚህ ወር ሽያጫችን ስንት ነው?",
  "Will we run out of cash?": "ጥሬ ገንዘብ ያልቅብናል?", "Anything unusual I should look at?": "ማየት ያለብኝ ያልተለመደ ነገር አለ?",
  "Compare the branches": "ቅርንጫፎችን አወዳድር", "What taxes are due?": "የትኞቹ ግብሮች መከፈል አለባቸው?",
  "How is the business doing?": "ንግዱ እንዴት ነው?", "Sales today": "የዛሬ ሽያጭ", "Show open bills": "ክፍት ቢሎችን አሳይ", "Open the drawer": "መሳቢያውን ክፈት",
  "Open the drawer with 1000": "መሳቢያውን በ1000 ክፈት", "Anything unusual?": "ያልተለመደ ነገር አለ?", "And last month?": "ባለፈው ወርስ?", "Compare branches": "ቅርንጫፎችን አወዳድር",
  "What was spent?": "ምን ወጪ ተደረገ?", "Only Telebirr": "ቴሌብር ብቻ", "Only CBE": "CBE ብቻ", "Top customers": "ዋና ደንበኞች", "Show payroll": "ደመወዝ አሳይ",
  "What was spent this month?": "በዚህ ወር ምን ወጪ ተደረገ?", "Cash forecast": "የጥሬ ገንዘብ ትንበያ", "Record a 150 birr cash payout for onions": "ለሽንኩርት 150 ብር ጥሬ ገንዘብ ወጪ መዝግብ",
  "Yes, do it": "አዎ፣ አድርግ", "Cancel": "ሰርዝ", "Confirm": "አረጋግጥ",
  "Recent ledger activity": "የቅርብ ጊዜ የመዝገብ እንቅስቃሴ", "Date": "ቀን", "Description": "መግለጫ", "Category": "ምድብ", "Amount": "መጠን",
  "Sales Revenue": "የሽያጭ ገቢ", "Transport & Fuel": "ትራንስፖርትና ነዳጅ", "Supplies & Inventory": "አቅርቦትና ክምችት", "Rent": "ኪራይ", "Utilities": "የአገልግሎት ክፍያዎች",
  "Other Expense": "ሌላ ወጪ", "Other Income": "ሌላ ገቢ", "Uncategorized": "ያልተመደበ", "Salaries & Wages": "ደመወዝና ክፍያ", "Marketing": "ማስታወቂያ", "Professional Fees": "የባለሙያ ክፍያ",
  "Recent SMS payment events": "የቅርብ ጊዜ የኤስኤምኤስ ክፍያዎች", "Provider": "አቅራቢ", "From": "ከ", "Status": "ሁኔታ",
  "verified": "የተረጋገጠ", "pending": "በመጠባበቅ ላይ", "rejected": "ውድቅ የተደረገ", "duplicate": "ተደጋጋሚ", "unparsed": "ያልተነበበ", "matched": "የተዛመደ", "needs review": "ግምገማ ያስፈልገዋል",
  "Source": "ምንጭ", "manual": "በእጅ", "sms_payment": "የኤስኤምኤስ ክፍያ", "Confirm all": "ሁሉንም አረጋግጥ",

  // ---- Ask Birritu panel
  "Your books, in plain words": "መጽሐፍዎ፣ በቀላል ቃላት", "Clear": "አጽዳ", "Close": "ዝጋ", "Ask a question": "ጥያቄ ይጠይቁ", "Send": "ላክ",
  "Birritu reads your books and suggests next steps. It only changes something after you press Confirm.": "ብሪቱ መጽሐፍዎን አንብቦ ቀጣይ እርምጃዎችን ይጠቁማል። የሚቀይረው ነገር ቢኖር «አረጋግጥ»ን ከተጫኑ በኋላ ብቻ ነው።",
  "Birritu copilot": "የብሪቱ ረዳት", "Close copilot": "ረዳቱን ዝጋ", "Ask about payments, invoices, tax, stock": "ስለ ክፍያ፣ ደረሰኝ፣ ግብር ወይም ክምችት ይጠይቁ",
  "Hello! Ask me anything about your money, invoices, tax or stock.": "ሰላም! ስለ ገንዘብዎ፣ ደረሰኞችዎ፣ ግብርዎ ወይም ክምችትዎ ማንኛውንም ነገር ይጠይቁኝ።",
  "Thinking…": "በማሰብ ላይ…", "Answered by Claude": "በClaude የተመለሰ", "Answered from your records": "ከመዝገብዎ የተመለሰ", "Please check this before I do it:": "ከማደርገው በፊት እባክዎ ይህንን ያረጋግጡ፦",
  "Your books are on this device": "መጽሐፍዎ በዚህ መሣሪያ ላይ ነው",

  // ---- notifications
  "Notifications": "ማሳወቂያዎች", "Mark all read": "ሁሉንም እንደተነበበ ምልክት አድርግ", "All": "ሁሉም", "Unread": "ያልተነበቡ", "Mark read": "እንደተነበበ ምልክት አድርግ",
  "Running low": "እያለቀ ነው", "Out of stock": "ክምችት አልቋል", "Invoice overdue": "ደረሰኝ ጊዜው አልፏል", "Invoice due soon": "ደረሰኝ በቅርቡ ይደርሳል",
  "Tax due soon": "ግብር በቅርቡ ይደርሳል", "Tax is late": "ግብር ዘግይቷል", "Payment needs a look": "ክፍያ ማየት ያስፈልገዋል", "Message could not be read": "መልዕክቱን ማንበብ አልተቻለም",
  "Info": "መረጃ", "Money received": "ገንዘብ ተቀብሏል", "Staff pay waiting for approval": "የሠራተኛ ደመወዝ ይሁንታ እየጠበቀ ነው", "Staff pay is coming up": "የሠራተኛ ደመወዝ ጊዜ እየደረሰ ነው",
  "Alert settings": "የማሳወቂያ ቅንብሮች", "Choose what you want to hear about.": "ስለምን እንዲነገርዎ እንደሚፈልጉ ይምረጡ።", "Payments to review": "የሚገመገሙ ክፍያዎች",
  "Unreadable messages": "ሊነበቡ ያልቻሉ መልዕክቶች", "Invoices due or overdue": "የሚደርሱ ወይም ጊዜያቸው ያለፈባቸው ደረሰኞች", "Low stock": "ዝቅተኛ ክምችት", "Tax deadlines": "የግብር ማብቂያ ቀኖች",
  "Desktop alerts are blocked in your browser settings.": "የዴስክቶፕ ማሳወቂያዎች በአሳሽዎ ቅንብር ታግደዋል።", "Alerts only arrive while Birritu is open in a browser tab.": "ማሳወቂያዎች የሚደርሱት ብሪቱ በአሳሽ ትር ውስጥ ክፍት ሲሆን ብቻ ነው።",
  "Close notifications": "ማሳወቂያዎችን ዝጋ", "just now": "አሁን", "yesterday": "ትናንት", "No notifications": "ምንም ማሳወቂያ የለም", "You're all caught up.": "ሁሉንም ጨርሰዋል።",
  "This browser can't show desktop alerts.": "ይህ አሳሽ የዴስክቶፕ ማሳወቂያዎችን ማሳየት አይችልም።",

  // ---- Home panels
  "Net position": "የተጣራ አቋም", "Awaiting review": "ግምገማ በመጠበቅ ላይ", "AI-suggested transactions to confirm": "ለማረጋገጥ በኤአይ የተጠቆሙ ግብይቶች", "Unparsed SMS": "ያልተነበበ ኤስኤምኤስ",
  "Needs manual entry/fix": "በእጅ ማስገባት ወይም ማስተካከል ያስፈልጋል", "Open invoices": "ክፍት ደረሰኞች", "Tax due": "የሚከፈል ግብር", "Across all pending filings": "በሁሉም በመጠባበቅ ላይ ባሉ ማስፈጸሚያዎች",
  "Employees": "ሠራተኞች", "Active on payroll": "በደመወዝ ዝርዝር ላይ ያሉ", "Inventory value": "የክምችት ዋጋ", "AI: needs attention": "ኤአይ፦ ትኩረት ያስፈልጋል", "Right now": "አሁን",
  "Looking at: All branches": "እየታየ ያለው፦ ሁሉም ቅርንጫፎች", "Urgent items": "አስቸኳይ ጉዳዮች",

  // ---- Analytics
  "How the business did over the last": "ንግዱ በቅርብ ጊዜ እንዴት እንደነበር", "Money in": "ገቢ", "Money out": "ወጪ", "Profit": "ትርፍ", "Profit margin": "የትርፍ መጠን",
  "money in minus money out": "ገቢ ሲቀነስ ወጪ", "no earlier period to compare": "ለማወዳደር ቀዳሚ ወቅት የለም", "What stands out": "ጎልቶ የሚታየው", "Worked out from your numbers": "ከቁጥሮችዎ የተሰላ",
  "Good": "ጥሩ", "Note": "ማስታወሻ", "Watch": "ይጠንቀቁ", "Things to double-check": "እንደገና ሊመረመሩ የሚገቡ", "From the AI checks": "ከኤአይ ምርመራዎች", "medium": "መካከለኛ", "low": "ዝቅተኛ", "high": "ከፍተኛ",
  "Money over time": "ገንዘብ በጊዜ ሂደት", "Money in and out by month": "ገቢና ወጪ በወር", "Month": "ወር", "In (ETB)": "ገቢ (ብር)", "Out (ETB)": "ወጪ (ብር)", "Net (ETB)": "የተጣራ (ብር)",
  "Money in by weekday": "ገቢ በሳምንቱ ቀን", "Which days earn most": "የትኞቹ ቀናት ብዙ ያስገኛሉ", "Biggest movements": "ትልልቅ እንቅስቃሴዎች", "Largest single entries": "ትልልቅ ነጠላ ግቤቶች", "What": "ምን",
  "Where the money comes from and goes": "ገንዘቡ ከየት እንደሚመጣና ወዴት እንደሚሄድ", "Money in by channel": "ገቢ በመንገድ", "Where money goes": "ገንዘብ ወዴት ይሄዳል", "Spending by category": "ወጪ በምድብ",
  "What you earn from": "ገቢዎ ከምን እንደሚገኝ", "Income by category": "ገቢ በምድብ", "Customers and invoices": "ደንበኞችና ደረሰኞች", "Who owes you and how fast you get paid.": "ማን እንደሚበደርዎትና ምን ያህል በፍጥነት እንደሚከፈሉ።",
  "Invoiced": "የተሰጠ ደረሰኝ", "Collected": "የተሰበሰበ", "Still owed to you": "አሁንም ለእርስዎ የሚከፈል", "All open invoices": "ሁሉም ክፍት ደረሰኞች", "Customers": "ደንበኞች", "On your books": "በመጽሐፍዎ ላይ",
  "Who owes you, by how late": "ማን እንደሚበደርዎት፣ በመዘግየት መጠን", "Not yet due": "ገና ጊዜው ያልደረሰ", "Top customers": "ዋና ደንበኞች", "By amount invoiced": "በደረሰኝ መጠን", "Customer": "ደንበኛ",
  "Billed (ETB)": "የተሰጠ (ብር)", "Owed (ETB)": "የሚከፈል (ብር)", "What you hold, what is selling and what to reorder.": "ያለዎት፣ የሚሸጠውና እንደገና ሊታዘዝ የሚገባው።", "Stock value": "የክምችት ዋጋ",
  "To reorder": "ለማዘዝ", "Running low soon": "በቅርቡ የሚያልቅ", "Products with none left": "ምንም ያልቀረባቸው ምርቶች", "Slow sellers": "ቀስ ብለው የሚሸጡ", "Reorder soon": "በቅርቡ እንደገና ይዘዙ",
  "Based on how fast each sells": "እያንዳንዱ ምን ያህል በፍጥነት እንደሚሸጥ መሠረት በማድረግ", "Product": "ምርት", "Left": "የቀረ", "Cover": "የሚበቃበት ጊዜ", "Order": "ትዕዛዝ",
  "Most money held in stock": "በክምችት ውስጥ ብዙ ገንዘብ የተያዘባቸው", "On hand": "በእጅ ያለ", "Tied up (ETB)": "የታሰረ (ብር)", "Last sold": "መጨረሻ የተሸጠበት", "Never": "በጭራሽ",
  "Staff": "ሠራተኞች", "Monthly pay bill": "ወርሃዊ የደመወዝ ወጪ", "Salaries and allowances": "ደመወዝና አበል", "Average basic salary": "አማካይ መሠረታዊ ደመወዝ", "Per person": "በአንድ ሰው",
  "Share of money in": "የገቢ ድርሻ", "Pay bill compared with money in": "የደመወዝ ወጪ ከገቢ ጋር ሲነጻጸር", "Pay runs": "የደመወዝ ሥራዎች", "No pay runs yet. Run your first one on the Staff pay page.": "እስካሁን የደመወዝ ሥራ የለም። የመጀመሪያውን በሠራተኛ ደመወዝ ገጽ ያስኪዱ።",
  "Pay bill by branch": "የደመወዝ ወጪ በቅርንጫፍ", "Monthly pay (ETB)": "ወርሃዊ ደመወዝ (ብር)", "Waiting to be filed": "ለማስገባት በመጠባበቅ ላይ", "All pending filings": "ሁሉም በመጠባበቅ ላይ ያሉ ማስፈጸሚያዎች",
  "Already filed or paid": "ቀድሞ የገባ ወይም የተከፈለ", "Recent filings": "የቅርብ ጊዜ ማስፈጸሚያዎች", "By type": "በአይነት", "Staff income tax": "የሠራተኛ የገቢ ግብር", "Pension": "ጡረታ", "VAT": "ተ.እ.ታ", "Withholding tax": "ተቀናሽ ግብር",
  "Filings": "ማስፈጸሚያዎች", "Tax": "ግብር", "Due": "የሚደርስበት", "paid": "የተከፈለ", "filed": "የገባ", "Branches side by side": "ቅርንጫፎች ጎን ለጎን", "Branch comparison (amounts in ETB)": "የቅርንጫፎች ንጽጽር (መጠን በብር)",
  "Net": "የተጣራ", "Owed to you": "ለእርስዎ የሚከፈል", "Every figure here comes from your own entries. Nothing is estimated except the reorder advice, which uses how fast each product has been selling.": "እዚህ ያሉት ሁሉም አሃዞች ከራስዎ ግቤቶች የመጡ ናቸው። ከእንደገና ማዘዣ ምክር በስተቀር ምንም ነገር አልተገመተም፤ ምክሩ እያንዳንዱ ምርት ምን ያህል በፍጥነት እንደተሸጠ ይጠቀማል።",
  "Time range": "የጊዜ ክልል", "vs earlier period": "ከቀዳሚው ወቅት ጋር", "Money in and money out for each month": "ለእያንዳንዱ ወር ገቢና ወጪ", "Money in for each day of the week": "ለእያንዳንዱ የሳምንቱ ቀን ገቢ",
  "Customers and invoices — who owes you and how fast you get paid.": "ደንበኞችና ደረሰኞች — ማን እንደሚበደርዎትና ምን ያህል በፍጥነት እንደሚከፈሉ።",

  // ---- Money in & out
  "+ Add transaction": "+ ግብይት ጨምር", "All transactions": "ሁሉም ግብይቶች", "New transaction": "አዲስ ግብይት", "This expense includes": "ይህ ወጪ የሚያካትተው",
  "Only for expenses (negative amounts). Claimed VAT is deducted from the VAT you owe on sales.": "ለወጪዎች ብቻ (አሉታዊ መጠኖች)። የተጠየቀው ተ.እ.ታ በሽያጭ ላይ ከሚከፍሉት ተ.እ.ታ ይቀነሳል።",
  "Save — AI will suggest a category": "አስቀምጥ — ኤአይ ምድብ ይጠቁማል", "Ledger": "የሂሳብ መዝገብ", "AI-categorized; confirm suggestions below": "በኤአይ የተመደበ፤ ከታች ያሉትን ጥቆማዎች ያረጋግጡ",
  "Confirm": "አረጋግጥ", "Transaction added": "ግብይት ተጨምሯል", "Category confirmed": "ምድብ ተረጋግጧል", "Filter": "አጣራ", "In this month": "በዚህ ወር ገቢ", "Out this month": "በዚህ ወር ወጪ", "In, all time": "ገቢ፣ ሁልጊዜ", "Out, all time": "ወጪ፣ ሁልጊዜ",
  "No out transactions on this account yet.": "በዚህ ሂሳብ ላይ እስካሁን ወጪ ግብይት የለም።", "Looking at": "እየታየ ያለው", "Refresh": "አድስ", "e.g. Paid electricity bill": "ለምሳሌ፦ የኤሌክትሪክ ሂሳብ ተከፍሏል",
  "Tb": "ቴብ", "Tel": "ቴል", "Account": "ሂሳብ",

  // ---- Payment checks
  "+ Simulate incoming SMS": "+ የሚመጣ ኤስኤምኤስ አስመስል", "Ingest an SMS payment notification": "የኤስኤምኤስ ክፍያ ማሳወቂያ አስገባ", "Provider (optional — auto-detected if omitted)": "አቅራቢ (አማራጭ — ካልተሞላ በራስ ይታወቃል)",
  "Auto-detect": "በራስ ፈልግ", "Raw SMS text": "ያልተሰራ የኤስኤምኤስ ጽሑፍ", "Ingest & verify": "አስገባና አረጋግጥ", "Payment events": "የክፍያ ክስተቶች", "Parsed, verified, and auto-matched to invoices": "ተነቧል፣ ተረጋግጧል፣ ከደረሰኞች ጋር በራስ ተዛምዷል",
  "Received": "የተቀበለ", "Ref": "ማጣቀሻ", "Match": "ተዛማጅ", "Reject": "ውድቅ አድርግ", "Apply to invoice…": "ለደረሰኝ ተግብር…", "Marked rejected": "ውድቅ ተደርጓል", "Applied to invoice": "ለደረሰኝ ተተግብሯል",
  "Payment verified & posted": "ክፍያ ተረጋግጦ ተመዝግቧል", "SMS could not be fully parsed — review it below": "ኤስኤምኤሱን ሙሉ በሙሉ ማንበብ አልተቻለም — ከታች ይገምግሙ", "Recorded": "ተመዝግቧል",
});
