# আসসালাতু ফিল কুরআন ওয়াল হাদিস

<p align="center">
  <img src="assets/cover.jpeg" alt="বইয়ের প্রচ্ছদ" width="220">
</p>

<p align="center">
  <b>প্রফেসর মোহাম্মদ গোলাম কিবরিয়া</b> সম্পাদিত এই গ্রন্থের একটি স্বতন্ত্র ওয়েবসাইট।<br>
  কোনো টাকা বা রেজিস্ট্রেশন ছাড়াই অনলাইনে পড়া, PDF ডাউনলোড এবং প্রিন্ট করা যাবে।
</p>

<p align="center">
  <a href="https://book.miqdad.asf.run">🌐 Live Book</a>
</p>

---

## ✨ বৈশিষ্ট্য

- **Read Book Online:** ওয়েবসাইটের ভিতরেই পুরো বই পড়া যাবে। মোবাইল, ট্যাবলেট ও কম্পিউটার সব জায়গায় কাজ করবে।
- **Continuous Scroll Reader:** পাতাগুলো একটানা নিচে নিচে সাজানো থাকে। Scroll করলে পাতা নম্বর নিজে থেকে বদলায়।
- **Download Free PDF:** বইটি PDF আকারে বিনামূল্যে ডাউনলোড করা যাবে।
- **Print Book:** বইটি প্রিন্ট করার সুবিধা।
- **3D Book View:** হোম পেজের 3D বইয়ে ক্লিক করলেই বই পড়া শুরু হবে।
- **Responsive Design:** যেকোনো স্ক্রিন সাইজে ভালোভাবে দেখাবে।
- **Lightweight:** বড় PDF হলেও শুধু প্রয়োজনীয় পাতা আঁকা হয়, তাই ফোন ধীর হয় না।

---

## 🧰 ব্যবহৃত প্রযুক্তি

| প্রযুক্তি | ব্যবহার |
|---|---|
| HTML5 | ওয়েবসাইটের কাঠামো |
| CSS3 | ডিজাইন, 3D book, responsive layout |
| JavaScript (ES6) | Reader, print ও interaction |
| [PDF.js](https://mozilla.github.io/pdf.js/) | ব্রাউজারে PDF দেখানো |
| GitHub Pages | Hosting |

---

## 📁 Folder Structure

```
asalat-book-website/
│
├── index.html                  # মূল পেজ
├── css/
│   └── style.css               # সব styling
├── js/
│   └── main.js                 # Reader, download, print এর কাজ
├── assets/
│   └── cover.jpeg              # বইয়ের প্রচ্ছদ
└── pdf/
    └── asalat-fil-quran-hadith.pdf   # বইয়ের PDF
```

---

## 🚀 Local এ চালানোর নিয়ম

PDF.js কাজ করার জন্য ওয়েব server দরকার। তাই `index.html` সরাসরি double-click করে খুললে reader কাজ করবে না।

**পদ্ধতি ১: VS Code Live Server**

1. VS Code এ Extensions থেকে **Live Server** install করুন।
2. `index.html` file এ right-click করে **Open with Live Server** চাপুন।

**পদ্ধতি ২: Terminal দিয়ে**

Node.js থাকলে project folder এ গিয়ে চালান:

```bash
npx serve .
```

তারপর browser এ `http://localhost:3000` (বা terminal এ যে address দেখাবে) খুলুন।

---

## 🌍 GitHub Pages এ Deploy করার নিয়ম

1. Repository তে **Settings → Pages** এ যান।
2. **Source:** `Deploy from a branch`
3. **Branch:** `main` এবং `/ (root)` সিলেক্ট করে **Save** চাপুন।
4. ১-২ মিনিট পর live link তৈরি হবে।


---

## ⚠️ গুরুত্বপূর্ণ নোট

- এই ওয়েবসাইটটি এখন **Demo** অবস্থায় আছে।
- বইয়ের বিষয়বস্তু, লেখা ও PDF এর সর্বস্বত্ব লেখক/প্রকাশকের। PDF প্রকাশের আগে অনুমতি নিশ্চিত করা হয়েছে কিনা তা যাচাই করুন।
- PDF এর আকার GitHub এর limit (সাধারণত 100 MB, web upload এ 25 MB) এর মধ্যে রাখুন।

---

## 🤝 অবদান ও পরামর্শ

ভুল, মুদ্রণ-বিচ্যুতি বা পরামর্শ থাকলে **Issues** ট্যাবে জানাতে পারেন। Pull request এর মাধ্যমে সংশোধনও পাঠানো যাবে।

---

## 📄 License

© আসসালাতু ফিল কুরআন ওয়াল হাদিস | সকল অধিকার সংরক্ষিত
