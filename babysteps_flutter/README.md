# babysteps. — Flutter Companion App

A full-featured **Flutter** mobile companion app living beside the **babysteps.** Next.js website.

It mirrors the website's pastel palette (`#fff9f4` cream, `#f45b9a` pink, `#6fb43a` green, `#e8a21f` amber, `#7651a5` purple), **Nunito + Caveat** typography, illustrations, data models, demo seed data (`vansh@babysteps.app` / `babysteps`), and local persistence (using `shared_preferences`).

## Included Screens

- **Welcome, Login, Sign up & Connect Partner** (`lib/screens/auth_screens.dart`)
- **Dashboard** with hero banner, quick actions, today's tasks, My/Our/Partner goal columns, XP streak & daily quote (`lib/screens/dashboard_screen.dart`)
- **My Dreams** with search, status filters, add/delete, milestone checkboxes, progress bar & updates (`lib/screens/dreams_screen.dart`)
- **My Tasks** with Today / Upcoming / Completed / All tabs, subtasks, recurring tasks & reminders (`lib/screens/tasks_screen.dart`)
- **Partner's Space** with shared partner goals and live cheer/encouragement wall (`lib/screens/partner_screen.dart`)
- **Our Dreams** for shared couple goals (`lib/screens/our_dreams_screen.dart`)
- **Bet Arena** for friendly challenges with accept/negotiate/decline, proof submission & rewards (`lib/screens/bet_arena_screen.dart`)
- **Calendar** monthly grid with colored event dots and add/delete event sheet (`lib/screens/calendar_screen.dart`)
- **Chat** with message bubbles, long-press heart reactions, typing indicator & simulated replies (`lib/screens/chat_screen.dart`)
- **Achievements** with XP level progress and badge grid (`lib/screens/achievements_screen.dart`)
- **Reviews** weekly 5-question reflection form, reactions & comments (`lib/screens/reviews_screen.dart`)
- **Little Things** with all 7 tabs: Dream Jar, Future Letters, Promise Wall, Memory Lane, Focus Together (Pomodoro), Virtual Garden & Surprise Mode (`lib/screens/little_things_screen.dart`)
- **Settings** profile, partner nickname/pronouns, privacy toggles, demo reset & log out (`lib/screens/settings_screen.dart`)

## Getting Started

1. Install the Flutter SDK (3.3+ Dart / Flutter 3.19+) from https://docs.flutter.dev/get-started/install
2. From this folder (`babysteps_flutter/`), generate the native platform folders (`android/`, `ios/`, `web/`, etc.) without overwriting `lib/` or `assets/`:

```powershell
cd babysteps_flutter
flutter create . --project-name babysteps_app --platforms android,ios,web
flutter pub get
flutter run
```

> **Note:** When running `flutter create .`, if Flutter asks about overwriting `pubspec.yaml` or `lib/main.dart`, keep the existing files in this repo. On fresh installs you can also check with `flutter analyze` and `flutter test`.

## Project Layout

```
babysteps_flutter/
  assets/images/          # Copied from ../public/images/
  lib/
    main.dart             # App entry & auth/connect gate
    core/
      theme.dart          # Colors, typography (Nunito + Caveat), Material 3 theme
      models.dart         # Typed Dart models + JSON serialization
      utils.dart          # Dates, XP levels, progress, partner pronoun helpers
      seed_data.dart      # Demo & fresh state matching ../lib/mock-data.ts
      app_controller.dart # ChangeNotifier state + SharedPreferences persistence
    widgets/
      common.dart         # DreamCanvas, BrandLogo, SoftCard, StatusPill, ProgressBar, AppAvatar
      goal_widgets.dart   # GoalCard, GoalDetailSheet, GoalFormSheet
    screens/
      app_shell.dart      # App bar, notifications sheet, drawer & bottom nav
      auth_screens.dart
      dashboard_screen.dart
      dreams_screen.dart
      tasks_screen.dart
      partner_screen.dart
      our_dreams_screen.dart
      bet_arena_screen.dart
      calendar_screen.dart
      chat_screen.dart
      achievements_screen.dart
      reviews_screen.dart
      little_things_screen.dart
      settings_screen.dart
  test/
    widget_test.dart
```
