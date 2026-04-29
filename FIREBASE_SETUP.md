# 🔧 Firebase Setup Guide - Multi-Device Cloud Sync

## Apa itu Setup Ini?
Dengan Firebase, konten yang Anda upload akan **otomatis tersinkronisasi** ke semua perangkat yang mengakses aplikasi ini. Tidak perlu lagi upload konten per-device!

---

## 📋 Langkah-Langkah Setup

### **Step 1: Buat Firebase Project**
1. Buka https://console.firebase.google.com
2. Klik **"Create Project"**
3. Nama project: `minecraft-addons-hub`
4. Pilih lokasi terdekat (Asia Southeast 1 untuk Indonesia)
5. Klik **"Create"**

### **Step 2: Setup Realtime Database**
1. Di menu sidebar, pilih **"Realtime Database"**
2. Klik **"Create Database"**
3. Lokasi: **"asia-southeast1"** (atau terdekat)
4. Mode: Pilih **"Start in test mode"** (untuk development)
5. Klik **"Enable"**

⚠️ **PENTING**: Di production, gunakan security rules yang proper!

### **Step 3: Get Firebase Config**
1. Di menu sidebar, klik **"Project Settings"** (icon gear)
2. Pilih tab **"General"**
3. Scroll ke bawah, cari **"Your apps"**
4. Klik **"Firebase SDK snippet"**, pilih **"Config"**
5. Copy konfigurasi yang muncul

### **Step 4: Update Config di script.js**

Buka file `script.js` dan cari bagian:

```javascript
const firebaseConfig = {
    apiKey: "AIzaSyDummy1234567890DummyKeyForTesting",
    authDomain: "minecraft-addons-hub.firebaseapp.com",
    databaseURL: "https://minecraft-addons-hub-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "minecraft-addons-hub",
    storageBucket: "minecraft-addons-hub.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abc123def456"
};
```

**Ganti dengan config Anda** yang sudah dicopy dari Firebase Console.

### **Step 5: Test Connection**

1. Buka aplikasi di browser
2. Lihat di console (F12 → Console tab)
3. Cari pesan:
   - ✅ `"Firebase initialized successfully"` = Berhasil!
   - ⚠️ `"Firebase init warning"` = Ada error (cek config)
4. Amati indicator di kanan bawah:
   - ☁️ **Cloud Sync Active** = Connected ke Firebase
   - 📱 **Local Storage Only** = Firebase tidak aktif

---

## 🧪 Testing Multi-Device Sync

### **Scenario 1: Upload dari Device A**
1. Buka aplikasi di Laptop → Upload konten "Test Addon"
2. Lihat di Firebase Console → Realtime Database
3. Data muncul di node `/contents`? ✅

### **Scenario 2: Akses dari Device B**
1. Buka aplikasi di HP dengan tab/browser baru
2. Otomatis load konten yang di-upload dari Laptop? ✅
3. Semua perubahan real-time? ✅

---

## 🔐 Security Rules (Production)

Saat ini menggunakan **"test mode"** (tidak aman untuk production).

Untuk production, update Rules di Firebase Console:

```json
{
  "rules": {
    "contents": {
      ".read": true,
      ".write": true,
      ".validate": "newData.isArray()"
    }
  }
}
```

Atau gunakan authentication untuk lebih aman.

---

## 🐛 Troubleshooting

### Problem: "Firebase initialized successfully" tidak muncul
**Solusi:**
- Cek console error (F12 → Console)
- Pastikan Firebase config benar
- Periksa internet connection

### Problem: Data tidak sync
**Solusi:**
- Refresh page dengan Ctrl+F5
- Cek URL database di Firebase Console
- Pastikan Realtime Database aktif

### Problem: Download count tidak sync
**Solusi:**
- App akan auto-sync saat download ditekan
- Jika tidak work, cek Firebase Rules

---

## 📊 Monitoring Data

Untuk melihat semua konten yang tersimpan:

1. Buka https://console.firebase.google.com
2. Pilih project `minecraft-addons-hub`
3. Menu → **Realtime Database**
4. Lihat node `/contents`
5. Semua upload Anda ada di sini!

---

## 💾 Backup Data

Firebase otomatis backup, tapi untuk backup manual:

1. Di Realtime Database, klik tombol **⋯** (three dots)
2. Pilih **"Export JSON"**
3. Data akan di-download sebagai file JSON

---

## ✅ Checklist

- [ ] Firebase Project dibuat
- [ ] Realtime Database aktif
- [ ] Config sudah update di script.js
- [ ] Console menunjukkan "Firebase initialized successfully"
- [ ] Indicator menunjukkan "☁️ Cloud Sync Active"
- [ ] Test upload dari 1 device
- [ ] Test buka dari device lain → data muncul?
- [ ] ✅ Selesai! Cloud sync aktif!

---

## 🚀 Next Steps

- Implementasi user authentication (untuk security lebih)
- Setup backup otomatis
- Implement offline support
- Add database indexes untuk performance

---

**Pertanyaan?** Lihat console (F12) untuk debug info!

Selamat! Aplikasi Anda sekarang bisa sync data across devices! 🎉
