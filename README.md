# The Kernel Whisperer

A single-page fully interactive React application demonstrating image convolutions with real-time kernel editing and AI-powered tutor assistance.

## Features

### Core Functionality
- **Image Upload & Processing**: Upload your own images or use the default placeholder
- **Real-time Convolution**: See convolution results update instantly as you modify the kernel
- **Interactive Kernel Editor**: Edit a 3×3 kernel matrix with live preview
- **Preset Filter Library**: Dropdown menu with common filters (Blur, Sharpen, Edge Detection, etc.) with explanations
- **Grayscale/Color Toggle**: Switch between grayscale and color processing modes

### AI-Powered Learning Features
- **Dual-Mode AI Tutor**:
  - **Kernel Generator Mode**: Ask for specific kernels (e.g., "Detect vertical edges")
  - **Concept Tutor Mode**: Ask conceptual questions (e.g., "What is convolution?" or "How does edge detection work?")
- **Interaction History**: All interactions are automatically logged
- **Annotation System**: Mark AI responses as correct, partially correct, or incorrect with notes
- **Export Learning Traces**: Export your learning session as Markdown for sharing with classmates

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Gemini API Key

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Add your Gemini API key to `.env`:
   ```
   VITE_GEMINI_API_KEY=your_api_key_here
   ```

   You can get a Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey).

### Troubleshooting

**If you get a 404 error about models not found:**
- The app will automatically try multiple model names (`gemini-pro`, `gemini-1.5-pro`, etc.)
- If all fail, check that your API key is valid and has access to Gemini models
- You can verify your API key works by visiting the [Google AI Studio](https://makersuite.google.com/app/apikey)
- Some API keys may only have access to specific models - the app will show available models in error messages

### 3. Run the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173` (or the port Vite assigns).

## Usage

### Basic Workflow

1. **Upload an Image**: Click "Upload Image" in the left panel to load your own image, or use the default placeholder.

2. **Select a Preset or Edit Manually**:
   - Use the "Common Filters" dropdown to quickly apply preset kernels with explanations
   - Or manually edit the 3×3 kernel matrix values
   - Changes apply instantly

3. **Use Controls**:
   - **Normalize**: Divides all kernel values by their sum (useful for blur filters)
   - **Reset**: Resets to identity kernel (no effect)

4. **Interact with the AI Tutor**:
   - **Kernel Generator Mode**: Ask for specific kernels:
     - "Detect vertical edges"
     - "Make a sharpening filter"
     - "Create a blur filter"
   - **Concept Tutor Mode**: Ask conceptual questions:
     - "What is convolution?"
     - "How does edge detection work?"
     - "What's the difference between Sobel and Laplacian?"
     - "Why do we normalize kernels?"

5. **Annotate and Export**:
   - Click annotation buttons (Correct/Partial/Incorrect) on AI responses
   - Add notes explaining your assessment
   - Click "Export" to download your learning trace as Markdown

### Available Preset Filters

- **Identity**: No effect (baseline)
- **Box Blur**: Simple averaging filter for noise reduction
- **Gaussian Blur**: Weighted blur with natural appearance
- **Sharpen**: Enhances edges and details
- **Sobel Horizontal**: Detects vertical edges
- **Sobel Vertical**: Detects horizontal edges
- **Laplacian**: Detects edges in all directions
- **Emboss**: Creates 3D embossed effect
- **Unsharp Mask**: Advanced sharpening technique

Each preset includes:
- Category (Blur, Edge Detection, Enhancement, etc.)
- Detailed explanation of how it works
- Common use cases

### Example Prompts for the Tutor

**Kernel Generator Mode:**
- "Detect vertical edges"
- "Make a sharpening filter"
- "Create a blur filter"
- "Remove high-frequency noise"

**Concept Tutor Mode:**
- "What is convolution?"
- "How does edge detection work?"
- "What's the difference between Sobel and Laplacian?"
- "Why do we normalize kernels?"
- "Explain how Gaussian blur works mathematically"

## Learning Features for CS 182 Assignment

This tool is designed as an AI-enhanced learning resource for image convolution concepts:

- **Session Tracking**: All interactions (questions, kernel changes, image uploads) are automatically logged
- **Critical Annotation**: Mark AI responses as correct, partially correct, or incorrect with explanatory notes
- **Exportable Traces**: Export learning sessions as Markdown files for sharing with classmates
- **Dual Learning Modes**: Both practical (kernel generation) and conceptual (Q&A) learning
- **Preset Explanations**: Each filter includes educational explanations

### Using for Assignment

1. Engage with the tool to learn convolution concepts
2. Annotate AI responses critically (point out hallucinations, errors, or good explanations)
3. Export your learning trace using the "Export" button
4. Share the exported Markdown file with classmates via Ed

## Project Structure

```
src/
├── components/
│   ├── ImageLab.jsx      # Left panel - image upload and canvas display
│   ├── KernelEditor.jsx  # Center panel - kernel matrix editor with presets
│   └── TutorPanel.jsx    # Right panel - AI chat with dual modes and annotations
├── lib/
│   ├── convolution.js    # Core convolution algorithm
│   ├── kernelPresets.js  # Preset kernel definitions with explanations
│   └── sessionLogger.js  # Interaction history and export functionality
├── App.jsx               # Main application component
├── main.jsx              # Application entry point
└── index.css             # Global styles with Tailwind
```

## Technical Details

- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS (dark academic aesthetic)
- **Icons**: Lucide React
- **Convolution**: Pure JavaScript implementation using Canvas API
- **AI Integration**: Google Gemini 1.5 Flash API

## Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## License

MIT

