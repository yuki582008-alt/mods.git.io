# 🎮 Minecraft Addons Hub - Multi-Device Cloud Sync Edition

## ✨ Fitur Baru: Cloud Sync dengan Firebase

Aplikasi sekarang support **real-time sync** across devices menggunakan Firebase Realtime Database!

### 📱 Bagaimana Cara Kerjanya?

```
Perangkat A (Laptop)           Firebase Cloud              Perangkat B (HP)
├─ Upload "Dragon Mod"  ────→  ☁️  ←────  Auto load "Dragon Mod"
├─ Delete konten        ────→  ☁️  ←────  Konten hilang dari HP juga
├─ Download +1 count    ────→  ☁️  ←────  Counter update di semua device
```

---

## 🚀 Quick Start

### Tanpa Firebase (Local Storage Only)
```
✅ Buka file index.html langsung
❌ Data hanya tersimpan di device itu saja
```

### Dengan Firebase (Cloud Sync)
```
1. Setup Firebase (lihat FIREBASE_SETUP.md)
2. Copy credentials Firebase ke script.js
3. Buka aplikasi → "☁️ Cloud Sync Active" akan muncul
✅ Semua data auto-sync ke cloud!
```

---

## 📋 File-File Penting

| File | Fungsi |
|------|--------|
| `index.html` | UI + Firebase SDK |
| `script.js` | Logic + Firebase functions |
| `style.css` | Styling |
| **`FIREBASE_SETUP.md`** | **📖 Panduan setup Firebase** |

---

## 🔍 Fitur Firebase Integration

### ✅ Implemented
- ☁️ Real-time sync ke Firestore
- 📱 Auto-load dari cloud saat page load
- 🔄 Real-time listener untuk update otomatis
- 💾 Dual storage (localStorage + Firebase)
- 🔐 Fallback ke localStorage jika Firebase down

### 🆕 Fitur
- **Upload**: Auto-sync ke Firebase
- **Delete**: Auto-remove dari cloud
- **Download**: Counter update real-time
- **Indicator**: Status sync di bottom-right

---

## 🧪 Testing

### Local Only (Sebelum Setup Firebase)
```
📱 Indicator: "📱 Local Storage Only"
✅ Semua fitur tetap jalan
❌ Tidak bisa sync antar device
```

### Cloud Sync (Setelah Setup Firebase)
```
☁️ Indicator: "☁️ Cloud Sync Active"
✅ Upload → auto-sync
✅ Delete → auto-sync
✅ Multi-device → data sama
✅ Offline → localStorage backup
```

---

## 🛠️ Development

### Console Debugging
Buka F12 → Console untuk melihat:
```javascript
✅ Firebase initialized successfully
✅ Data synced to Firebase
🔄 Real-time update: 3 items
```

### Firebase Console
Monitoring data real-time di: https://console.firebase.google.com

---

## 📊 Architecture

```
┌─────────────────────────────────────┐
│   Web App (index.html)              │
├─────────────────────────────────────┤
│                                     │
│  UI Layer (HTML/CSS)                │
│         ↓                           │
│  Logic Layer (JavaScript)           │
│         ↓ ↓ ↓                       │
│  ┌──────┴──────┬──────────┐         │
│  │             │          │         │
│  ↓             ↓          ↓         │
│ localStorage Firebase  IndexedDB    │
│  (5-10MB)    (unlimited) (advanced) │
│             (Implemented)           │
└─────────────────────────────────────┘
```

---

## 🔐 Security

### Current Setup (Test Mode)
- ✅ Gratis
- ✅ Development friendly
- ⚠️ Tidak aman untuk production

### Production Setup
- Add authentication
- Update Firestore security rules
- Enable SSL/TLS encryption

---

## 📞 Troubleshooting

| Issue | Solution |
|-------|----------|
| Cloud Sync tidak aktif | Baca FIREBASE_SETUP.md |
| Data tidak sync | Cek Firebase config di script.js |
| Console error | Lihat detail error di F12 → Console |
| Offline tidak work | Gunakan localStorage (fallback) |

---

## 🎯 Next Steps

- [ ] Setup Firebase (FIREBASE_SETUP.md)
- [ ] Test multi-device sync
- [ ] Add user authentication
- [ ] Setup production rules
- [ ] Monitor dengan Firebase Console

---

**Status:** ✅ Ready for Cloud Sync!

Dokumentasi lengkap → Baca `FIREBASE_SETUP.md`
