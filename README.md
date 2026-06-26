# Sortify — AI Waste Classification System

Sortify is an end-to-end waste sorting application that uses a custom-trained 
convolutional neural network to classify waste images into 8 categories. It 
includes a live web interface where users can upload or scan an image and get 
real-time classification results — complete with confidence scores, alternative 
predictions, and disposal guidance.

**[Live Demo](https://ihtesham-ulhaq.github.io/sortify/)**

## Overview

Manual waste sorting is error-prone and inconsistent. Sortify automates this by 
classifying an image into one of 8 waste categories and telling the user exactly 
how to dispose of it — turning a simple photo into an actionable recycling decision.

## Features

- **Real-time image classification** — upload or scan an image and get an instant prediction
- **Confidence scoring** — see how confident the model is in its top prediction
- **Alternative predictions** — ranked probabilities for other possible categories
- **Disposal guidance** — practical instructions for how to dispose of the identified material
- **Model Insights Hub** — a dashboard showing training curves, confusion matrix, and per-class performance metrics

## Model Details

- **Architecture:** Custom 5-block CNN (Conv2D + Batch Normalization + MaxPooling), 5.77M trainable parameters
- **Dataset:** Combined dataset from 3 Kaggle sources
- **Categories:** Cardboard, Trash, Glass, Biological, Plastic, Battery, Paper, Metal
- **Training:** 47/50 epochs with early stopping, learning rate scheduling
- **Performance:** 97.98% training accuracy, 86.55% validation accuracy

### Per-Class Performance

| Category    | Precision | Recall | F1-Score |
|-------------|-----------|--------|----------|
| Cardboard   | 95%       | 92%    | 94%      |
| Trash       | 91%       | 82%    | 86%      |
| Glass       | 89%       | 88%    | 89%      |
| Biological  | 89%       | 85%    | 87%      |
| Plastic     | 88%       | 73%    | 80%      |
| Battery     | 86%       | 90%    | 88%      |
| Paper       | 83%       | 93%    | 88%      |
| Metal       | 73%       | 88%    | 80%      |

The model performs strongest on Cardboard and Trash, with some confusion between 
Plastic and Battery/Paper categories — a known area for future improvement.

## Tech Stack

- **Model:** Python, TensorFlow/Keras (CNN)
- **Frontend:** HTML, CSS, JavaScript
- **Data Visualization:** Training curves and confusion matrix rendered in the Model Insights Hub

## Project Structure
sortify/

├── index.html              # Main web interface

├── [css/js files]           # Frontend styling and logic

├── waste_classifier_4.ipynb # Model training notebook

└── README.md

## Training Notebook

The full training process — data loading, augmentation, model architecture, 
training, and evaluation — is documented in `waste_classifier_4.ipynb`.

## Future Improvements

- Improve Plastic/Battery classification accuracy
- Expand dataset size for underrepresented categories
- Add support for additional waste categories

## Author

Muhammad Ihtesham-ul-Haq
[GitHub](https://github.com/Ihtesham-Ulhaq) | ihteshamml@gmail.com