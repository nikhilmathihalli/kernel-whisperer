/**
 * Convolve an ImageData with a 3x3 kernel
 * @param {ImageData} imageData - Input image data
 * @param {number[][]} kernel - 3x3 kernel matrix
 * @param {Object} options - Options for convolution
 * @param {boolean} options.grayscale - Whether to process as grayscale
 * @returns {ImageData} - Convolved image data
 */
export function convolveImageData(imageData, kernel, options = {}) {
  const { grayscale = false } = options;
  const width = imageData.width;
  const height = imageData.height;
  const inputData = imageData.data;
  const outputData = new Uint8ClampedArray(inputData.length);
  
  const channels = grayscale ? 1 : 4;
  const kernelSize = 3;
  const kernelOffset = Math.floor(kernelSize / 2);
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0, g = 0, b = 0, a = 255;
      
      // Apply kernel
      for (let ky = 0; ky < kernelSize; ky++) {
        for (let kx = 0; kx < kernelSize; kx++) {
          const px = x + kx - kernelOffset;
          const py = y + ky - kernelOffset;
          
          // Zero-padding for borders
          if (px < 0 || px >= width || py < 0 || py >= height) {
            continue;
          }
          
          const idx = (py * width + px) * 4;
          const weight = kernel[ky][kx];
          
          if (grayscale) {
            const gray = inputData[idx] * 0.299 + 
                        inputData[idx + 1] * 0.587 + 
                        inputData[idx + 2] * 0.114;
            r += gray * weight;
          } else {
            r += inputData[idx] * weight;
            g += inputData[idx + 1] * weight;
            b += inputData[idx + 2] * weight;
          }
        }
      }
      
      // Clamp values to [0, 255]
      r = Math.max(0, Math.min(255, Math.round(r)));
      g = Math.max(0, Math.min(255, Math.round(g)));
      b = Math.max(0, Math.min(255, Math.round(b)));
      
      if (grayscale) {
        outputData[y * width * 4 + x * 4] = r;
        outputData[y * width * 4 + x * 4 + 1] = r;
        outputData[y * width * 4 + x * 4 + 2] = r;
        outputData[y * width * 4 + x * 4 + 3] = 255;
      } else {
        outputData[y * width * 4 + x * 4] = r;
        outputData[y * width * 4 + x * 4 + 1] = g;
        outputData[y * width * 4 + x * 4 + 2] = b;
        outputData[y * width * 4 + x * 4 + 3] = a;
      }
    }
  }
  
  return new ImageData(outputData, width, height);
}

