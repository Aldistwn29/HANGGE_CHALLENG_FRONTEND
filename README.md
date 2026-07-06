# HENNGE Password Validation Challenge

A React + TypeScript implementation of the HENNGE password validation challenge.

## Overview

This app renders a user creation form and submits the form data to the HENNGE challenge API.

The form handles:

- Client-side password validation
- Submission to the `/challenge-signup` endpoint
- Success handling through the parent `App` component
- API error messages for `400`, `401`, `403`, and `500` responses

## Tech Stack

- React 19
- TypeScript
- Vite
- Biome

## Features

- Username and password input fields
- Real-time password rule validation
- Submit button state while request is in progress
- Success state after a successful API response
- Exact API error messages required by the challenge

## API

Base URL:

```text
https://api.challenge.hennge.com/password-validation-challenge-api/001
```

Endpoint used by the form:

```text
POST /challenge-signup
```

Request body:

```json
{
  "username": "string",
  "password": "string"
}
```

Authentication:

- Send an `Authorization` header with the token found in the `/challenge-details/{token}` path.

## Getting Started

### Prerequisites

- Node.js
- pnpm

### Install dependencies

```bash
pnpm install
```

### Run the app locally

```bash
pnpm dev
```

### Build for production

```bash
pnpm build
```

### Validate TypeScript

```bash
pnpm validate
```

### Lint the code

```bash
pnpm lint
```

## Project Structure

```text
src/
  app.tsx
  create-user-form.tsx
  main.tsx
  style.css
```

## Notes

- The API token must come from the HENNGE challenge details URL.
- If the app is opened without the token in the path, authentication will fail with `401`.
- Avoid committing secrets, local environment files, and build output.
