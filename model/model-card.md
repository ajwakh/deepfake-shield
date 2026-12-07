# Model card: effnet-b0-v1

## Model
EfficientNet-B0 (ImageNet weights) fine-tuned to output one fake score between 0 and 1 for a 224 x 224 face crop.
Exported to ONNX (`model.onnx`); the input is RGB between 0 and 1, normalisation is inside the model.

## Intended use
Estimate whether a face in an uploaded image or short video looks manipulated, as part of the DeepFake Shield web app.
**A result is an estimate, not proof.** It must never be the only basis for a decision about a person.

## Data
* Dataset: `ciplab/real-and-fake-face-detection` (Kaggle). Faces labelled real or fake.
* Pictures used after face detection: 1769 (872 fake, 897 real). 272 pictures were left out because no face was found.
* Split (stratified, random seed 42): 1238 train, 265 validation, 266 test.
* Preprocessing in training and in the API: largest face found with OpenCV's Haar cascade, 20 percent margin, resized to 224 x 224.

## Training
EfficientNet-B0, AdamW (learning rate 1e-4), binary cross-entropy, 6 epochs, batch size 32, random mirroring.
The epoch with the best validation AUC (0.8529) was kept.

## Results on the test set (never seen in training)
Measured at a score cut-off of 0.5.

| Metric | Value |
|---|---|
| Accuracy | 0.6992 |
| Precision | 0.7143 |
| Recall | 0.6489 |
| F1 | 0.68 |
| AUC | 0.7501 |

## Thresholds
* `threshold_real` = 0.35
* `threshold_fake` = 0.65
* Source: the defaults (the validation set could not support a 95 percent target).

| Score | Label |
|---|---|
| below 0.35 | Real |
| 0.35 up to 0.65 | Uncertain |
| 0.65 or above | Likely Fake |

## Limitations
* The training set is small and covers one kind of manipulation. The model has not been tested on other deepfake methods, so it can miss them or flag real pictures.
* It was not evaluated across skin tones, ages, lighting or camera quality, so errors may not be spread evenly across groups of people.
* Heavy compression, very small faces and unusual angles lower reliability.
* Videos are scored from 16 sampled frames; a short manipulated section can be missed.
