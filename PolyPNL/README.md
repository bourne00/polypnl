# PolyPNL

> 🎴 A highly customizable PNL card generator for prediction market traders (Polymarket, etc.)

![PolyPNL Screenshot](https://via.placeholder.com/800x400/3B82F6/FFFFFF?text=PolyPNL)

## ✨ Features

- **Multi-Option Markets** - Support for YES/NO and custom options with unlimited positions
- **Accurate PNL Calculations** - Real prediction market math with ROI percentages
- **Highly Customizable** - 20+ fonts, 12 themes, custom colors, backgrounds, overlays
- **Image Upload & Cropping** - Upload backgrounds with react-easy-crop integration
- **Multiple Export Formats** - PNG, JPG, SVG, PDF with resolution options (1x/2x/4x)
- **Local Gallery** - Save and manage multiple card designs
- **Smooth Animations** - Apple-style transitions with Framer Motion
- **Mobile Responsive** - Works on all devices with native share support

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/polypnl.git
cd polypnl

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
# Build
npm run build

# Preview production build
npm run preview
```

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| Framework | React 18 + TypeScript |
| Build Tool | Vite 5 |
| Styling | TailwindCSS 3 |
| State Management | Zustand |
| Animations | Framer Motion |
| Image Cropping | react-easy-crop |
| Export | html2canvas, jsPDF |
| Icons | Lucide React |

## 📁 Project Structure

```
polypnl/
├── src/
│   ├── components/
│   │   ├── Editor/          # Editor panels
│   │   │   ├── OptionsManager.tsx
│   │   │   ├── TradeForm.tsx
│   │   │   ├── StylePanel.tsx
│   │   │   ├── FontSelector.tsx
│   │   │   ├── ImageCropper.tsx
│   │   │   └── ExportModal.tsx
│   │   ├── Preview/         # Card preview
│   │   │   └── PnlCard.tsx
│   │   ├── Gallery/         # Saved cards
│   │   │   └── Gallery.tsx
│   │   └── UI/              # Reusable components
│   │       ├── Button.tsx
│   │       ├── Slider.tsx
│   │       ├── ColorPicker.tsx
│   │       └── Modal.tsx
│   ├── lib/                 # Utilities
│   │   ├── calc.ts          # PNL calculations
│   │   ├── exporters.ts     # Export functions
│   │   ├── fontLoader.ts    # Dynamic font loading
│   │   ├── fonts.ts         # Font definitions
│   │   ├── themes.ts        # Theme presets
│   │   └── imageUtils.ts    # Image processing
│   ├── hooks/
│   │   └── useLocalStorage.ts
│   ├── store/
│   │   └── index.ts         # Zustand store
│   ├── types/
│   │   └── index.ts         # TypeScript types
│   ├── styles/
│   │   └── global.css       # Tailwind + custom styles
│   ├── App.tsx
│   └── main.tsx
├── public/
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── README.md
```

## 🧮 PNL Calculation Logic

For prediction markets where prices are in [0, 1]:

```typescript
// Profit calculation
profit = (currentPrice - entryPrice) * shares

// ROI percentage
roi = (profit / (entryPrice * shares)) * 100

// For resolved markets
if (resolved && resolvedValue !== undefined) {
  profit = (resolvedValue - entryPrice) * shares
}
```

## 🎨 Customization Options

### Themes (12 presets)
- Sky Light (default)
- Midnight
- Emerald Fresh
- Sunset Warm
- Rose Soft
- Carbon Dark
- Ocean Deep
- Forest Calm
- Lavender Dream
- Slate Pro
- Neon Nights
- Polymarket

### Fonts (20+ options)
- Inter, Roboto, Poppins, Montserrat
- Lato, Open Sans, Nunito, Raleway
- Fira Sans, IBM Plex Sans, Space Grotesk
- Playfair Display, Merriweather, and more

### Aspect Ratios
- 1:1 (Square)
- 4:3 (Standard)
- 3:2 (Photo)
- 16:9 (Widescreen)
- 9:16 (Story)
- Twitter Header
- Custom dimensions

## 🧪 QA Checklist

### Options Management
- [ ] Add 5+ options → pick one → compute PNL → save → refresh → options remain
- [ ] Edit option label, color, code
- [ ] Delete option (removes associated trades)
- [ ] Drag to reorder options

### Image Upload
- [ ] Upload PNG/JPG large file
- [ ] Cropping UI works correctly
- [ ] Preview shows image crisp (no blur)
- [ ] Export PNG high-res maintains quality

### Export Formats
- [ ] PNG (1x, 2x, 4x) - check resolution
- [ ] JPG (quality 0.8) - check file size
- [ ] SVG - vector format
- [ ] PDF - print-ready

### Fonts
- [ ] Select 5 different Google fonts
- [ ] Export after slow network throttle
- [ ] Fonts loaded correctly in export

### Mobile
- [ ] Layout responsive on phone
- [ ] Touch interactions work
- [ ] navigator.share tested on iOS Safari

### Performance
- [ ] Editor interactions smooth (60fps)
- [ ] No frame drops on resize/crop
- [ ] Large image upload doesn't freeze UI

### Accessibility
- [ ] Keyboard navigation works
- [ ] Focus states visible
- [ ] Screen reader labels present

## 🚀 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Deploy automatically

Or use CLI:

```bash
npm i -g vercel
vercel
```

### Netlify

```bash
npm run build
# Deploy dist/ folder to Netlify
```

### Docker

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 📝 Environment Variables

No environment variables required for basic usage.

For optional backend features:
```env
VITE_API_URL=https://api.example.com
VITE_S3_BUCKET=your-bucket-name
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Polymarket](https://polymarket.com) - Inspiration for prediction market UI
- [Tailwind CSS](https://tailwindcss.com) - Utility-first CSS
- [Framer Motion](https://www.framer.com/motion/) - Animation library
- [Lucide](https://lucide.dev) - Beautiful icons

---

Made with ❤️ for prediction market traders

