# Contributing to the Taximeter App

First off, thank you for considering contributing to this project! Your help is greatly appreciated.

These guidelines will help you get started with the development process and ensure that we maintain a consistent and high-quality codebase.

## Table of Contents

- [Getting Started](#getting-started)
- [Code Style](#code-style)
- [Component and Hook Structure](#component-and-hook-structure)
- [State Management](#state-management)
- [Data Management](#data-management)
- [Navigation](#navigation)
- [UI and Styling](#ui-and-styling)
- [Testing](#testing)
- [Committing and Pull Requests](#committing-and-pull-requests)
- [Ad Integration](#ad-integration)

## Getting Started

1.  **Fork and Clone:** Fork the repository and clone it to your local machine.
2.  **Install Dependencies:** Navigate to the project directory and run the following command to install the necessary dependencies:

    ```bash
    npm install
    ```

3.  **Set Up Environment Variables:** This project uses Supabase for its backend. You will need to create a `.env` file in the root of the project and add your Supabase URL and anonymous key:

    ```
    EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
    EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
    ```

    You can get these from your Supabase project settings.

4.  **Run the App:** To start the development server, run:

    ```bash
    npm run dev
    ```

    This will open the Expo developer tools in your browser. You can then run the app on a simulator or on your own device using the Expo Go app.

## Code Style

We use [Prettier](https://prettier.io/) for code formatting and ESLint for linting.

-   **Formatting:** Before committing your changes, please run the formatter to ensure a consistent style:

    ```bash
    npx prettier --write .
    ```

-   **Linting:** To check for any linting errors, run:

    ```bash
    npm run lint
    ```

-   **Type Checking:** This is a TypeScript project. Please run the type checker to catch any potential errors:

    ```bash
    npm run typecheck
    ```

## Component and Hook Structure

-   **Screens:** Screens are located in the `app` directory and follow the Expo Router file-based routing system.
-   **Components:** Reusable components should be placed in a `components` directory (you can create it if it doesn't exist).
-   **Hooks:** Custom hooks are located in the `hooks` directory. When creating a new hook, please follow the existing structure (e.g., `useMyHook.ts`).
-   **Library Files:** Utility functions and the Supabase client are in the `lib` directory.

## State Management

-   For local component state, use React's built-in hooks (`useState`, `useReducer`).
-   For global state that is persisted to the backend, use our custom hooks (`useTaxiSettings`, `useRideHistory`). Avoid introducing other state management libraries unless absolutely necessary.

## Data Management

-   All interactions with the Supabase backend should be handled through the custom hooks in the `hooks` directory.
-   When adding new tables or modifying existing ones, please update the type definitions in `lib/supabase.ts`.
-   Do not access `process.env` directly in the components. The Supabase client is initialized in `lib/supabase.ts` with the necessary credentials.

## Navigation

-   The app uses [Expo Router](https://docs.expo.dev/router/introduction/) for navigation.
-   To add a new screen, create a new file in the `app` directory.
-   For tab navigation, add new screens to the `app/(tabs)` directory and configure them in `app/(tabs)/_layout.tsx`.

## UI and Styling

-   The app uses a dark theme. Please use the existing color scheme for new components. You can find the colors in the `StyleSheet` objects of the existing screens.
-   All styles are created using `StyleSheet.create()`. Please follow this pattern for new components to ensure consistency and performance.

## Testing

Currently, the project does not have a test suite. However, we encourage you to write tests for any new features or bug fixes you introduce. [React Native Testing Library](https://testing-library.com/docs/react-native-testing-library/intro/) is a good choice for this.

## Committing and Pull Requests

-   **Commit Messages:** Please follow the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) specification for your commit messages. This helps us automate releases and makes the commit history easier to read.
-   **Pull Requests:** Before submitting a pull request, please ensure that:
    -   Your code is formatted, linted, and passes type checking.
    -   You have tested your changes.
    -   Your commit messages are clear and follow the conventional commit format.

## Ad Integration

The main screen has a designated ad space. When integrating an ad service (like Google AdMob), please ensure that:

-   The ad component is well-contained and does not interfere with the app's core functionality.
-   The ad integration is configurable and can be enabled or disabled if needed.
-   You follow the ad provider's terms of service and best practices.

---

Thank you for contributing!
