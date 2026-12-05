# ORCA Vision AI roadmap

Maintainer: Mohamed Hani.

The goal is one AI-assisted application for multiple medical imaging modalities, helping doctors review studies and document findings. Items below are planned work, not completed capabilities or release commitments.

## 1. Make the existing dental prototype reproducible

- Document which workflows are functional, mocked, or simulated.
- Replace sample-only paths with tested development integrations where appropriate.
- Add meaningful tests for measurements, image handling, access control, and reporting.
- Establish synthetic fixtures and document data provenance.

## 2. Build a shared imaging foundation

- Improve DICOM study/series handling, metadata review, and de-identification.
- Define modality-specific interfaces for images, findings, confidence, and clinician corrections.
- Improve viewer performance, accessibility, Arabic support, and auditability.
- Review privacy, authorization, storage, and external AI provider data flows.

## 3. Expand beyond dental imaging

Explore X-ray, CT, MRI, and ultrasound workflows incrementally. Each modality needs its own supported use case, suitable licensed datasets, baseline methods, expert review, and independently measured performance. No single model should be assumed to handle every modality reliably.

## 4. Evaluate before clinical use

- Define intended use, excluded uses, failure cases, and acceptance criteria.
- Build reproducible evaluations and document limitations by modality and population.
- Obtain clinical collaborators for independent review and validation.
- Address applicable medical-device requirements before clinical deployment.

## How Claude would help

The requested Claude subscription would support code review, debugging, refactoring, test design, documentation, Arabic/English interfaces, and modular imaging integration planning. Subscription access does not itself provide API credits, clinical validation, or regulatory approval. Development prompts should use synthetic or de-identified examples.
