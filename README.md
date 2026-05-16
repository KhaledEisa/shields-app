# Shields — Smart Home Security App

React Native mobile app for the Shields smart home security system. Built with Expo SDK 54 and expo-router.

## Features

- **Live Dashboard** — real-time sensor status with 2-second polling (fire, gas, water, motion, temperature, humidity)
- **Camera Feed** — MJPEG live stream from the front gate camera with person detection count
- **Alert History** — persistent log of all security events with color-coded severity
- **Access Control** — generate, copy, and revoke guest one-time codes; view last access event
- **Settings** — configure server IP/port, Expo push notifications, and temperature alert threshold
- **Push Notifications** — instant alerts for fire, gas, water, motion, and access events via Expo Push

## Screens

| Tab | Description |
|-----|-------------|
| 🏠 Dashboard | Sensor grid, alarm banner, window + faucet controls |
| 📷 Camera | Live MJPEG stream, person count badge |
| 🔔 Alerts | Alert history with clear-all |
| 🔑 Access | OTP generator with countdown, last access log |
| ⚙️ Settings | Server config, notifications, thresholds |

## Requirements

- [Expo Go](https://expo.dev/go) on iOS or Android (SDK 54)
- Shields backend running on your Raspberry Pi ([shields-es](https://github.com/KhaledEisa/shields-es))
- Both devices on the same network, or connected via [Tailscale](https://tailscale.com)

## Getting Started

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go. On first launch, go to **Settings** and enter your Pi's IP address.

## Remote Access

Install Tailscale on both the Pi and your phone, then enter the Pi's Tailscale IP (`100.x.x.x`) in Settings. This gives you secure remote access from anywhere without port forwarding.

## Stack

- **Expo SDK 54** / React Native 0.76.9
- **expo-router v4** — file-based tab navigation
- **Zustand v5** — state management with AsyncStorage persistence
- **react-native-webview** — MJPEG camera stream
- **expo-notifications** — Expo Push Notifications

## Project Structure

```
shields-app/
├── app/
│   ├── _layout.tsx          # Root layout, app init
│   └── (tabs)/
│       ├── _layout.tsx      # Tab bar configuration
│       ├── index.tsx        # Dashboard
│       ├── camera.tsx       # Camera feed
│       ├── alerts.tsx       # Alert history
│       ├── access.tsx       # Access control
│       └── settings.tsx     # Settings
├── components/
│   ├── AlarmBanner.tsx      # Animated alarm status bar
│   ├── SensorRow.tsx        # Single sensor status row
│   ├── StatusDot.tsx        # Animated status indicator dot
│   └── ZoneCard.tsx         # Section card container
├── constants/
│   └── theme.ts             # Colors, spacing, radius tokens
├── services/
│   ├── api.ts               # REST API wrapper
│   └── notifications.ts     # Push notification registration
└── store/
    ├── alertStore.ts        # Alert history (persisted)
    ├── homeStore.ts         # Live sensor state + polling
    └── settingsStore.ts     # Server config (persisted)
```

## Backend

See [shields-es](https://github.com/KhaledEisa/shields-es) for the Raspberry Pi backend (Flask, gpiozero, YOLOv8).
