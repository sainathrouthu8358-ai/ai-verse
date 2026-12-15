---
description: Learn how convolutional neural networks scan images with small filters to detect edges, shapes and objects, with a Keras example.
difficulty: intermediate
keywords: CNN, convolution, filter, kernel, pooling, feature map, image recognition, Keras
related: deep-learning/neural-networks, deep-learning/activation-functions, deep-learning/rnn, generative-ai/image-generation
---

## Introduction

How do you recognize a friend's face in a crowd? You do not memorize every pixel. Your visual system notices edges, then shapes like eyes and noses, then combines them into a face. A **Convolutional Neural Network (CNN)** works in a similar layered way, which is why it became the standard tool for understanding images.

## Simple Definition

> A **CNN** is a neural network that slides small learnable **filters** across an image to detect patterns, building from simple features (edges) to complex ones (faces, cars).

A regular network would treat a 224 x 224 colour photo as 150,528 unrelated numbers. A CNN respects that pixels near each other belong together.

## Why Is It Important?

CNNs made computer vision practical. The 2012 AlexNet result, which won the ImageNet image-recognition contest by a wide margin, kicked off the deep learning boom. Two ideas make them efficient:

- **Local patterns:** an edge is made of neighbouring pixels, so a filter only looks at a small patch.
- **Weight sharing:** the same filter is reused across the whole image, so an edge detector works anywhere. This needs far fewer weights than a fully connected layer.

## How Does It Work?

```mermaid
%% title: A typical CNN pipeline
flowchart TD
    IMG(["Input image"]):::client --> C1["Convolution + ReLU<br/>learned filters make feature maps"]:::ai
    subgraph FE["Feature extraction (repeated)"]
        direction TB
        C1 --> P1["Pooling<br/>shrink the maps"]:::ai
        P1 --> C2["Convolution + ReLU"]:::ai
        C2 --> P2["Pooling"]:::ai
    end
    P2 --> FL["Flatten to one list of numbers"]:::service
    subgraph CL["Classification"]
        direction TB
        FL --> D["Dense layers"]:::ai
        D --> SM["Class probabilities<br/>for example 92% cat"]:::ok
    end
```

1. **Convolution.** A filter (for example 3 x 3 numbers) slides over the image. At each position it multiplies and sums the pixels beneath it. The output, a **feature map**, lights up wherever the filter's pattern appears. A filter with values like `-1 0 1` in each row responds to vertical edges. In a CNN the filter values are *learned* through [backpropagation](/topics/deep-learning/backpropagation), not hand-written.
2. **Activation.** A function such as ReLU (which keeps positive values and zeroes negatives) adds non-linearity; see [activation functions](/topics/deep-learning/activation-functions).
3. **Pooling.** Shrinks the feature map, commonly by keeping the maximum in each 2 x 2 block (**max pooling**). This reduces computation and makes detection tolerant of small shifts.
4. **Repeat.** Early layers find edges and colours; middle layers find textures and parts; deeper layers find whole objects.
5. **Classify.** The final maps are flattened and passed to ordinary dense layers that output probabilities such as "92% cat".

### Small example

A 5 x 5 image shrinks to a 3 x 3 feature map when a 3 x 3 filter slides over it with a stride (step) of 1, since there are 3 positions horizontally and 3 vertically.

## Real-World Examples

- **Phone photo apps:** face detection and scene recognition.
- **Medical imaging:** spotting tumours in X-rays and scans.
- **Self-driving systems:** detecting pedestrians, lanes and signs.
- **Quality control:** finding defects on a production line.

## Practical Applications

Image classification, object detection, segmentation (labelling each pixel), OCR, and also some audio and text tasks. In practice, developers often reuse a pretrained CNN (such as ResNet) and **fine-tune** it on their own small dataset, called transfer learning. Note that newer **Vision Transformers** now match or beat CNNs on many benchmarks, though CNNs remain common, efficient and well suited to smaller datasets.

## Code Examples

A small Keras CNN for the 28 x 28 greyscale handwritten-digit dataset (MNIST).

```python
from tensorflow import keras
from tensorflow.keras import layers

(x_train, y_train), (x_test, y_test) = keras.datasets.mnist.load_data()
x_train = x_train[..., None] / 255.0   # add channel dimension, scale to 0-1
x_test = x_test[..., None] / 255.0

model = keras.Sequential([
    layers.Input(shape=(28, 28, 1)),
    layers.Conv2D(16, 3, activation="relu"),  # 16 filters of size 3x3
    layers.MaxPooling2D(),                    # halve width and height
    layers.Conv2D(32, 3, activation="relu"),
    layers.MaxPooling2D(),
    layers.Flatten(),
    layers.Dense(10, activation="softmax"),   # 10 digit classes
])

model.compile(optimizer="adam",
              loss="sparse_categorical_crossentropy",
              metrics=["accuracy"])
model.fit(x_train, y_train, epochs=3, batch_size=64, validation_split=0.1)
print(model.evaluate(x_test, y_test))        # usually about 98% accuracy
```

Step by step: scale pixels to 0-1; two convolution + pooling blocks learn increasingly complex features; `Flatten` and `Dense` turn them into 10 probabilities; `fit` trains using [epochs and batches](/topics/deep-learning/epochs-and-batches).

## Related Terminology

| Term | Meaning |
|---|---|
| **Kernel / filter** | The small grid of learnable numbers |
| **Feature map** | The output of one filter across the image |
| **Stride** | How many pixels the filter moves each step |
| **Padding** | Adding border pixels so the output keeps its size |
| **Channels** | Colour layers (3 for RGB) |

## Common Mistakes and Limitations

- Training on too little data without **data augmentation** (flipping, cropping, rotating images).
- Forgetting to normalize pixel values.
- Expecting CNNs to be robust to everything: they can be fooled by small, deliberate pixel changes (adversarial examples) and may fail on images unlike their training data.
- Using too many pooling layers and losing fine detail.

## Related Topics

- [What Are Neural Networks?](/topics/deep-learning/neural-networks)
- [Activation Functions](/topics/deep-learning/activation-functions)
- [Recurrent Neural Networks (RNN)](/topics/deep-learning/rnn)
- [Image Generation](/topics/generative-ai/image-generation)

## Summary

A CNN scans an image with small shared filters, stacking layers that move from edges to shapes to objects. Weight sharing and pooling keep it efficient. It is the classic architecture for vision tasks, usually applied via transfer learning today, even as transformers increasingly compete with it.
