export const kernelPresets = {
  identity: {
    name: "Identity",
    kernel: [
      [0, 0, 0],
      [0, 1, 0],
      [0, 0, 0],
    ],
    explanation: "No effect - returns the original image unchanged. The center pixel has weight 1, all others are 0.",
    category: "Basic",
    useCase: "Baseline for comparison or testing",
  },
  boxBlur: {
    name: "Box Blur",
    kernel: [
      [1/9, 1/9, 1/9],
      [1/9, 1/9, 1/9],
      [1/9, 1/9, 1/9],
    ],
    explanation: "Simple averaging filter. Each pixel becomes the average of its 3×3 neighborhood. Smooths images and reduces noise.",
    category: "Blur",
    useCase: "Noise reduction, image smoothing",
  },
  gaussianBlur: {
    name: "Gaussian Blur",
    kernel: [
      [1/16, 2/16, 1/16],
      [2/16, 4/16, 2/16],
      [1/16, 2/16, 1/16],
    ],
    explanation: "Weighted average using Gaussian distribution. Center pixels have more weight than edges, creating smoother blur than box blur.",
    category: "Blur",
    useCase: "Natural-looking blur, pre-processing for edge detection",
  },
  sharpen: {
    name: "Sharpen",
    kernel: [
      [0, -1, 0],
      [-1, 5, -1],
      [0, -1, 0],
    ],
    explanation: "Enhances edges by subtracting neighboring pixels from a weighted center. The center weight (5) is greater than the sum of neighbors (4), amplifying differences.",
    category: "Enhancement",
    useCase: "Making images appear crisper, enhancing detail",
  },
  sobelHorizontal: {
    name: "Sobel Horizontal Edge Detector",
    kernel: [
      [-1, -2, -1],
      [0, 0, 0],
      [1, 2, 1],
    ],
    explanation: "Detects horizontal edges by computing vertical gradient. Stronger response where pixel values change vertically (horizontal edges).",
    category: "Edge Detection",
    useCase: "Finding vertical lines, horizontal edge detection",
  },
  sobelVertical: {
    name: "Sobel Vertical Edge Detector",
    kernel: [
      [-1, 0, 1],
      [-2, 0, 2],
      [-1, 0, 1],
    ],
    explanation: "Detects vertical edges by computing horizontal gradient. Stronger response where pixel values change horizontally (vertical edges).",
    category: "Edge Detection",
    useCase: "Finding horizontal lines, vertical edge detection",
  },
  laplacian: {
    name: "Laplacian Edge Detector",
    kernel: [
      [0, -1, 0],
      [-1, 4, -1],
      [0, -1, 0],
    ],
    explanation: "Second derivative operator detecting edges in all directions. Zero-sum filter highlights rapid intensity changes. Sensitive to noise.",
    category: "Edge Detection",
    useCase: "Isotropic edge detection, finding all edges regardless of direction",
  },
  emboss: {
    name: "Emboss",
    kernel: [
      [-2, -1, 0],
      [-1, 1, 1],
      [0, 1, 2],
    ],
    explanation: "Creates a 3D embossed effect by detecting diagonal gradients. Makes images appear raised or carved.",
    category: "Stylization",
    useCase: "Artistic effects, 3D appearance",
  },
  unsharpMask: {
    name: "Unsharp Mask",
    kernel: [
      [-1/6, -2/6, -1/6],
      [-2/6, 19/6, -2/6],
      [-1/6, -2/6, -1/6],
    ],
    explanation: "Advanced sharpening technique. Combines original image with high-pass filtered version. More sophisticated than basic sharpen.",
    category: "Enhancement",
    useCase: "Professional image sharpening, detail enhancement",
  },
};

