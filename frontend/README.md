# Vendor Management Mobile App

Plain React Native CLI mobile app for the Building Material Vendor Management SaaS.

## Screens

- Login
- Dashboard
- Create Order
- Orders List
- Order Detail
- Delivery
- Pickup
- Payment

## Setup

```bash
npm install
npm run start
```

In another terminal:

```bash
npm run android
```

The Android native project is included under `android/`.

This repository includes lightweight `android/gradlew` and `android/gradlew.bat` launchers that delegate to a system `gradle` command. If your machine does not have Gradle installed, generate the official wrapper after installing dependencies:

```bash
cd android
gradle wrapper
```

## API URL

The API base URL is defined in:

```text
src/config/env.ts
```

Default:

```text
Android emulator: http://10.0.2.2:3000/api/v1
iOS simulator: http://localhost:3000/api/v1
```

For a physical device, replace the host in `src/config/env.ts` with your computer's LAN IP:

```text
http://192.168.x.x:3000/api/v1
```

## Login

Seeded backend credentials:

```text
Mobile: 9876543210
OTP: 123456
```

## Main Files

- `src/api`: Axios client and endpoint wrappers.
- `src/context/AuthContext.tsx`: JWT token persistence and session state.
- `src/navigation`: Root, tab, and order stack navigation.
- `src/screens`: All product screens.
- `android`: Android native project.
