# Oyun Dünyası — ajan talimatları

Bu dosya projenin **tek ortak talimat kaynağıdır**. İki geliştirici iki farklı ajanla çalışıyor:
Abdullah → Claude Code (`CLAUDE.md` bu dosyayı içe aktarır), Baran → Codex (bu dosyayı doğrudan okur).
Kural, karar veya yapı değişirse **bu dosyayı güncelle**; `CLAUDE.md`'ye ayrı kural yazma. Böylece iki ajan hep aynı bilgiyle çalışır.

## Proje özeti

Mobil (Android + iOS) çoklu oyun platformu. Expo SDK 58, React Native, TypeScript, Expo Router, Zustand, Reanimated.
Tek kod tabanı: platforma özel kod gerekirse `Platform.OS` veya `.ios.tsx` / `.android.tsx` dosyalarıyla, ayrı fork açmadan.
Arayüz dili Türkçe; kod yorumları da Türkçe.

## Klasör yapısı

- `src/app/` — ekranlar (Expo Router). `(tabs)/` = Oyunlar, Lig, Profil sekmeleri; `oyun/[id].tsx` = ortak quiz ekranı; `sonuc.tsx` = sonuç ekranı.
- `src/games/registry.ts` — oyun listesi. `src/games/questions.ts` — quiz oyunlarının soru üreticileri.
- `src/store/progress.ts` — XP, seri, lig ve oyun istatistikleri (Zustand + AsyncStorage, yerel).
- `src/lib/xp.ts` — XP/seviye hesapları. `src/lib/league.ts` — lig kuralları ve (şimdilik sahte) rakipler.
- `src/components/` — ortak bileşenler (`ChunkyButton`, `ProgressBar`, `StatPill`, `Bouncy`, `Confetti`).
- `src/theme.ts` — renkler, köşe yarıçapları, gölge. Renkleri doğrudan yazma, buradan al.
- `src/data/` — statik veri (ülkeler, sorular).

## Yeni oyun ekleme

1. Quiz tipi oyunsa: `questions.ts` içindeki `QUESTION_MAKERS`'a üretici ekle, `registry.ts`'e satır ekle (`ready: true`). Ekran otomatik çalışır.
2. Farklı mekanikli oyunsa: `src/app/oyun/<id>.tsx` ekranı yaz; bitişte `/sonuc`'a `id, xp, correct, total, combo, failed` parametreleriyle `router.replace` yap. XP'yi oyun ekranı değil sonuç ekranı (`finishGame`) kaydeder.

## Ürün kuralları (kararlaştırıldı)

- Duolingo benzeri sistem: XP, günlük seri, günlük hedef, seviye, haftalık lig (6 lig, 20 kişilik grup, ilk 5 çıkar / son 5 düşer).
- Her oyun için ayrı skor tablosu + genel tablo.
- Misafir olarak oynanabilir; kullanıcı adı profilden değişir.
- Şimdilik her şey yerel. Supabase (giriş, gerçek lig, skor tabloları) sonra eklenecek; anahtarlar `.env` içinde, asla repoya girmez. XP hesabı sunucuya (Edge Function) taşınacak.
- Tasarım çizgisi: renkli, iç açıcı, bol animasyon ve geri bildirim (titreşim, zıplayan öğeler, konfeti). Tok "ChunkyButton" stili, kalın yazı (800–900).

## Ortak çalışma kuralları

- Çalışmaya başlamadan `git pull`. Her iş kendi dalında (`ozellik/<kisa-ad>`), `main`'e pull request ile girer.
- Aynı dosyalarda aynı anda çalışmamak için kimin neyle uğraştığını PR/issue'da belirt.
- Bitirmeden önce `npx tsc --noEmit` ve `npx expo-doctor` çalıştır.
- Paket kurulumu: `npm install --legacy-peer-deps` (bir peer uyuşmazlığı var).
- Windows PowerShell 5.1 JSON dosyalarına BOM ekler; `app.json`/`package.json`'ı PowerShell `Set-Content` ile yazma.

---

This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
