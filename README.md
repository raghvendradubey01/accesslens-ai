# AccessLens AI

**Understand. Translate. Listen.** — an India-focused bilingual accessibility companion.

AccessLens helps people access printed information by extracting Hindi and English text from images, translating between both languages, and reading text aloud.

## MVP features

- **Image upload:** add a photo of a notice, menu, sign or document.
- **Bilingual OCR:** extract English + Hindi text in the browser using Tesseract.js.
- **Editable results:** review and correct extracted text.
- **Hindi ↔ English translation:** uses the free MyMemory translation endpoint (internet connection required).
- **Text-to-speech:** reads extracted or translated text using the device/browser speech engine.
- **Responsive accessible UI:** keyboard-friendly controls, clear labels, high contrast and reduced-motion support.

## Tech stack

- React + TypeScript + Vite
- Tesseract.js (OCR)
- Web Speech API (text-to-speech)
- MyMemory translation endpoint (no API key required)

## Run locally

Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

Create a production build:

```bash
npm run build
npm run preview
```

## Deploy on Vercel

Import this public GitHub repository into Vercel. Use the default Vite settings:

- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

A `vercel.json` is included for SPA routing.

## Privacy and limitations

- Images are processed in the browser by Tesseract.js; OCR language assets are downloaded on first use.
- Translation sends the text you submit to the MyMemory public translation service. Do not submit sensitive personal information.
- Text-to-speech uses the browser/device speech engine.
- Accuracy depends on image quality, fonts, lighting and available language data. Always verify important names, numbers and instructions.
- AccessLens is an assistive reading tool, **not** a navigation aid and must not be used to determine whether a route or environment is safe.

## Roadmap

- Voice input and follow-up questions
- Plain-language simplification
- Optional scene descriptions with a clear offline fallback
- Improved offline language support

## License

MIT